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


if __name__ == "__main__":
    print(build(ROOT / "dist"))
