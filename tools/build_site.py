"""Build site/catalog.json for the Study Hub from site/library.json.

    py -3.10 tools/build_site.py          (run from anywhere; paths are relative to the repo root)

library.json lists the sections (subjects). For each section it can give:
  labs     [{title, note, path}]            interactive HTML labs (opened directly)
  guides   [{kind, title, path}]            whole-book PDFs (kind = detail | cheat | quick)
  chapters {pdfs, frags, labsJson, labsDir} chapter PDFs chNN_{detail,cheat,quick}.pdf; titles come from the
                                            fragment chNN_detail.html; the lab for each chapter from labs.json
  more     [{title, path}]                  anything else (PDF, xlsx, html …)
Every path is checked; a missing file stops the build.
"""
import html, json, os, re, sys, time

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
LIB = os.path.join(ROOT, 'site', 'library.json')
OUT = os.path.join(ROOT, 'site', 'catalog.json')
errors = []


def rel(p):
    return p.replace('\\', '/')


def full(p):
    return os.path.join(ROOT, *p.split('/'))


def pdf_pages(path):
    """Page count from the /Type /Pages tree root (works for the Chromium-made PDFs in this repo)."""
    try:
        b = open(path, 'rb').read()
    except OSError:
        return None
    best = 0
    for m in re.finditer(rb'/Count\s+(\d+)', b):
        w = b[max(0, m.start() - 300):m.end() + 300]
        if re.search(rb'/Type\s*/Pages\b', w):
            best = max(best, int(m.group(1)))
    return best or None


# Folders of the website that are built by the publish workflow, not committed (library.json "built": {prefix: source}):
# today the Accountancy Learning App app, built from Accountancy-Master/ into accountancy/. Links into them are taken as given.
BUILT = {}


def built(p):
    return any(p.startswith(pre) for pre in BUILT)


def fileinfo(p, title=None, **extra):
    if built(p):
        d = {'path': rel(p), 'ext': 'html', 'kb': 0, 'built': True}
        if title:
            d['title'] = title
        d.update(extra)
        return d
    fp = full(p)
    if not os.path.isfile(fp):
        errors.append(f'missing file: {p}')
        return None
    ext = os.path.splitext(p)[1].lower().lstrip('.')
    d = {'path': rel(p), 'ext': ext, 'kb': round(os.path.getsize(fp) / 1024)}
    if title:
        d['title'] = title
    if ext == 'pdf':
        d['pages'] = pdf_pages(fp)
    d.update(extra)
    return d


def strip(s):
    return html.unescape(re.sub(r'<[^>]+>', '', s)).strip()


def frag_meta(path):
    """Chapter number line, title, sub-topics and marks from a PDF fragment."""
    if not os.path.isfile(path):
        return {}
    s = open(path, encoding='utf-8').read()[:4000]
    g = lambda rx: (lambda m: strip(m.group(1)) if m else '')(re.search(rx, s, re.S))
    return {'cnum': g(r'class="cnum">(.*?)</div>'), 'title': g(r'<h2>(.*?)</h2>'), 'sub': g(r'class="sub">(.*?)</div>'), 'marks': g(r'class="cmeta">(.*?)</div>')}


def chapters_of(ch_str):
    """'Ch 4–5' -> [4, 5]; 'Ch 7, 8, 12' -> [7, 8, 12]; 'Foundation for Ch 10–12' -> [10, 11, 12]; 'Part C' -> []."""
    out = []
    for a, b in re.findall(r'(\d+)\s*(?:[–-]\s*(\d+))?', ch_str or ''):
        out += list(range(int(a), int(b or a) + 1))
    return out


