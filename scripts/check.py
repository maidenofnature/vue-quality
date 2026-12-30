"""Check the install, guide links, rules, blank form and distribution archive."""
import json
import os
import re
import subprocess
import sys
import tempfile
from pathlib import Path
from zipfile import ZipFile

import yaml
from pypdf import PdfReader, PdfWriter
from io import BytesIO

from package import ROOT, SKILL, build, plugin, version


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
    for guide in guides:
        relative = guide.relative_to(SKILL).as_posix()
        require(f"({relative})" in entry.read_text(encoding="utf-8"), f"Missing route for {guide}")
    require(set(SKILL.rglob("*.md")) - {entry} <= set(local_links(entry)),
            "Link each Markdown reference directly from SKILL.md")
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
    for path in [*ROOT.glob("*.md"), *ROOT.glob("docs/*.md"), *ROOT.glob("examples/*/README.md"),
                 *ROOT.glob("examples/workflows/evaluation/**/*.md")]:
        for link in local_links(path):
            require(link.is_relative_to(ROOT), f"Link leaves repository: {link}")
    for path in (ROOT / "README.md", ROOT / "README.fa.md"):
        require(f"vue-quality-skill-{version()}.zip" in path.read_text(encoding="utf-8"),
                f"Check download version in {path.name}")


def local_links(path):
    for url in re.findall(r'\]\(([^ )]+)\)', path.read_text(encoding="utf-8")):
        if url.startswith("https://"):
            continue
        name, _, fragment = url.partition("#")
        target = (path.parent / name.split("?")[0]).resolve() if name else path.resolve()
        require(target.is_relative_to(ROOT) and target.exists(), f"Broken link in {path}: {url}")
        if fragment:
            file = target / "README.md" if target.is_dir() else target
            text = file.read_text(encoding="utf-8")
            line = re.fullmatch(r"L(\d+)(?:-L(\d+))?", fragment)
            if line:
                start, end = line.groups()
                valid = 1 <= int(start) <= int(end or start) <= len(text.splitlines())
            else:
                headings = re.findall(r"^#{1,6} +(.+)$", text, re.M)
                valid = fragment in {re.sub(r"[^\w -]", "", h.lower().strip()).replace(" ", "-")
                                     for h in headings}
            require(valid, f"Broken fragment in {path}: {url}")
        if name:
            yield target


