#!/bin/sh
# Builds the three app schemes (iOS, macOS, tvOS) for the CodeQL workflow. The Xcode
# project is generated first (`sh App/generate-project.sh`). Extra arguments go to
# xcodebuild. One architecture only, unsigned, and plug-in validation skipped because
# nobody is there to approve SwiftTerm's build plug-in.
set -eu
DERIVED="${RUNNER_TEMP:?RUNNER_TEMP is not set}/derived-data"
for target in "Skerry:generic/platform=iOS" "Skerry-macOS:generic/platform=macOS" "Skerry-tvOS:generic/platform=tvOS"; do
  xcodebuild build \
    -project App/Skerry.xcodeproj \
    -scheme "${target%%:*}" \
    -destination "${target#*:}" \
    -derivedDataPath "$DERIVED" \
    -skipPackagePluginValidation \
    -skipMacroValidation \
    ARCHS=arm64 ARCH=arm64 ONLY_ACTIVE_ARCH=NO \
    CODE_SIGNING_ALLOWED=NO CODE_SIGNING_REQUIRED=NO CODE_SIGN_IDENTITY="" \
    "$@"
done