def build_chapters(cfg, sec_id):
    pdf_dir, frag_dir = cfg['pdfs'], cfg['frags']
    if not os.path.isdir(full(pdf_dir)):
        errors.append(f'missing folder: {pdf_dir}')
        return [], []
    labs = json.load(open(full(cfg['labsJson']), encoding='utf-8')) if cfg.get('labsJson') else []
    lab_items = []
    for L in labs:
        if L.get('std'):
            p = rel(os.path.normpath(os.path.join(os.path.dirname(cfg['labsJson']), L['html'])))
        else:
            p = cfg['labsDir'] + '/' + L['out']
        info = fileinfo(p, strip(L['title']), ch=L.get('ch', ''), blurb=strip(L.get('blurb', '')), foundation=bool(L.get('std')), pill=strip(L.get('pill', '')))
        if info:
            info['chapters'] = chapters_of(L.get('ch', ''))
            lab_items.append(info)
    names = [n for n in sorted(os.listdir(full(pdf_dir))) if n not in cfg.get('skip', [])]
    chap, extra = {}, {}
    for n in names:
        m = re.match(r'ch(\d+)_(detail|cheat|quick)\.pdf$', n)
        if m:
            chap.setdefault(int(m.group(1)), {})[m.group(2)] = fileinfo(f'{pdf_dir}/{n}')
            continue
        m = re.match(r'(.+?)_(detail|cheat|quick)\.pdf$', n)
        key, kind = (m.group(1), m.group(2)) if m else (os.path.splitext(n)[0], 'detail')
        if n.lower().endswith('.pdf'):
            extra.setdefault(key, {})[kind] = fileinfo(f'{pdf_dir}/{n}')
    out = []
    for num in sorted(chap):
        meta = frag_meta(os.path.join(full(frag_dir), f'ch{num:02d}_detail.html'))
        out.append({'id': f'{sec_id}-ch{num}', 'num': num, 'title': meta.get('title') or f'Chapter {num}', 'unit': meta.get('cnum', ''),
                    'sub': meta.get('sub', ''), 'marks': meta.get('marks', ''), 'files': chap[num],
                    'labs': [{'path': L['path'], 'title': L['title'], 'foundation': L['foundation'], **({'pill': L['pill']} if L.get('pill') else {})} for L in lab_items if num in L['chapters']]})
    # apps (e.g. the Accounting Universe): a "Practise" link on each chapter that has a matching screen
    for app in cfg.get('apps', []):
        if not (built(app['path']) or os.path.isfile(full(app['path']))):
            errors.append(f"missing app: {app['path']}")
            continue
    for e in out:
        e['apps'] = [{'title': a['title'], 'path': a['path'], 'route': a['routes'][str(e['num'])], 'what': a.get('what', {}).get(str(e['num']), ''),
                      'icon': a.get('icon', '🌐'), 'label': a.get('label', 'Practise')}
                     for a in cfg.get('apps', []) if str(e['num']) in a['routes'] and (built(a['path']) or os.path.isfile(full(a['path'])))]
    more = []
    for key in sorted(extra):
        meta = frag_meta(os.path.join(full(frag_dir), f'{key}_detail.html'))
        title = meta.get('title') or key.replace('_', ' ').title()
        if key == 'errata':
            title = 'Book slips (errata)'
        more.append({'id': f'{sec_id}-{key}', 'title': title, 'unit': meta.get('cnum', ''), 'sub': meta.get('sub', ''), 'files': extra[key],
                     'labs': [{'path': L['path'], 'title': L['title'], 'foundation': False} for L in lab_items if not L['chapters'] and key.startswith('prac')]})
    return out, more


# ---------- HTML reading pages: one page per chapter fragment, with a topic menu ----------
KINDS = [('detail', 'Notes', '📘'), ('cheat', 'Cheat sheet', '🗂️'), ('quick', 'One-glance', '⚡'), ('answers', 'Book answers', '✍️')]
FONTS = '<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&family=Poppins:wght@600;700&display=swap" rel="stylesheet">'


def slug(s, used):
    b = re.sub(r'[^a-z0-9]+', '-', strip(s).lower()).strip('-')[:48] or 'topic'
    k, i = b, 2
    while k in used:
        k, i = f'{b}-{i}', i + 1
    used.add(k)
    return k


