"""The repository follows the Ubuntu LTS on Ubuntu runners.

Toolchains come from the Ubuntu APT repositories as unversioned packages: within
a release the package list is frozen, so they give the series the release ships,
and the next release's series on their own when GitHub moves ubuntu-latest.
"""
import json
import pathlib
import re
import unittest

ROOT = pathlib.Path(__file__).resolve().parent.parent
WORKFLOWS = {path.name: path.read_text() for path in sorted((ROOT / ".github" / "workflows").glob("*.y*ml"))}
VERSIONED = re.compile(r"^(python3\.[0-9]+|rustc?-[0-9.]+|cargo-[0-9.]+|nodejs-[0-9]+|openjdk-[0-9]+)")


def flow(value):
    """The labels of a YAML scalar or flow list: `a`, `[a]` or `[a, 'b']`."""
    value = re.sub(r"\s+#.*$", "", value.strip())
    if value.startswith("[") and value.endswith("]"):
        value = value[1:-1]
        return [item.strip().strip("'\"") for item in value.split(",") if item.strip()]
    return [value.strip("'\"")]


def runner_labels(text):
    """Every runner label a workflow's `runs-on` can take, with matrix references resolved.

    A reference to a matrix key is replaced by every value that key has in the file; if the
    file gives none, the labels cannot be checked and this raises instead of passing.
    """
    labels = []
    for raw in re.findall(r"^\s*runs-on:[ \t]*(.+?)[ \t]*$", text, re.M):
        for label in flow(raw):
            reference = re.fullmatch(r"\$\{\{\s*matrix\.(\w+)\s*\}\}", label)
            if not reference:
                labels.append(label)
                continue
            key = reference.group(1)
            values = [item for value in re.findall(rf"^\s*(?:-\s+)?{key}:[ \t]*(.+?)[ \t]*$", text, re.M) for item in flow(value)]
            if not values:
                raise ValueError(f"runs-on uses matrix.{key}, but the file gives no values for it")
            labels += values
    return labels


def toolchain_packages():
    for name, text in WORKFLOWS.items():
        for line in text.splitlines():
            if "ubuntu-toolchain.sh" in line:
                for token in line.split("ubuntu-toolchain.sh", 1)[1].split():
                    yield name, token.strip("'\"")


class UbuntuBaseline(unittest.TestCase):
    def test_jobs_run_on_the_latest_runners(self):
        for name, text in WORKFLOWS.items():
            for label in runner_labels(text):
                self.assertIn(label, ("ubuntu-latest", "macos-latest"), f"{name} runs on {label}")

    def test_runner_labels_are_resolved_from_the_matrix_and_never_skipped(self):
        scalar = "runs-on: ubuntu-latest\n"
        self.assertEqual(runner_labels(scalar), ["ubuntu-latest"])
        matrix = "runs-on: ${{ matrix.runner }}\nmatrix:\n  include:\n    - runner: ubuntu-latest\n    - runner: [macos-latest, 'ubuntu-latest']\n"
        self.assertEqual(runner_labels(matrix), ["ubuntu-latest", "macos-latest", "ubuntu-latest"])
        self.assertEqual(runner_labels("runs-on: [ubuntu-latest]\n"), ["ubuntu-latest"])
        # A matrix expression without values in the file cannot be checked: fail, do not pass.
        with self.assertRaises(ValueError):
            runner_labels("runs-on: ${{ matrix.os }}\n")
        # Any other expression stays in the label and is rejected by the runner test.
        self.assertEqual(runner_labels("runs-on: ${{ inputs.runner }}\n"), ["${{ inputs.runner }}"])

    def test_toolchains_are_not_installed_from_outside_the_ubuntu_archive(self):
        for name, text in WORKFLOWS.items():
            for forbidden in ("actions/setup-python", "actions/setup-node", "rust-toolchain", "setup-bun"):
                self.assertNotIn(forbidden, text, f"{name} installs a toolchain with {forbidden}")

    def test_toolchain_packages_are_unversioned(self):
        packages = list(toolchain_packages())
        self.assertTrue(packages, "no toolchain packages are installed")
        for name, package in packages:
            self.assertNotIn("=", package, f"{name}: {package} pins a version")
            self.assertIsNone(VERSIONED.match(package), f"{name}: {package} names a version")

    def test_the_toolchain_script_only_accepts_ubuntu_packages(self):
        script = (ROOT / ".github" / "scripts" / "ubuntu-toolchain.sh").read_text()
        self.assertIn("apt-get update", script)
        self.assertIn("was not installed from the Ubuntu archive", script)
        self.assertIn("!(source in ubuntu)", script, "every source that lists the installed version must be an Ubuntu source")
        self.assertIn("o=Ubuntu", script, "sources are recognised by Origin: the runner reaches the archive through mirror+file:")

    def test_renovate_leaves_toolchains_to_apt_and_pins_action_digests(self):
        config = json.loads((ROOT / "renovate.json").read_text())
        toolchains = next((r for r in config["packageRules"] if "python3" in r.get("matchPackageNames", [])), None)
        self.assertTrue(toolchains and toolchains["enabled"] is False)
        self.assertIn("config:best-practices", config["extends"], "best practices pin action digests")
        self.assertTrue(all(r.get("pinDigests") is not False for r in config["packageRules"]))

    def test_every_action_is_pinned_by_a_full_commit_sha_with_a_version_comment(self):
        pattern = re.compile(r"^\s*(?:-\s+)?uses:\s*(\S+?)(?:\s+#\s*(\S.*))?$")
        for workflow in sorted((ROOT / ".github" / "workflows").glob("*.yml")):
            for line in workflow.read_text().splitlines():
                match = pattern.match(line)
                if not match or match.group(1).startswith(("./", "docker://")):
                    continue
                self.assertRegex(match.group(1), r"@[0-9a-f]{40}$", f"{workflow.name}: {match.group(1)} is not pinned to a full commit SHA")
                self.assertRegex(match.group(2) or "", r"^v\d", f"{workflow.name}: {match.group(1)} lacks a version comment")

    def test_the_baseline_is_documented_for_agents_and_kept_out_of_the_site(self):
        doc = (ROOT / "docs" / "agents" / "ubuntu-baseline.md").read_text()
        self.assertIn("unversioned", doc)
        self.assertIn("ubuntu-latest", doc)
        self.assertIn("docs/agents/ubuntu-baseline.md", (ROOT / "AGENTS.md").read_text())
        self.assertIn('exclude_docs = "agents/"', (ROOT / "zensical.toml").read_text())


if __name__ == "__main__":
    unittest.main()
