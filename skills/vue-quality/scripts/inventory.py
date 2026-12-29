"""Inventory named project directories without reading file contents or following links."""
import argparse
import json
import os
from pathlib import Path
import stat

SKIP = {".git", ".nuxt", ".output", ".cache", ".vite", ".turbo", ".yarn",
        ".pnpm-store", "node_modules", "dist", "coverage", "__pycache__"}


def inventory(base, names):
    base = Path(base).resolve(strict=True)
    report = {key: [] for key in ("roots", "files", "empty_leaves", "empty_parents",
                                    "skipped", "unreadable")}
    roots = set()
    for name in names:
        root = Path(name)
        if not root.parts or root.is_absolute() or ".." in root.parts:
            raise ValueError(f"Choose a relative directory below the project: {name}")
        current = base
        for part in root.parts:
            current /= part
            if (part in SKIP or current.is_symlink() or os.path.ismount(current)
                    or not current.is_dir()):
                raise ValueError(f"Missing, linked, excluded or non-directory root: {name}")
        roots.add(root)

    def visit(path):
        key = str(path.relative_to(base))
        try:
            mode = path.lstat().st_mode
            if stat.S_ISREG(mode):
                report["files"].append(key)
                return False
            if not stat.S_ISDIR(mode) or path != base and (path.name in SKIP or os.path.ismount(path)):
                report["skipped"].append(key)
                return False
            entries = sorted(path.iterdir())
        except OSError:
            report["unreadable"].append(key)
            return False
        empty = True
        for child in entries:
            if not visit(child):
                empty = False
        if empty:
            report["empty_parents" if entries else "empty_leaves"].append(key)
        return empty

    for root in sorted(roots):
        if not any(parent in roots for parent in root.parents):
            report["roots"].append(str(root))
            visit(base / root)
    return report


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("roots", nargs="+", help="Relative source directories, e.g. app shared public")
    args = cli.parse_args()
    try:
        report = inventory(Path.cwd(), args.roots)
    except (OSError, ValueError) as error:
        cli.error(str(error))
    print(json.dumps(report, indent=2))
    if report["unreadable"]:
        raise SystemExit(1)