def prepare(html_src, kind):
    """Add ids to headings, wrap tables for sideways scrolling, return (html, toc[(level, id, text)])."""
    used, toc = set(), []
    has_sh = 'class="sh"' in html_src
    def head(m):
        tag, attrs, inner = m.group(1), m.group(2) or '', m.group(3)
        cls = re.search(r'class="([^"]*)"', attrs)
        cls = cls.group(1).split() if cls else []
        if kind in ('detail', 'answers') and has_sh:
            level = 1 if (tag == 'h3' and 'sh' in cls) else 2 if (tag == 'h4' and 'ssh' in cls) else 0
        else:
            level = 1 if tag == 'h3' else 0
        if not level:
            return m.group(0)
        given = re.search(r'(?:^|\s)id="([^"]+)"', attrs)
        if given:  # keep the fragment's own id (Book answers use ids like cyp-1-2) and still list it
            used.add(given.group(1)); toc.append((level, given.group(1), strip(inner)))
            return m.group(0)
        hid = slug(inner, used)
        toc.append((level, hid, strip(inner)))
        return f'<{tag}{attrs} id="{hid}">{inner}</{tag}>'
    out = re.sub(r'<(h3|h4)(\s[^>]*)?>(.*?)</\1>', head, html_src, flags=re.S)
    out = re.sub(r'<table', '<div class="tw"><table', out)
    out = out.replace('</table>', '</table></div>')
    return out, toc


def esc(s):
    return html.escape(str(s), quote=True)


def write_reader(cfg, sec, entries):
    """entries: chapter/extra dicts (with 'files'); writes site/read/<sec>/*.html and sets entry['read'], entry['topics']."""
    frag_dir = cfg['frags']
    css = cfg.get('css') or rel(os.path.normpath(os.path.join(frag_dir, '..', 'style.css')))
    if not os.path.isfile(full(css)):
        errors.append(f'missing stylesheet: {css}')
        return
    out_dir = f"site/read/{sec['id']}"
    os.makedirs(full(out_dir), exist_ok=True)
    up = '../../../'  # from site/read/<sec>/ to the repo root
    hub = f"{up}index.html#c{sec['class']}-{sec['subject']}"  # the subject's page in the Hub (class → subject), not the home page
    pages = []  # (entry, kind, src, out)
    for e in entries:
        key = f"ch{e['num']:02d}" if e.get('num') is not None else e['id'].split('-', 1)[1]
        e['read'] = {}
        for kind, _, _ in KINDS:
            src = os.path.join(full(frag_dir), f'{key}_{kind}.html')
            if not os.path.isfile(src) and kind == 'detail':
                src = os.path.join(full(frag_dir), f'{key}.html')
            if os.path.isfile(src):
                name = f'{key}-{kind}.html'
                e['read'][kind] = f'{out_dir}/{name}'
                pages.append((e, kind, src, name))
    order = [p for p in pages if p[1] == 'detail'] or pages
    for e, kind, src, name in pages:
        body, toc = prepare(open(src, encoding='utf-8').read(), kind)
        if kind == 'detail':
            e['topics'] = [{'t': t, 'h': f"{out_dir}/{name}#{i}", 'l': lv} for lv, i, t in toc]
        label = dict((k, l) for k, l, _ in KINDS)[kind]
        ctitle = f"Ch {e['num']} · {e['title']}" if e.get('num') is not None else e['title']
        # previous / next chapter, same kind when it exists
        idx = [p[0] for p in order].index(e) if e in [p[0] for p in order] else -1
        nav = []
        for j, arrow in ((idx - 1, '←'), (idx + 1, '→')):
            if 0 <= j < len(order) and idx >= 0:
                o = order[j][0]
                target = o['read'].get(kind) or o['read'].get('detail') or next(iter(o['read'].values()))
                ot = f"Ch {o['num']} · {o['title']}" if o.get('num') is not None else o['title']
                nav.append(f'<a class="pn-{"prev" if arrow == "←" else "next"}" href="{esc(os.path.basename(target))}"><small>{"Previous" if arrow == "←" else "Next"}</small><b>{arrow} {esc(ot)}</b></a>')
        # the chapter's labs first, then its reading pages: the same order as the chapter's row on the home page
        # ?sec=&ch= tell the lab's Study Hub bar (site/labnav.js) which class and chapter it was opened from
        lq = f'?sec={urllib_quote(sec["id"])}&amp;ch={urllib_quote(str(e["num"]) if e.get("num") is not None else e["title"])}'
        tabs = ''.join(f'<a class="rtab lab" href="{up}{esc(L["path"])}{lq}" title="{esc(L["title"])}"><i>🧪</i> {esc(L.get("pill") or "Foundation lab") if L.get("foundation") else "Lab"}</a>' for L in e.get('labs', []))
        tabs += ''.join(f'<a class="rtab{" on" if k == kind else ""}" href="{esc(os.path.basename(e["read"][k]))}"><i>{ic}</i> {l}</a>' for k, l, ic in KINDS if k in e['read'])
        pdf = e['files'].get(kind)
        pdf_link = f'<a class="rbtn" href="{up}site/view.html?f={esc(urllib_quote(pdf["path"]))}&amp;t={esc(urllib_quote(ctitle + " — " + label))}" title="Open the printable PDF">PDF</a>' if pdf else ''
        app_link = ''.join(f'<a class="rbtn app" href="{up}{esc(a["path"])}{esc(a["route"])}" title="{esc(a["what"] or "Practise this chapter")} — {esc(a["title"])}">{a.get("icon", "🌐")} {esc(a.get("label", "Practise"))}</a>' for a in e.get('apps', []))
        tocl = ''.join(f'<li class="l{lv}"><a href="#{i}">{esc(t)}</a></li>' for lv, i, t in toc)
        theme = re.search(r'<section class="chap (t\d)', body)
        page = f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{esc(ctitle)} — {label} · {esc(sec['title'])}</title>