def check_workbook():
    text = (SKILL / "references/handbook.md").read_text(encoding="utf-8")
    ids = re.findall(r"^### ([MRV]\d+)", text, re.MULTILINE)
    expected = [f"{letter}{i:02}" for letter, count in (("M", 30), ("R", 36), ("V", 18))
                for i in range(1, count + 1)]
    require(ids == expected, "Missing, duplicate or out-of-order checklist IDs")
    def rule_blocks(source):
        blocks = {}
        for match in re.finditer(r"^### ([MRV]\d+) · .+?(?=^##|\Z)", source, re.M | re.S):
            key = match.group(1)
            require(key not in blocks, f"Duplicate rule {key}")
            blocks[key] = re.sub(r"\*\*[^*]+\*\* ", "", match.group().strip())
        return blocks

    handbook = rule_blocks(text)
    seen = set()
    for path in SKILL.glob("references/*/checks.md"):
        local = rule_blocks(path.read_text(encoding="utf-8"))
        require(local, f"Empty checklist {path}")
        for key, block in local.items():
            seen.add(key)
            if path.parent.name in ("review", "audit") and key in ("M29", "M30"):
                require("Proposed case only" in path.read_text(encoding="utf-8"), str(path))
                other = "audit" if path.parent.name == "review" else "review"
                paired = SKILL / "references" / other / "checks.md"
                require(block == rule_blocks(paired.read_text(encoding="utf-8"))[key],
                        f"Source-only evidence differs for {key}")
            else:
                require(handbook.get(key) == block, f"Rule drift in {path} for {key}")
    require(seen == set(ids), "Specialist references lost a rule")
    pdf = PdfReader(SKILL / "assets/Vue-3-Code-Review-Checklist.pdf")
    def compact(value):
        return "".join(value.split())

    pages = [compact(page.extract_text()) for page in pdf.pages]
    require("v" + version() in pages[0], "Workbook cover has the wrong version")
    rows = re.findall(r"^### ([MRV]\d+) · (.+)\n\n([^\n]+)", text.replace("`", ""), re.M)
    require(len(rows) == len(ids), "Incomplete handbook")
    for pos, (key, title, rule) in enumerate(rows):
        page = pages[1 + pos // 6]
        require(all(compact(part) in page for part in (key, title, rule)),
                f"Workbook differs for {key}")
    fields = pdf.get_fields() or {}
    require(len(pdf.pages) == 20 and set(ids) <= fields.keys(), "Workbook pages or checks differ")
    require(all(str(field.get("/V", "")) in ("", "None", "/Off") for field in fields.values()),
            "Use the blank workbook, without completed review fields")
    # Exercise every group and a text field without touching the distribution file.
    options = {"M": ("/Pass", "/Fix", "/NA"), "R": ("/Met", "/Plan", "/Skip"),
               "V": ("/Use", "/Plan", "/Skip")}
    chosen = {key: options[key[0]][i % 3] for i, key in enumerate(ids)}
    writer = PdfWriter(clone_from=pdf)
    writer.update_page_form_field_values(None, {**chosen, "Reviewer": "Example"}, auto_regenerate=False)
    buffer = BytesIO()
    writer.write(buffer)
    saved = PdfReader(buffer).get_fields()
    require(saved["Reviewer"]["/V"] == "Example", "Lost reviewer after save")
    for key, value in chosen.items():
        widgets = [child.get_object() for child in saved[key]["/Kids"]]
        states = [child["/AS"] for child in widgets]
        require(saved[key]["/V"] == value and states.count(value) == 1 and states.count("/Off") == 2,
                f"Invalid saved selection for {key}")
        require(all(child["/AS"] in child["/AP"]["/N"] for child in widgets),
                f"Missing radio appearance for {key}")


def check_install(tmp):
    archive = build(tmp)
    with ZipFile(archive) as bundle:
        require(bundle.testzip() is None, "Damaged ZIP")
        require(len(bundle.namelist()) == len(set(bundle.namelist())), "Duplicate entry")
        require({f"vue-quality/{k}": v for k, v in files(SKILL).items()} ==
                {n: bundle.read(n) for n in bundle.namelist()}, "Archive differs from source")
    with ZipFile(plugin(tmp, archive)) as cursor_zip, ZipFile(archive) as skill_zip:
        require(cursor_zip.testzip() is None, "Damaged plugin")
        require(set(cursor_zip.namelist()) == {".cursor-plugin/plugin.json", "LICENSE"} |
                {"skills/" + f for f in skill_zip.namelist()}, "Unexpected Cursor plugin layout")
        for f in skill_zip.namelist():
            require(cursor_zip.read("skills/" + f) == skill_zip.read(f), "Cursor skill mismatch")
    run = [sys.executable, ROOT / "scripts/install.py", tmp]
    dest = tmp / ".agents/skills/vue-quality"
    personal = tmp / "home"
    personal.mkdir()
    env = {**os.environ, "HOME": str(personal), "CODEX_HOME": str(personal / ".codex")}
    subprocess.run([*run, "--dry-run"], env=env, check=True)
    require(not dest.exists(), "Dry run wrote files")
    subprocess.run(run, env=env, check=True)
    require(files(dest) == files(SKILL), "Installed skill differs from source")
    cursor = tmp / "cursor-project"
    cursor.mkdir()
    subprocess.run(["git", "init", "-q", cursor], check=True)
    subprocess.run([*run[:-1], cursor, "--agent", "cursor"], env=env, check=True)
    require(files(cursor / ".cursor/skills/vue-quality") == files(SKILL), "Cursor copy differs")
    subprocess.run([*run[:-1], "--personal"], env=env, cwd=personal, check=True)
    require(files(personal / ".agents/skills/vue-quality") == files(SKILL), "Personal copy differs")
    legacy = tmp / "legacy"
    old = legacy / ".codex/skills/vue-quality"
    old.mkdir(parents=True)
    (old / "SKILL.md").write_text("Local notes", encoding="utf-8")
    env.update(HOME=str(legacy), CODEX_HOME=str(legacy / ".codex"))
    require(subprocess.run([*run[:-1], "--personal"], env=env, cwd=legacy, capture_output=True).returncode == 1, "Damaged install accepted")
    require(not (legacy / ".agents").exists(), "Created a duplicate personal skill")
    require((old / "SKILL.md").read_text(encoding="utf-8") == "Local notes", "Changed previous install")
    project = tmp / "other-project"
    project.mkdir()
    subprocess.run(["git", "init", "-q", project], check=True)
    preview = subprocess.run([*run[:-1], project, "--dry-run"], env=env, check=False,
                             text=True, capture_output=True)
    require("personal copy" in preview.stderr and "Skipped existing" in preview.stdout,
            "Dry run missed a cross-scope conflict")
    require(not (project / ".agents").exists(), "Preview created a project directory")
    old_project = project / ".codex/skills/vue-quality"
    old_project.mkdir(parents=True)
    (old_project / "SKILL.md").write_text("Local notes", encoding="utf-8")
    require(subprocess.run([*run[:-1], project], env=env, capture_output=True).returncode == 2, "Duplicate copies accepted")
    require(not (project / ".agents").exists(), "Duplicated a legacy project installation")
    require((old_project / "SKILL.md").read_text(encoding="utf-8") == "Local notes",
            "Changed previous project installation")
    entry = dest / "SKILL.md"
    entry.write_text("Existing local changes", encoding="utf-8")
    require(subprocess.run(run, env=env, capture_output=True).returncode != 0, "Corrupt copy accepted")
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
    print("Verified the skill, 11 workflows, 84 checks, workbook, installer, ZIP and profiler.")
