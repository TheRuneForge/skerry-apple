import Foundation

// Arkivoperationer (komprimera/packa upp) för SFTP-filhanteraren. SFTP
// version 3 har ingen egen arkivsemantik — det här shellar ut till tar/zip
// över en vanlig exec-kanal, samma mönster som DockerService.swift.
// Sökvägar VALIDERAS INTE mot en whitelist (som DockerService gör för
// containerreferenser) eftersom filnamn legitimt kan innehålla mellanslag/
// unicode/etc — istället citeras varje sökväg för sig med enkla citattecken
// (POSIX-shell-säkert), annars vore en fil döpt `"; rm -rf ~ #"` en injektion.

public enum ArchiveOperations {
    /// Enkla citattecken runt `s`, med inbäddade `'` eskapade som `'\''`
    /// (stänger citatet, ett litterlat-eskapat citattecken, öppnar igen) —
    /// standard POSIX-shell-säkert sätt att citera GODTYCKLIG text, oavsett
    /// mellanslag eller specialtecken.
    static func shellQuote(_ s: String) -> String {
        "'" + s.replacingOccurrences(of: "'", with: "'\\''") + "'"
    }

    public static func createTarGzCommand(paths: [String], archiveName: String, in directory: String) -> String {
        let quotedPaths = paths.map(shellQuote).joined(separator: " ")
        return "cd \(shellQuote(directory)) && tar czf \(shellQuote(archiveName)) -- \(quotedPaths)"
    }