<meta name="theme-color" content="#2747A6">
<link rel="icon" href="{up}site/icons/icon.svg" type="image/svg+xml">
<link rel="manifest" href="{up}site/manifest.webmanifest">
{FONTS}
<link rel="stylesheet" href="{up}{css}">
<link rel="stylesheet" href="{up}site/read.css">
</head>
<body class="{kind} reader" data-path="{out_dir}/{name}" data-title="{esc(ctitle + ' — ' + label)}" data-sec="{esc(sec['short'])}" data-kind="{label}">
<header class="rbar">
  <a class="rbtn" href="{hub}" title="Back to {esc(sec['title'])}" aria-label="Back to {esc(sec['title'])}">←</a>
  <div class="rttl"><small><a href="{hub}" title="All {esc(sec['title'])} chapters">{esc(sec['title'])}</a></small><b>{esc(ctitle)}</b></div>
  {f'<button class="rbtn" type="button" id="tocBtn" aria-expanded="false" aria-controls="toc">☰ Topics</button>' if toc else ''}
  {app_link}{pdf_link}
</header>
<div class="rtabs">{tabs}</div>
<div class="rlayout{'' if toc else ' notoc'}">
  {f'<nav class="rtoc" id="toc" aria-label="Topics"><div class="rtoc-h">Topics in this {label.lower()}</div><ol>{tocl}</ol></nav>' if toc else ''}
  <main class="rmain {theme.group(1) if theme else ''}">
{body}
    <nav class="pn">{''.join(nav)}</nav>
  </main>
</div>
<div class="rtoast" id="rtoast" hidden></div>
<script src="{up}site/reader.js"></script>
</body>
</html>
'''
        with open(os.path.join(full(out_dir), name), 'w', encoding='utf-8', newline='\n') as f:
            f.write(page)
    # contents page for the whole subject
    rows = []
    for e in entries:
        ctitle = f"Ch {e['num']} · {e['title']}" if e.get('num') is not None else e['title']
        links = ''.join(f'<a class="rtab" href="{esc(os.path.basename(e["read"][k]))}">{ic} {l}</a>' for k, l, ic in KINDS if k in e.get('read', {}))
        tops = ''.join(f'<li class="l{t["l"]}"><a href="{esc(os.path.basename(t["h"]))}">{esc(t["t"])}</a></li>' for t in e.get('topics', []))
        rows.append(f'<details class="cc"><summary><b>{esc(ctitle)}</b><span>{esc(e.get("unit", "").split(" · ")[-1] if e.get("num") is not None else "")}</span></summary><div class="ccl">{links}</div>{f"<ol class=ctops>{tops}</ol>" if tops else ""}</details>')
    contents = f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{esc(sec['title'])} — read online · Study Hub</title><meta name="theme-color" content="#2747A6">
<link rel="icon" href="{up}site/icons/icon.svg" type="image/svg+xml">{FONTS}
<link rel="stylesheet" href="{up}{css}"><link rel="stylesheet" href="{up}site/read.css"></head>
<body class="detail reader contents" data-path="{out_dir}/index.html" data-title="{esc(sec['title'])} — contents" data-sec="{esc(sec['short'])}" data-kind="Contents">
<header class="rbar"><a class="rbtn" href="{hub}" aria-label="Back to {esc(sec['title'])}">←</a><div class="rttl"><small>Read online</small><b>{esc(sec['title'])} — all chapters &amp; topics</b></div></header>
<main class="rmain cmain"><p class="lead">Tap a chapter to see its topics. Every topic opens at the right place. The printable PDFs are on each page's <b>PDF</b> button.</p>{''.join(rows)}</main>
<script src="{up}site/reader.js"></script></body></html>
'''
    with open(os.path.join(full(out_dir), 'index.html'), 'w', encoding='utf-8', newline='\n') as f:
        f.write(contents)
    sec['readIndex'] = f'{out_dir}/index.html'
    sec['readCss'] = css
    print(f"  {out_dir}: {len(pages)} reading pages + contents")


