"""Build the blank interactive workbook from handbook sources in the skill assets folder."""
import json
import re
from pathlib import Path
import reportlab
from reportlab.pdfbase.ttfonts import TTFont
from package import ROOT, SKILL, version as skill_version
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor as C
from reportlab.lib.pagesizes import A4
from reportlab.pdfbase import pdfmetrics as fm
version = skill_version()
source = (SKILL / 'references/handbook.md').read_text(encoding='utf-8')
rows = re.findall(r'^### [MRV]\d+ · (.+)\n\n([^\n]+)', source.replace('`', ''), re.M)
topics = json.loads((ROOT / 'scripts/topics.json').read_text(encoding='utf-8'))
if len(rows) != 84 or len(topics) != 14:
    raise ValueError('Expected 14 sections of six checks')
pages = [(item['title'], item['lead'], rows[i*6:i*6+6], item['example'],
          item['code'], item['links']) for i, item in enumerate(topics)]
faces = {key: 'Helvetica' for key in ['book', 'med']}
fm.registerFont(TTFont('VeraBold', str(Path(reportlab.__file__).parent / 'fonts/VeraBd.ttf')))
faces.update({key: 'VeraBold' for key in ['bold', 'heavy', 'demi']})
faces['mono'] = 'Courier'
W, H = A4
file = SKILL / 'assets/Vue-3-Code-Review-Checklist.pdf'
file.parent.mkdir(exist_ok=True)
c = canvas.Canvas(str(file), invariant=1, pagesize=A4, pageCompression=1)
c.setTitle('Vue 3 Code Review Checklist | 84 checks and a review log')
c.setAuthor('Vue Quality contributors')
c.setSubject('Mandatory checks, recommended practices and modern Vue patterns')
ink = '#152D3D'
muted = '#455E6E'
gray = '#D6E0E2'
white = '#FFFFFF'
green = '#08765D'
mint = '#53DBAB'
colors = ['#AE402C', '#08735E', '#4D4BAC']
lights = ['#FBEEE9', '#E6F5EE', '#EFEEFC']
names = ['Mandatory checks', 'Recommended practices', 'Modern Vue patterns']
choices = [['Pass', 'Fix', 'N/A'], ['Met', 'Plan', 'Skip'], ['Use', 'Plan', 'Skip']]
L = 38
R = W - L


def width(s, f, z):
    return fm.stringWidth(s, faces[f], z)


def txt(x, y, s, f='book', z=11, k=ink, a='l'):
    c.setFillColor(C(k))
    c.setFont(faces[f], z)
    if a == 'r':
        x -= width(s, f, z)
    if a == 'c':
        x -= width(s, f, z) / 2
    if x < 0 or x + width(s, f, z) > W:
        raise ValueError(('text outside page', s))
    c.drawString(x, H - y, s)


def rect(x, y, w, h, k, r=0):
    c.setFillColor(C(k))
    c.roundRect(x, H - y - h, w, h, r, fill=1, stroke=0)


def line(x, y, x2, y2, k=gray, w=0.75):
    c.setStrokeColor(C(k))
    c.setLineWidth(w)
    c.line(x, H - y, x2, H - y2)


def tri(pts, k):
    p = c.beginPath()
    p.moveTo(pts[0][0], H - pts[0][1])
    for x, y in pts[1:]:
        p.lineTo(x, H - y)
    p.close()
    c.setFillColor(C(k))
    c.drawPath(p, stroke=0, fill=1)


def mark(x, y, s, k=green, k2=ink):
    tri([(x, y), (x + s, y), (x + s * 0.5, y + s * 0.85)], k)
    tri([(x + s * 0.19, y), (x + s * 0.81, y), (x + s * 0.5, y + s * 0.53)], k2)


def wrap(s, w, f, z):
    ls = ['']
    for word in s.split():
        trial = (ls[-1] + ' ' + word).strip()
        if width(trial, f, z) > w:
            ls.append(word)
        else:
            ls[-1] = trial
    return ls


def para(x, y, s, w, z=10.4, lh=13.7, f='book', k=muted, mx=3):
    ls = wrap(s, w, f, z)
    if len(ls) > mx:
        raise ValueError(('paragraph too long', s))
    for i, l in enumerate(ls):
        txt(x, y + i * lh, l, f, z, k)


def jump(p, x, y, w, h):
    c.linkRect('', f'pg{p}', (x, H - y - h, x + w, H - y), relative=0, thickness=0)


def page(p, title):
    c.bookmarkPage('pg' + str(p))
    c.addOutlineEntry(title, 'pg' + str(p), level=0)