    /// Extracts a `.tar.gz` without ever writing through something that already exists in the
    /// destination. All members are validated first (no absolute or `..` paths, no devices, no link
    /// that leaves the root, nothing below a link of the same archive, judged against the complete
    /// link list). The archive is then extracted with Python's `data` filter into a fresh, empty
    /// staging directory inside the destination, so nothing can alias an existing file or link.
    /// Only if a dry run finds no conflict (a symlink or file where a directory is needed, or the
    /// reverse) are the staged entries renamed into place through directory descriptors, replacing
    /// existing entries instead of writing into them. A rejected archive leaves nothing behind.
    /// Needs Python 3 with `tarfile.data_filter` (3.12, or the 3.8.17, 3.9.17, 3.10.12 and 3.11.4
    /// security releases); older versions are refused instead of extracting without protection.
    public static func extractTarGzCommand(archiveName: String, in directory: String) -> String {
        let script = #"""
        import os, posixpath, shutil, stat, sys, tarfile, tempfile

        if not hasattr(tarfile, "data_filter"):
            sys.exit("This Python cannot extract tar archives safely; update Python 3 on the host")

        def clean(name):
            return [part for part in name.split("/") if part not in ("", ".")]

        def validate(members):
            parts_of = [clean(member.name) for member in members]
            links = {tuple(parts) for member, parts in zip(members, parts_of) if member.issym() or member.islnk()}
            for member, parts in zip(members, parts_of):
                if member.name.startswith("/") or ".." in parts or (not parts and not member.isdir()):
                    raise ValueError("Unsafe tar member path")
                is_link = member.issym() or member.islnk()
                # A link may not sit below another link; no other member may share a link's path.
                if any(tuple(parts[:i]) in links for i in range(1, len(parts) + (0 if is_link else 1))):
                    raise ValueError("Tar member below a link")
                if member.issym() or member.islnk():
                    base = posixpath.dirname("/".join(parts)) if member.issym() else ""
                    target = posixpath.normpath(posixpath.join(base, member.linkname))
                    if member.linkname.startswith("/") or target == ".." or target.startswith("../"):
                        raise ValueError("Unsafe tar link target")
                elif not (member.isfile() or member.isdir()):
                    raise ValueError("Unsupported tar member type")

        def open_dir(name, dir_fd):
            return os.open(name, os.O_RDONLY | os.O_DIRECTORY | os.O_NOFOLLOW, dir_fd=dir_fd)

        def place(src_fd, dst_fd, dry):
            for entry in sorted(os.listdir(src_fd)):
                staged = os.stat(entry, dir_fd=src_fd, follow_symlinks=False)
                try:
                    existing = os.stat(entry, dir_fd=dst_fd, follow_symlinks=False)
                except FileNotFoundError:
                    existing = None
                if stat.S_ISDIR(staged.st_mode):
                    if existing is not None and not stat.S_ISDIR(existing.st_mode):
                        raise ValueError("Unsafe destination: " + entry)
                    if existing is None:
                        if not dry:
                            os.rename(entry, entry, src_dir_fd=src_fd, dst_dir_fd=dst_fd)
                        continue
                    child_src = open_dir(entry, src_fd)
                    try:
                        child_dst = open_dir(entry, dst_fd)
                        try:
                            place(child_src, child_dst, dry)
                        finally:
                            os.close(child_dst)
                    finally:
                        os.close(child_src)
                else:
                    if existing is not None and stat.S_ISDIR(existing.st_mode):
                        raise ValueError("Unsafe destination: " + entry)
                    if not dry:
                        os.replace(entry, entry, src_dir_fd=src_fd, dst_dir_fd=dst_fd)

        with tarfile.open(sys.argv[1], "r:gz") as archive:
            members = archive.getmembers()
            validate(members)
            stage = tempfile.mkdtemp(prefix=".skerry-extract-", dir=".")
            try:
                archive.extractall(path=stage, members=members, filter="data")
                root = os.open(".", os.O_RDONLY | os.O_DIRECTORY | os.O_NOFOLLOW)
                staged_root = open_dir(stage, root)
                try:
                    place(staged_root, root, True)
                    place(staged_root, root, False)
                finally:
                    os.close(staged_root)
                    os.close(root)
            finally:
                shutil.rmtree(stage, ignore_errors=True)
        """#
        return "cd \(shellQuote(directory)) && python3 -I -c \(shellQuote(script)) \(shellQuote("./" + archiveName))"
    }

    /// `zip`, till skillnad från `tar -f`, tar arkivnamnet som ett RENT
    /// positionellt argument — inte kopplat till en flagga som konsumerar
    /// sitt värde oavsett innehåll. Två separata, EMPIRISKT verifierade
    /// motmedel krävs därför:
    /// 1. `--` FÖRE sökvägslistan (EFTER arkivnamnet — `zip` vägrar uttryckligen
    ///    "-- before archive name") skyddar filnamn som börjar med `-`
    ///    (t.ex. en fil döpt `-T`, som annars tolkas som zips egen
    ///    testarkiv-flagga och ger "Nothing to do!" istället för att
    ///    packas).
    /// 2. `./`-prefix på arkivnamnet SJÄLVT (helt användarstyrt i UI:t)
    ///    löser samma problem för namnet — `--` fungerar INTE där (zip
    ///    vägrar starta), men `./-namn.zip` gör namnet otvetydigt till en
    ///    sökväg istället för en flaggsträng.
    public static func createZipCommand(paths: [String], archiveName: String, in directory: String) -> String {
        let quotedPaths = paths.map(shellQuote).joined(separator: " ")
        let safeArchiveName = "./" + archiveName
        return "cd \(shellQuote(directory)) && zip -r -q \(shellQuote(safeArchiveName)) -- \(quotedPaths)"
    }

    /// Extract through directory descriptors so existing symlinks cannot redirect writes.
    /// The remote host needs Python 3 with POSIX dir_fd and O_NOFOLLOW support.
    public static func extractZipCommand(archiveName: String, in directory: String) -> String {
        let script = #"""
        import os, secrets, shutil, stat, sys, zipfile

        # Validate the complete member list before making any destination changes.
        with zipfile.ZipFile(sys.argv[1]) as archive:
            members = []
            for info in archive.infolist():
                name = info.orig_filename
                if "\x00" in name or name.startswith("/"):
                    raise ValueError("Unsafe ZIP member path")
                parts = [part for part in name.split("/") if part not in ("", ".")]
                if ".." in parts or (not parts and not info.is_dir()):
                    raise ValueError("Unsafe ZIP member path")
                mode = (info.external_attr >> 16) if info.create_system == 3 else 0
                kind = stat.S_IFMT(mode)
                if kind not in (0, stat.S_IFREG, stat.S_IFDIR) or (kind == stat.S_IFDIR) != info.is_dir() and kind != 0:
                    raise ValueError("Unsupported ZIP member type")
                members.append((info, parts, mode))

            # zipfile never yields more than a member's declared size (it fails the CRC
            # check instead), so the declared total bounds what extraction can write.
            needed = sum(info.file_size for info, _, _ in members)
            if needed > shutil.disk_usage(".").free:
                raise OSError("Not enough free space to extract the archive")

            root = os.open(".", os.O_RDONLY | os.O_DIRECTORY | os.O_NOFOLLOW)
            mask = os.umask(0)
            os.umask(mask)
            try:
                for info, parts, mode in members:
                    parent = os.dup(root)
                    try:
                        for part in parts if info.is_dir() else parts[:-1]:
                            try:
                                os.mkdir(part, 0o777, dir_fd=parent)
                            except FileExistsError:
                                pass
                            child = os.open(part, os.O_RDONLY | os.O_DIRECTORY | os.O_NOFOLLOW, dir_fd=parent)
                            os.close(parent)
                            parent = child
                        if info.is_dir():
                            continue
                        try:
                            existing = os.stat(parts[-1], dir_fd=parent, follow_symlinks=False)
                        except FileNotFoundError:
                            pass
                        else:
                            if not stat.S_ISREG(existing.st_mode):
                                raise ValueError("Unsafe ZIP destination")
                        # Write a new inode, then replace the destination. This also avoids
                        # modifying a file outside the root through an existing hard link.
                        temp = ".skerry-" + secrets.token_hex(16)
                        fd = os.open(temp, os.O_WRONLY | os.O_CREAT | os.O_EXCL | os.O_NOFOLLOW, 0o600, dir_fd=parent)
                        try:
                            with os.fdopen(fd, "wb") as target, archive.open(info) as source:
                                shutil.copyfileobj(source, target)
                                os.fchmod(target.fileno(), ((mode & 0o777) if mode else 0o666) & ~mask)
                            os.replace(temp, parts[-1], src_dir_fd=parent, dst_dir_fd=parent)
                        finally:
                            try:
                                os.unlink(temp, dir_fd=parent)
                            except FileNotFoundError:
                                pass
                    finally:
                        os.close(parent)
            finally:
                os.close(root)
        """#
        return "cd \(shellQuote(directory)) && python3 -I -c \(shellQuote(script)) \(shellQuote("./" + archiveName))"
    }

    // MARK: - Körning över SSH

    public static func createTarGz(
        paths: [String], archiveName: String, in directory: String, over session: SSHSession
    ) async throws {
        _ = try await session.run(createTarGzCommand(paths: paths, archiveName: archiveName, in: directory))
    }

    public static func extractTarGz(archiveName: String, in directory: String, over session: SSHSession) async throws {
        _ = try await session.run(extractTarGzCommand(archiveName: archiveName, in: directory))
    }

    public static func createZip(
        paths: [String], archiveName: String, in directory: String, over session: SSHSession
    ) async throws {
        _ = try await session.run(createZipCommand(paths: paths, archiveName: archiveName, in: directory))
    }

    public static func extractZip(archiveName: String, in directory: String, over session: SSHSession) async throws {
        _ = try await session.run(extractZipCommand(archiveName: archiveName, in: directory))
    }
}
