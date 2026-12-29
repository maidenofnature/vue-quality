"""Build the skill archive and checksum without adding repository files."""
from hashlib import sha256
from pathlib import Path
import re
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1]
SKILL = ROOT / "skills" / "vue-quality"


def version():
    header = (SKILL / "SKILL.md").read_text(encoding="utf-8").split("---", 2)[1]
    result = re.search(r'^  version: "(\d+\.\d+\.\d+)"$', header, re.MULTILINE)
    if not result:
        raise ValueError("Expected a numeric release version in SKILL.md")
    return result.group(1)


def build(destination):
    destination.mkdir(parents=True, exist_ok=True)
    archive = destination / f"vue-quality-skill-{version()}.zip"
    with ZipFile(archive, "w") as bundle:
        for path in sorted(SKILL.rglob("*")):
            if path.is_symlink():
                raise ValueError(f"Unexpected symlink in the skill: {path.name}")
            if not path.is_file() or path.name == ".DS_Store":
                continue
            relative = path.relative_to(SKILL)
            if relative.as_posix() not in ("SKILL.md", "LICENSE", "scripts/inventory.py") and not (
                relative.parts[0] in ("references", "agents", "assets", "scripts")
                and path.suffix in (".md", ".yaml", ".svg", ".pdf", ".mjs")
                and not any(part.startswith(".") for part in relative.parts)
            ):
                raise ValueError(f"Unexpected skill file: {relative}")
            entry = ZipInfo(f"vue-quality/{relative.as_posix()}")
            entry.external_attr = 0o100644 << 16
            bundle.writestr(entry, path.read_bytes(), compress_type=ZIP_DEFLATED)
    digest = sha256(archive.read_bytes()).hexdigest()
    archive.with_suffix(".zip.sha256").write_text(f"{digest}  {archive.name}\n", encoding="ascii")
    return archive


def plugin(destination, skill_zip):
    """Bundle one complete skill along with its Cursor manifest and license."""
    import json
    manifest = ROOT / '.cursor-plugin/plugin.json'
    metadata = json.loads(manifest.read_text(encoding="utf-8"))
    if metadata['version'] != version() or metadata['name'] != SKILL.name:
        raise ValueError('Plugin version differs from the skill')
    name = destination / f"vue-quality-cursor-{version()}.zip"
    with ZipFile(skill_zip) as skill, ZipFile(name, 'w') as bundle:
        contents = {'.cursor-plugin/plugin.json': manifest.read_bytes(),
                    'LICENSE': (ROOT / 'LICENSE').read_bytes()}
        contents.update({'skills/' + key: skill.read(key) for key in skill.namelist()})
        if metadata['logo'].removeprefix('./') not in contents:
            raise ValueError('Missing plugin icon')
        for key, data in sorted(contents.items()):
            entry = ZipInfo(key)
            entry.external_attr = 0o100644 << 16
            bundle.writestr(entry, data, compress_type=ZIP_DEFLATED)
    digest = sha256(name.read_bytes()).hexdigest()
    name.with_suffix(".zip.sha256").write_text(f"{digest}  {name.name}\n", encoding="ascii")
    return name

if __name__ == "__main__":
    archive = build(ROOT / 'dist')
    print(archive)
    print(plugin(ROOT / 'dist', archive))