def field(n, x, y, w, h, limit, multi=False):
    c.acroForm.textfield(name=n, tooltip=n,
        x=x, y=H - y - h, width=w, height=h, fontName='Helvetica', fontSize=10.5,
        fillColor=C('#F3F7F8'),
        borderWidth=0, textColor=C(ink), maxlen=limit, fieldFlags='multiline' if multi else '')
    line(x, y + h, x + w, y + h, '#A7BBC4', 0.8)


def foot(p):
    line(L, 793, R, 793)
    txt(L, 812, 'VUE QUALITY   /   v' + version, 'bold', 8.4)
    if p > 1:
        txt(244, 812, 'Contents', 'demi', 9, green)
        jump(1, 241, 798, 51, 19)
        if p < 20:
            txt(311, 812, 'Review log', 'demi', 9, green)
            jump(20, 309, 798, 55, 19)
    else:
        txt(245, 812, 'Interactive PDF   /   A4', 'med', 9, muted)
    txt(R, 812, f'{p:02} / 20', 'mono', 9, muted, 'r')
    c.showPage()


def head(p, title, lead, k, label):
    page(p, title)
    mark(L, 30, 18, k)
    txt(L + 26, 42, label.upper(), 'bold', 9.4, k)
    txt(R, 42, 'VUE 3    /    REVIEW GUIDE', 'demi', 8.7, muted, 'r')
    txt(L, 83, title, 'bold', 23.5)
    para(L, 106, lead, R - L, 11.4, 15.2, 'med', muted, 2)


# The cover links to each category, four exercises and the log.
page(1, 'Vue 3 code review')
rect(0, 0, W, 233, ink)
mark(423, 43, 134, mint, '#335467')
tri([(468, 43), (512, 43), (490, 80)], ink)
txt(L, 47, 'VUE QUALITY   /   REVIEW WORKBOOK   /   v' + version, 'bold', 9.7, mint)
txt(L, 112, 'Vue 3 code review', 'heavy', 32, white)
txt(L, 156, 'checklist', 'heavy', 32, white)
txt(L, 202, '84 checks    /    14 examples    /    4 decision exercises', 'med', 12, white)
txt(L, 268, 'Review details', 'bold', 17)
for n, x, y, w, lim in [
    ('Project / pull request', L, 293, 319, 56),
    ('Vue version', 375, 293, R - 375, 26),
    ('Reviewer', L, 349, 319, 49),
    ('Date', 375, 349, R - 375, 21)
]:
    txt(x, y, n, 'demi', 10, muted)
    field(n, x, y + 7, w, 25, lim)
txt(L, 426, 'Choose a section', 'bold', 17)
txt(R, 425, 'Click a heading to jump there.', 'med', 10, muted, 'r')
for i, (start, end, n, desc) in enumerate([
    (2, 6, 30, 'Select Pass, Fix or N/A for each item. Resolve applicable failures before approval.'),
    (7, 12, 36, 'Includes KISS, DRY, YAGNI and SOLID on pages 7 and 8. Mark each practice as met, plan an improvement or record why you skipped it.'),
    (13, 15, 18, 'Mark patterns already in use, plan an upgrade or skip those that do not fit your Vue version or project needs.')
]):
    y = 443 + i * 84
    k = colors[i]
    rect(L, y, 4, 70, k)
    txt(L + 17, y + 18, names[i], 'bold', 14.6, k)
    txt(R, y + 17, f'{n} checks   /   pp. {start:02}-{end:02}', 'demi', 10, muted, 'r')
    para(L + 17, y + 40, desc, 464, 11, 14.4, 'med', ink, 2)
    jump(start, L, y, R - L, 70)
rect(L, 701, R - L, 72, '#EDF4F5', 6)
for i, title in enumerate(['Architecture', 'Recovery', 'Drafts', 'Nuxt data', 'Review log']):
    x = L + 13 + i * 101
    txt(x, 728, f'{16 + i:02}', 'mono', 11, green)
    txt(x, 750, title, 'bold', 11.1)
    jump(16 + i, x - 5, 710, 100, 55)
foot(1)

