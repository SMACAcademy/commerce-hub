"""Printable cut-out flashcards: one A4 PDF per chapter (and one for all chapters), made from a subject's built decks.

    py -3.10 tools/flashcards/print_cards.py --deck DIR             # DIR/deck/chNN.js -> DIR/print/Flashcards_chNN.pdf + Flashcards_All.pdf
    py -3.10 tools/flashcards/print_cards.py --deck DIR --ch 7,13   # only these chapters
    py -3.10 tools/flashcards/print_cards.py --deck DIR --png       # also page images in DIR/src/shots_print/ (git-ignored)

Each sheet holds 8 cards (2 columns x 4 rows, 95 x 69 mm, dashed cut lines). Pages alternate: questions, then the answers
of the same 8 cards, with the columns swapped so they line up when printed on both sides (flip on the long edge).
Front = chapter, topic and the question (for a trap card, the working with a slip). Back = the formula and when to use it
(for a trap card, the slip and the correct working). Figures and sample questions stay in the web cards: they do not fit.
Text that is too long for a card is made smaller (down to 6.5 pt); a card that still does not fit stops the build."""
import glob, json, os, re, sys
from playwright.sync_api import sync_playwright


ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))


def deck_arg():
    """--deck DIR = a subject's Flashcards folder (from the repo root); its flashcards.json says where its Notes are"""
    if '--deck' not in sys.argv:
        sys.exit('usage: --deck CBSE-11/<Subject>/Flashcards  (a folder with flashcards.json, index.html, src/chNN.py)')
    d = sys.argv[sys.argv.index('--deck') + 1]
    d = d if os.path.isabs(d) else os.path.join(ROOT, d)
    return os.path.abspath(d), json.load(open(os.path.join(d, 'flashcards.json'), encoding='utf-8'))

DIR, CFG = deck_arg()
DECKS, OUT, SHOTS = os.path.join(DIR, 'deck'), os.path.join(DIR, 'print'), os.path.join(DIR, 'src', 'shots_print')
TITLE = CFG.get('title', 'Flashcards')

CSS = """
@page { size: A4; margin: 0 }
* { box-sizing: border-box }
body { margin: 0; font-family: 'Inter', 'IBM Plex Sans', 'Segoe UI', 'DejaVu Sans', sans-serif; color: #16202B }
.sheet { width: 210mm; height: 297mm; padding: 10mm; display: grid; grid-template-columns: 95mm 95mm; grid-template-rows: repeat(4, 69.25mm);
  page-break-after: always; break-after: page }
.c { border: 0.3mm dashed #9AA7B1; padding: 4mm 4.5mm 3.5mm; display: flex; flex-direction: column; overflow: hidden; position: relative }
.c.empty { border-color: transparent }
.top { display: flex; justify-content: space-between; gap: 3mm; font-size: 7pt; color: #5B6773; margin-bottom: 1.5mm; flex: none }
.top b { color: #2747A6; font-weight: 600 }
.top .n { font-weight: 700; color: #16202B; white-space: nowrap }
.in { flex: 1; min-height: 0; overflow: hidden; display: flex; flex-direction: column; justify-content: center; font-size: 11pt; line-height: 1.35 }
.front .in { text-align: center; font-weight: 600 }
.front.trap .in { text-align: left; font-weight: 400; justify-content: flex-start }
.back .in { text-align: center }
.back.trap .in { text-align: left; justify-content: flex-start }
.note { color: #5B6773; font-size: 0.8em; margin-top: 1.2mm }
.lbl { font-size: 0.72em; font-weight: 700; letter-spacing: .04em; text-transform: uppercase; margin-bottom: 0.6mm }
.trapl { color: #B4233A }
.okl { color: #1F7A4D }
.slip { background: #FBEDEF; border-radius: 1.5mm; padding: 1mm 1.8mm; margin-bottom: 1.5mm }
.fix { border-left: 0.6mm solid #1F7A4D; padding-left: 1.8mm }
.fc-tq { margin: 0 0 1mm; font-weight: 600 }
.fc-tw { margin: 0; padding-left: 5mm }
.fr { display: inline-flex; flex-direction: column; vertical-align: middle; text-align: center; line-height: 1.1; margin: 0 1px }
.fr > span:first-child { border-bottom: 0.25mm solid currentColor; padding: 0 2px }
.fr > span:last-child { padding: 0 2px }
.sq { border-top: 0.25mm solid currentColor; padding-top: 1px; margin-left: 1px }
table { border-collapse: collapse; margin: 0 auto; font-size: 0.85em } td, th { border: 0.2mm solid #D6DCDB; padding: 0.3mm 1.2mm }
svg { display: none }
ul.ls, ol.ls { text-align: left; margin: 0; padding-left: 4.5mm } ul.ls li, ol.ls li { margin: 0.2mm 0 } ul.ls.two, ol.ls.two { columns: 2; column-gap: 5mm } ol.ls.two li { break-inside: avoid } .lt { text-align: left }
.mn { display: block; color: #5B6773; font-size: 0.8em; margin-top: 1mm } table.cmp { font-size: 0.78em; text-align: left } table.cmp td, table.cmp th { vertical-align: top; padding: 0.1mm 0.9mm; line-height: 1.15 }
table.je td.r { text-align: right; white-space: nowrap } table.je td.to { padding-left: 4mm } table.je tr.nar td { font-style: italic; color: #5B6773 }
.foot { position: absolute; left: 10mm; right: 10mm; bottom: 3.5mm; font-size: 6.5pt; color: #9AA7B1; display: flex; justify-content: space-between }
"""

