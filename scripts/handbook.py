"""Build the portable review handbook with no network or third-party dependencies."""
from html import escape
from pathlib import Path
import re
import shutil

from package import ROOT, SKILL, version

LEVELS = {'M': 'Mandatory', 'R': 'Recommended', 'V': 'Modern'}
BOOK = 'Vue-3-Code-Review-Checklist.pdf'


def format_text(value):
    return re.sub(r'`([^`]+)`', r'<code>\1</code>', escape(value))


def build_handbook(destination: Path):
    source = (SKILL / 'references/handbook.md').read_text(encoding='utf-8')
    sections = re.findall(r'^### ([MRV]\d+) · (.+)\n\n(.+)\n\n\*\*Check\*\* (.+) \*\*Expected\*\* (.+)$',
                          source, re.M)
    expected = [f'{prefix}{i:02}' for prefix, total in zip(LEVELS, (30, 36, 18))
                for i in range(1, total + 1)]
    if [row[0] for row in sections] != expected:
        raise ValueError('Check the handbook format and rule sequence')
    articles = []
    for key, title, rule, check, outcome in sections:
        level = key[0]
        if 'R07' <= key <= 'R11':
            title = 'SOLID · ' + title
        articles.append(f'''<article id="{key}" data-level="{level}" tabindex="-1">
  <div class="tag"><a href="#{key}" aria-label="Link to {key}">{key}</a> {LEVELS[level]}</div>
  <div><h2>{format_text(title)}</h2><p>{format_text(rule)}</p>
  <dl><dt>Check</dt><dd>{format_text(check)}</dd>
  <dt>Expected</dt><dd>{format_text(outcome)}</dd></dl></div>
</article>''')
    page = (ROOT / 'scripts/handbook.html').read_text(encoding='utf-8')
    destination.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(SKILL / 'assets' / BOOK, destination / BOOK)
    html = page.replace('@version@', version()).replace('@pdf@', BOOK)
    (destination / 'index.html').write_text(html.replace('@rules@', '\n'.join(articles)), encoding='utf-8')
    print(f'{len(articles)} checks in {destination / "index.html"}')


if __name__ == '__main__':
    build_handbook(ROOT / 'dist/handbook')
