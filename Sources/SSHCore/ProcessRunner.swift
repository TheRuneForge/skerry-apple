import Foundation

#if !os(iOS) && !os(tvOS) && !os(watchOS)
/// Kör en lokal subprocess och samlar in stdout/stderr/exitkod. Delad av
/// alla lokala CLI-integrationer (`TailscaleStatus.fetchLocal`,
/// `BitwardenClient`) — extraherad hit istället för att dupliceras, eftersom
/// den konkurrenta pipe-läsningen nedan undviker ett äkta dödläge (se
/// kommentaren i `run(...)`), inte bara boilerplate värt att kopiera.
///
/// Finns INTE på iOS/tvOS/watchOS — `Foundation.Process` är otillgängligt
/// där (samma sandbox-begränsning på alla tre). `!os(iOS)` var ofullständigt
/// — App/TVApp:s tvOS-bygge avslöjade att villkoret släppte igenom tvOS
/// trots att `Process` saknas där också.
enum ProcessRunner {
    struct Result: Sendable {
        let stdout: Data
        let stderr: Data
        let exitCode: Int32
    }

    enum RunError: Error, Equatable {
        case timedOut
    }

    /// Terminates the child and throws `RunError.timedOut` when it has not finished after `timeout` seconds.
    static func run(
        executableURL: URL, arguments: [String], environment: [String: String]? = nil,
        timeout: TimeInterval = 120
    ) throws -> Result {
        let process = Process()
        process.executableURL = executableURL
        process.arguments = arguments
        // Ärv nuvarande miljö och lägg till extra variabler om satta, istället
        // för att ersätta hela miljön (vilket skulle bryta PATH/HOME/osv).
        if let environment, !environment.isEmpty {
            var env = ProcessInfo.processInfo.environment
            env.merge(environment) { _, new in new }
            process.environment = env
        }
        let stdout = Pipe()
        let stderr = Pipe()
        process.standardOutput = stdout
        process.standardError = stderr
        try process.run()
        let watchdog = Watchdog(process)
        DispatchQueue.global().asyncAfter(deadline: .now() + timeout) { watchdog.fire() }
        // stdout och stderr MÅSTE läsas konkurrent, inte sekventiellt: om
        // barnprocessen skriver tillräckligt till stderr för att fylla OS-
        // pipebufferten medan vi fortfarande blockerar i den sekventiella
        // readDataToEndOfFile() på stdout, blockerar barnet i sin tur på
        // write() till stderr — ett klassiskt Process/Pipe-dödläge (ingen
        // sida kan göra framsteg).
        let stdoutHandle = stdout.fileHandleForReading
        let stderrHandle = stderr.fileHandleForReading
        let stdoutThread = ResultThread { stdoutHandle.readDataToEndOfFile() }
        let stderrThread = ResultThread { stderrHandle.readDataToEndOfFile() }
        stdoutThread.start()
        stderrThread.start()
        // Bounded wait: a descendant that keeps a pipe open must not hold the caller past the deadline.
        let deadline = DispatchTime.now() + timeout + Watchdog.grace + 1
        guard let outData = stdoutThread.join(until: deadline),
              let errData = stderrThread.join(until: deadline)
        else {
            watchdog.fire()
            throw RunError.timedOut
        }
        process.waitUntilExit()
        if watchdog.fired { throw RunError.timedOut }
        return Result(stdout: outData, stderr: errData, exitCode: process.terminationStatus)
    }
}

/// Ends a child that overruns its deadline. `Process` is not `Sendable`, so access goes through a lock.
private final class Watchdog: @unchecked Sendable {
    private let process: Process
    private let lock = NSLock()
    private var didFire = false

    init(_ process: Process) { self.process = process }

    var fired: Bool {
        lock.lock()
        defer { lock.unlock() }
        return didFire
    }

    /// Seconds between the polite request to stop and the forced kill.
    static let grace: TimeInterval = 2

    func fire() {
        lock.lock()
        defer { lock.unlock() }
        guard process.isRunning else { return }
        didFire = true
        process.terminate()
        DispatchQueue.global().asyncAfter(deadline: .now() + Watchdog.grace) { [self] in forceKill() }
    }

    // A child can ignore SIGTERM; SIGKILL cannot be ignored.
    private func forceKill() {
        lock.lock()
        defer { lock.unlock() }
        #if canImport(Darwin) || canImport(Glibc)
        if process.isRunning { _ = kill(process.processIdentifier, SIGKILL) }
        #endif
    }
}

// Samma plattformsvillkor som `run(executableURL:arguments:)` ovan (INTE
// `canImport(Darwin) || canImport(Glibc)`, som uteslöt Windows och gav
// "cannot find 'ResultThread' in scope" i windowsapp-build — `Thread`/
// `DispatchSemaphore` finns även i swift-corelibs-foundation på Windows).
/// Kör en synkron closure på en egen `Thread` och blockerar tills den är
/// klar — precis vad som krävs för att läsa `stdout`/`stderr` konkurrent
/// utan att dela en `var` mellan closures (vilket Swift 6:s strikta
/// datakapplöpningskontroll avvisar).
private final class ResultThread<T>: @unchecked Sendable {
    private let work: () -> T
    private var result: T?
    private let semaphore = DispatchSemaphore(value: 0)

    init(_ work: @escaping () -> T) {
        self.work = work
    }

    func start() {
        Thread { [self] in
            result = work()
            semaphore.signal()
        }.start()
    }

    /// Nil when the work has not finished by `deadline`.
    func join(until deadline: DispatchTime) -> T? {
        guard semaphore.wait(timeout: deadline) == .success else { return nil }
        return result
    }
}
#endif