# Each topic has six radio groups and an example.
for p, (title, lead, rows, example, code, links) in enumerate(pages, 2):
    cat = 0 if p < 7 else 1 if p < 13 else 2
    k = colors[cat]
    opts = choices[cat]
    prefix = 'MRV'[cat]
    start = [2, 7, 13][cat]
    head(p, title, lead, k, f'0{cat + 1}   /   ' + names[cat])
    rect(L, 139, R - L, 27, lights[cat], 3)
    txt(L + 9, 156, 'ID', 'bold', 9, k)
    txt(L + 47, 156, 'WHAT TO CHECK', 'bold', 9, k)
    xs = [R - 99, R - 59, R - 19]
    for x, o in zip(xs, opts):
        txt(x, 156, o, 'bold', 9.4, k, 'c')
    for j, (heading, desc) in enumerate(rows):
        y = 168 + j * 77.1
        id = prefix + f'{(p - start) * 6 + j + 1:02}'
        txt(L + 6, y + 17, id, 'mono', 9.6, k)
        if width(heading, 'bold', 10.6) > 350:
            raise ValueError(heading)
        txt(L + 47, y + 17, heading, 'bold', 10.6)
        para(L + 47, y + 33, desc, 346, 10.1, 12.85, 'book', ink)
        for x, o in zip(xs, opts):
            c.acroForm.radio(name=id, tooltip=id + ' - ' + heading, value=o.replace('/', ''),
                x=x - 6.65, y=H - y - 43.65, size=13.3,
                borderWidth=0.9, borderColor=C('#849DA9'),
                fillColor=C(white), textColor=C(k), fieldFlags='radio')
        if j < 5:
            line(L, y + 76, R, y + 76)
    rect(L, 638, R - L, 111, ink, 6)
    txt(L + 14, 657, example, 'demi', 10.5, mint)
    for j, l in enumerate(code):
        if width(l, 'mono', 9.45) > R - L - 28:
            raise ValueError(l)
        txt(L + 14, 674 + j * 11.7, l, 'mono', 9.45, '#F1F7F9' if not l.strip().startswith(('//', '<!--')) else '#BCD3DB')
    txt(L, 774, 'READ', 'bold', 8.4, muted)
    x = L + 40
    for label, url in links:
        if not url.startswith('https'):
            url = 'https://vuejs.org/guide/' + url + '.html'
        txt(x, 774, label, 'demi', 9.1, k)
        w = width(label, 'demi', 9.1)
        line(x, 776, x + w, 776, k, 0.45)
        c.linkURL(url, (x, H - 780, x + w, H - 761), relative=0, thickness=0)
        x += w + 17
    if x - 17 > R:
        raise ValueError(title)
    foot(p)

# Closing exercises and review log.
exercises = (ROOT / 'docs/decisions.md').read_text(encoding='utf-8').split('\n## ')[1:]
if len(exercises) != 4:
    raise ValueError('Expected four decision exercises')
for p, block in enumerate(exercises, 16):
    body, question = block.split('**Review prompt** ')
    intro, *cases = body.strip().split('\n### ')
    title, lead = intro.strip().split('\n\n')
    color = (p - 15) % len(colors)
    k = colors[color]
    head(p, title, lead, k, 'Decision exercise   /   0' + str(p - 15))
    if len(cases) != 5:
        raise ValueError(title)
    for i, case in enumerate(cases):
        label, detail = case.strip().split('\n\n')
        y = 157 + 104 * i
        line(L, y - 12, R, y - 12)
        rect(L, y, 31, 26, lights[color], 5)
        txt(L + 15.5, y + 17, f'{i + 1:02}', 'bold', 10, k, 'c')
        txt(L + 45, y + 15, label, 'bold', 13)
        para(L + 45, y + 36, detail, R - L - 47, 10.8, 14.4, 'book', ink, 4)
    rect(L, 681, R - L, 92, ink, 6)
    txt(L + 16, 704, 'REVIEW PROMPT', 'bold', 9.4, mint)
    para(L + 16, 725, question, R - L - 34, 11, 15, 'med', white, 3)
    foot(p)
head(20, 'Review log', 'Record the source, trigger, impact and next action. Leave the ID blank when no check fits. Save a separate copy for each review.', green, 'Decision and evidence')
for i in range(4):
    y = 149 + 115 * i
    for lab, x, w, lim in [('Check ID', L, 76, 8), ('File and line', L + 89, 263, 43), ('Owner', L + 365, R - L - 365, 22)]:
        txt(x, y, lab, 'demi', 9.8, muted)
        field(f'Finding {i + 1} - {lab}', x, y + 6, w, 21, lim)
    txt(L, y + 43, 'Trigger, impact and next action', 'demi', 9.8, muted)
    field(f'Finding {i + 1} - Details', L, y + 49, R - L, 44, 205, True)
txt(L, 620, 'Verification', 'bold', 14)
txt(L, 639, 'List tests run, results, remaining risks and reasons for skipped checks.', 'med', 10, muted)
field('Verification results', L, 647, R - L, 53, 237, True)
txt(L, 728, 'Decision', 'bold', 14)
for x, o in zip([L, L + 147, L + 319], ['Approve', 'Request changes', 'Needs verification']):
    c.acroForm.radio(name='Review decision', tooltip='Review decision', value=o.replace(' ', ''),
        x=x, y=H - 760, size=14,
        borderWidth=0.9, borderColor=C('#849DA9'),
        fillColor=C(white), textColor=C(green), fieldFlags='radio')
    txt(x + 22, 757, o, 'demi', 11)
foot(20)
c.save()
