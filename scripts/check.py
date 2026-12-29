"""Check the install, guide links, rules, blank form and distribution archive."""
import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path
from zipfile import ZipFile

import yaml
from pypdf import PdfReader

from package import ROOT, SKILL, build, version


def require(condition, message):
    if not condition:
        raise ValueError(message)


def files(directory):
    return {f.relative_to(directory).as_posix(): f.read_bytes()
            for f in directory.rglob("*") if f.is_file() and f.name != ".DS_Store"}


def check_docs():
    entry = SKILL / "SKILL.md"
    meta = yaml.safe_load(entry.read_text(encoding="utf-8").split("---", 2)[1])
    require(meta["name"] == SKILL.name and meta["description"], "Invalid skill metadata")
    config = yaml.safe_load((SKILL / "agents/openai.yaml").read_text(encoding="utf-8"))
    require(config["policy"]["allow_implicit_invocation"], "Implicit invocation disabled")
    require("$vue-quality" in config["interface"]["default_prompt"], "Check the prompt")
    for icon in ("icon_small", "icon_large"):
        require((SKILL / config["interface"][icon]).is_file(), f"Missing {icon}")
    require((ROOT / "LICENSE").read_bytes() == (SKILL / "LICENSE").read_bytes(), "License mismatch")
    guides = set(SKILL.glob("references/*/guide.md"))
    require(len(guides) == 11, "Expected 11 workflows")
    pending, visited = [entry], set()
    while pending:
        path = pending.pop()
        if path in visited:
            continue
        visited.add(path)
        for link in local_links(path):
            require(link.is_relative_to(SKILL), f"Link leaves skill directory: {link}")
            if link.suffix == ".md":
                pending.append(link)
    require(visited == set(SKILL.rglob("*.md")), "Unreachable skill document")
    for path in [*ROOT.glob("*.md"), ROOT / "examples/search/README.md"]:
        for link in local_links(path):
            require(link.is_relative_to(ROOT), f"Link leaves repository: {link}")
    for path in (ROOT / "README.md", ROOT / "README.fa.md"):
        require(f"vue-quality-skill-{version()}.zip" in path.read_text(encoding="utf-8"),
                f"Check download version in {path.name}")


def local_links(path):
    for url in re.findall(r'\]\(([^ )]+)\)', path.read_text(encoding="utf-8")):
        if url.startswith(("https://", "#")):
            continue
        target = (path.parent / url.split("#")[0]).resolve()
        require(target.exists(), f"Broken link in {path}: {url}")
        yield target


def check_workbook():
    text = (SKILL / "references/handbook.md").read_text(encoding="utf-8")
    ids = re.findall(r"^### ([MRV]\d+)", text, re.MULTILINE)
    expected = [f"{letter}{i:02}" for letter, count in (("M", 30), ("R", 36), ("V", 12))
                for i in range(1, count + 1)]
    require(ids == expected, "Missing, duplicate or out-of-order checklist IDs")
    pdf = PdfReader(SKILL / "assets/Vue-3-Code-Review-Checklist.pdf")
    fields = pdf.get_fields() or {}
    require(len(pdf.pages) == 19 and set(ids) <= fields.keys(), "Workbook pages or checks differ")
    require(all(str(field.get("/V", "")) in ("", "None", "/Off") for field in fields.values()),
            "Use the blank workbook, without completed review fields")


def check_install(tmp):
    archive = build(tmp)
    with ZipFile(archive) as bundle:
        require(bundle.testzip() is None, "Damaged ZIP")
        require(len(bundle.namelist()) == len(set(bundle.namelist())), "Duplicate entry")
        require({f"vue-quality/{k}": v for k, v in files(SKILL).items()} ==
                {n: bundle.read(n) for n in bundle.namelist()}, "Archive differs from source")
    run = [sys.executable, ROOT / "scripts/install.py", tmp]
    dest = tmp / ".agents/skills/vue-quality"
    subprocess.run([*run, "--dry-run"], check=True)
    require(not dest.exists(), "Dry run wrote files")
    subprocess.run(run, check=True)
    require(files(dest) == files(SKILL), "Installed skill differs from source")
    entry = dest / "SKILL.md"
    entry.write_text("Existing local changes", encoding="utf-8")
    subprocess.run(run, check=True)
    require(entry.read_text(encoding="utf-8") == "Existing local changes", "Overwrote a local skill")
    # Use a synthetic workspace, with deliberately mismatched dependency metadata.
    manifest = tmp / "node_modules/vue/package.json"
    manifest.parent.mkdir(parents=True)
    manifest.write_text('{"name":"vue","version":"3.5.2"}', encoding="utf-8")
    (tmp / "package.json").write_text('{"dependencies":{"vue":"^3.5.0"}}', encoding="utf-8")
    (tmp / "package-lock.json").write_text(
        '{"packages":{"node_modules/vue":{"version":"3.5.1"}}}', encoding="utf-8")
    report = json.loads(subprocess.check_output(["node", dest / "scripts/profile.mjs", tmp]))
    require(report["packages"]["vue"]["status"] == "mismatch", "Missed a Vue version mismatch")


if __name__ == "__main__":
    check_docs()
    check_workbook()
    with tempfile.TemporaryDirectory() as folder:
        check_install(Path(folder))
    print("Verified the skill, 11 workflows, 78 checks, workbook, installer, ZIP and profiler.")