FIT = """() => { const bad = [];
  for (const el of document.querySelectorAll('.in')) {
    let fs = 11;
    while ((el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1) && fs > 6.5) { fs -= 0.25; el.style.fontSize = fs + 'pt'; }
    if (el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1) bad.push(el.closest('.c').dataset.id + (el.closest('.back') ? ' (back)' : ' (front)'));
  }
  return bad; }"""


def load(ch_only=None):
    decks = []
    for p in sorted(glob.glob(os.path.join(DECKS, 'ch[0-9][0-9].js'))):
        s = open(p, encoding='utf-8').read()
        d = json.loads(s[s.index('FC.add(') + 7:s.rindex(');')])
        if ch_only is None or d['ch'] in ch_only:
            decks.append(d)
    return decks


def strip_fig(h):
    return re.sub(r'<svg.*?</svg>', '', h or '', flags=re.S)


def front(d, c, n):
    trap = c.get('kind') == 'trap'
    body = (f'<div class="lbl trapl">🪤 Spot the mistake</div>{c["q"]}' if trap else c['q'])
    return (f'<div class="c front{" trap" if trap else ""}" data-id="{c["id"]}"><div class="top"><span>Ch {d["ch"]} · <b>{c["t"]}</b></span>'
            f'<span class="n">{d["ch"]}.{n}</span></div><div class="in"><div>{strip_fig(body)}</div></div></div>')


def back(d, c, n):
    trap = c.get('kind') == 'trap'
    if trap:
        body = f'<div class="slip"><b>The slip:</b> {c["note"]}</div><div class="fix"><div class="lbl okl">✓ Correct</div>{c["a"]}</div>'
    else:
        body = f'<div>{c["a"]}</div>' + (f'<div class="note">{c["note"]}</div>' if c.get('note') else '')
    return (f'<div class="c back{" trap" if trap else ""}" data-id="{c["id"]}"><div class="top"><span>{d["title"]}</span>'
            f'<span class="n">{d["ch"]}.{n}</span></div><div class="in"><div>{strip_fig(body)}</div></div></div>')


def sheets(items, title):
    """items = [(deck, card, number)]; 8 per sheet; the back page swaps the two columns for long-edge duplex printing"""
    out, pages = [], (len(items) + 7) // 8
    for k in range(pages):
        grp = items[8 * k:8 * k + 8]
        fronts = [front(*it) for it in grp] + ['<div class="c empty"></div>'] * (8 - len(grp))
        backs = [back(*it) for it in grp] + ['<div class="c empty"></div>'] * (8 - len(grp))
        mirrored = [backs[r * 2 + 1 - col] for r in range(4) for col in range(2)]
        foot = lambda side: f'<div class="foot"><span>{title} · {side}</span><span>sheet {k + 1} of {pages} · cut on the dashed lines</span></div>'
        out.append(f'<div class="sheet" style="position:relative">{"".join(fronts)}{foot("questions")}</div>')
        out.append(f'<div class="sheet" style="position:relative">{"".join(mirrored)}{foot("answers (print on the back, flip on the long edge)")}</div>')
    return out


def page(items, title):
    return (f'<!doctype html><html><head><meta charset="utf-8"><title>{title}</title><style>{CSS}</style></head><body>'
            + ''.join(sheets(items, title)) + '</body></html>')


def main():
    only = None
    if '--ch' in sys.argv:
        only = {int(x) for x in sys.argv[sys.argv.index('--ch') + 1].split(',')}
    decks = load(only)
    if not decks:
        sys.exit('no decks found')
    os.makedirs(OUT, exist_ok=True)
    jobs = [(f'Flashcards_ch{d["ch"]:02d}.pdf', f'{TITLE} · Ch {d["ch"]} {d["title"]}',
             [(d, c, i + 1) for i, c in enumerate(d['cards'])]) for d in decks]
    if only is None:
        jobs.append(('Flashcards_All.pdf', f'{TITLE} · flashcards',
                     [(d, c, i + 1) for d in decks for i, c in enumerate(d['cards'])]))
    bad = []
    with sync_playwright() as p:
        br = p.chromium.launch(); pg = br.new_page()
        pg.route(re.compile(r'^https?://'), lambda r: r.abort())
        for name, title, items in jobs:
            tmp = os.path.join(OUT, name + '.html')
            open(tmp, 'w', encoding='utf-8').write(page(items, title))
            pg.goto('file:///' + os.path.abspath(tmp).replace(os.sep, '/'))
            pg.emulate_media(media='print')
            bad += [f'{name}: {b}' for b in pg.evaluate(FIT)]
            pg.pdf(path=os.path.join(OUT, name), prefer_css_page_size=True, print_background=True)
            if '--png' in sys.argv and name != 'Flashcards_All.pdf':
                os.makedirs(SHOTS, exist_ok=True)
                pg.set_viewport_size({'width': 794, 'height': 1123})
                for k, el in enumerate(pg.query_selector_all('.sheet')):
                    el.screenshot(path=os.path.join(SHOTS, f'{name[:-4]}_{k + 1}.png'))
            os.remove(tmp)
            print(f'{name}: {len(items)} cards, {2 * ((len(items) + 7) // 8)} pages')
        br.close()
    if bad:
        print('cards that do not fit even at 6.5 pt:\n  ' + '\n  '.join(bad)); sys.exit(1)


if __name__ == '__main__':
    main()