def urllib_quote(s):
    from urllib.parse import quote
    return quote(s, safe='')


def main():
    lib = json.load(open(LIB, encoding='utf-8'))
    BUILT.update(lib.get('built', {}))
    cat = {'title': lib['title'], 'tagline': lib.get('tagline', ''), 'built': time.strftime('%Y-%m-%d %H:%M'), 'sections': []}
    # featured apps shown at the top of the home page (under the search box)
    cat['featured'] = []
    for f in lib.get('featured', []):
        if built(f['path']) or os.path.isfile(full(f['path'])):
            cat['featured'].append({k: f.get(k, '') for k in ('title', 'note', 'path', 'icon', 'sec')})
        else:
            errors.append(f"missing featured app: {f['path']}")
    counts = {'pdf': 0, 'labs': 0}
    for s in lib['sections']:
        if s.get('hidden'):
            continue
        sec = {k: s.get(k, '') for k in ('id', 'title', 'short', 'code', 'accent', 'class', 'subject', 'planned', 'moreTitle')}
        sec['labs'] = [x for x in (fileinfo(L['path'], L['title'], note=L.get('note', ''), app=bool(L.get('app')), **({'icon': L['icon']} if L.get('icon') else {})) for L in s.get('labs', [])) if x]
        sec['guides'] = [x for x in (fileinfo(g['path'], g['title'], kind=g.get('kind', 'detail')) for g in s.get('guides', [])) if x]
        sec['chapters'], sec['units'] = [], []
        if s.get('chapters'):
            sec['chapters'], gen_more = build_chapters(s['chapters'], s['id'])
            for key, title in s['chapters'].get('alsoRead', {}).items():
                gen_more.append({'id': f"{s['id']}-{key}", 'title': title, 'unit': '', 'sub': '', 'files': {}, 'labs': []})
            write_reader(s['chapters'], sec, sec['chapters'] + gen_more)
        else:
            gen_more = []
        sec['extras'] = gen_more
        # every file an app needs, so "Save for offline" can keep it working without the internet
        sec['appFiles'] = sorted({os.path.relpath(os.path.join(dp, f), ROOT).replace(os.sep, '/') for a in (s.get('chapters') or {}).get('apps', []) if not built(a['path']) for d in a.get('offline', [])
                                  for dp, _, fs in os.walk(full(d)) for f in fs if f.endswith(('.html', '.js', '.css'))})
        sec['more'] = [x for x in (fileinfo(m['path'], m['title']) for m in s.get('more', [])) if x]
        cat['sections'].append(sec)
        seen = set()
        def walk(o):
            if isinstance(o, dict):
                if 'path' in o and o['path'] not in seen:
                    seen.add(o['path']); e = o['path'].rsplit('.', 1)[-1].lower(); k = 'pdf' if e == 'pdf' else 'labs' if e == 'html' else 'other'
                    counts[k] = counts.get(k, 0) + 1
                for v in o.values():
                    walk(v)
            elif isinstance(o, list):
                for v in o:
                    walk(v)
        walk(sec)
    if errors:
        print('\n'.join('ERROR ' + e for e in errors))
        sys.exit(1)
    cat['counts'] = counts
    cat['builtApps'] = sorted(BUILT)   # folders the publish workflow builds (tools/publish_site.py --app)
    with open(OUT, 'w', encoding='utf-8', newline='\n') as f:
        json.dump(cat, f, ensure_ascii=False, indent=1)
    write_labnav(cat)
    print(f"site/catalog.json written: {len(cat['sections'])} sections, {sum(len(s['chapters']) for s in cat['sections'])} chapters, "
          f"{counts.get('pdf', 0)} PDFs, {counts.get('labs', 0)} labs, {counts.get('other', 0)} other files")


def write_labnav(cat):
    """site/labnav.js = site/labnav.tpl.js + {labs: lab path -> [one entry per section that lists it: {sid, sec, hash, chapters it covers
    with their reading pages, labs, apps}] (a foundation lab is in Class 11 and Class 12; the lab shows the entry and chapter it was opened from),
    secs: section id -> {t, cls, hash, hub (combined lab), labs in study order with their chapter range, chapters -> Notes + labs}}.
    Every lab loads it to show the subject link, previous/next lab, a "Labs & chapters" side panel and its chapters' reading pages."""
    labs, secs = {}, {}
    for sec in cat['sections']:
        sid = sec['id']
        info = lambda: {'sid': sid, 'sec': sec['title'], 'hash': f"#c{sec['class']}-{sec['subject']}", 'ch': []}
        mine = lambda p: next((x for x in labs.setdefault(p, []) if x['sid'] == sid), None) or (labs[p].append(info()) or labs[p][-1])
        ok = lambda p: p.endswith('.html') and os.path.isfile(full(p)) and not p.startswith('Accounting-Universe/')
        hub = None
        for L in sec['labs']:
            if ok(L['path']):
                mine(L['path']); hub = hub or L['path']
        order, chs = [], []
        for e in sec['chapters'] + sec.get('extras', []):
            for L in e.get('labs', []):
                # a lab listed in two sections (a foundation lab for Classes 11 and 12) gets one entry per section
                mine(L['path'])['ch'].append({
                    'n': e.get('num'), 't': e['title'], 'read': e.get('read', {}),
                    'labs': [{'p': x['path'], 't': x['title'], 'f': bool(x.get('foundation')), **({'pl': x['pill']} if x.get('pill') else {})} for x in e.get('labs', [])],
                    'apps': [{'p': a['path'], 'r': a['route'], 'l': a.get('label', 'Practise'), 'i': a.get('icon', '🌐'), 't': a['title'], 'w': a.get('what', '')} for a in e.get('apps', [])]})
                if ok(L['path']) and L['path'] not in order: order.append(L['path'])
            chs.append({'n': e.get('num'), 't': e['title'], 'r': e.get('read', {}).get('detail'),
                        'l': [order.index(x['path']) for x in e.get('labs', []) if x['path'] in order]})
        rng = []
        for i, pth in enumerate(order):
            ns = [c['n'] for c in chs if i in c['l'] and c['n'] is not None]
            runs = []  # chapter numbers as runs: [7, 8, 12] -> "Ch 7–8, 12"
            for n in sorted(set(ns)):
                if runs and n == runs[-1][1] + 1: runs[-1][1] = n
                else: runs.append([n, n])
            rng.append(('Ch ' + ', '.join(f'{x}' if x == y else f'{x}–{y}' for x, y in runs)) if runs else '')
        if hub or order:
            secs[sid] = {'t': sec['title'], 'cls': sec['class'], 'hash': f"#c{sec['class']}-{sec['subject']}", 'hub': hub,
                         'labs': [{'p': pth, 't': next(x['t'] for v in labs.values() for e in v for c in e['ch'] for x in c['labs'] if x['p'] == pth),
                                   'c': rng[i], 'f': any(x['f'] for v in labs.values() for e in v for c in e['ch'] for x in c['labs'] if x['p'] == pth)}
                                  for i, pth in enumerate(order)],
                         'ch': chs}
    tpl = open(full('site/labnav.tpl.js'), encoding='utf-8').read()
    assert '/*DATA*/null' in tpl
    data = json.dumps({'labs': labs, 'secs': secs}, ensure_ascii=False, separators=(',', ':')).replace('</', r'<\/')
    with open(full('site/labnav.js'), 'w', encoding='utf-8', newline='\n') as f:
        f.write('/* GENERATED by tools/build_site.py from site/labnav.tpl.js — do not edit. */\n' + tpl.replace('/*DATA*/null', data))


if __name__ == '__main__':
    main()
