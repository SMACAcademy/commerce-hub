"""Publish the Commerce Study Hub as a public static website (GitHub Pages): no sign-in, no server, no database.

    py -3.10 tools/publish_site.py --out ../commerce-hub-site      build the website into a folder outside the repo and check it

GitHub Actions runs the same command on every push to main (.github/workflows/pages.yml) and deploys the folder to Pages.

What goes out: exactly what the home page links to (site/catalog.json), plus every file those pages need (found by
following href/src/url() links and file names in scripts), plus the Hub's own files. Nothing else — no sources, tests,
tools, notes for Claude, or files on the PRIVATE list. Only COMMITTED files are published (read with `git archive HEAD`),
so a half-finished edit never goes public.

Checks before writing (the build stops on any problem):
  * no PRIVATE path and no private text in what goes out;
  * every local link in every published page points at a published file — exact upper/lower case, as on GitHub's servers.
The output folder is emptied first (a .git inside it is kept)."""
import argparse, fnmatch, hashlib, io, json, os, posixpath, re, subprocess, sys, tarfile, urllib.parse

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# never published (prefixes / exact paths / patterns), whatever links to them
PRIVATE = ['CLAUDE.md', 'README.md', '_inputs/', '_private/', '.github/', 'tools/', '*/reference/*', '*/Ref/*', '*/class-notes/*',
           'site/login.html', 'site/users.local.json', 'site/library.json', 'site/README.md', '*/tests/*', '*/docs/*', '.gitignore', '*/.gitignore']
# text that must not appear in any published file: plain fragments, and personal words kept only as SHA-256 hashes
# (so this public script does not itself publish them). Every word of every text file is hashed and compared.
PRIVATE_WORDS = ['gmail.com', 'users.local', 'AppliedMathematics_XI_2026', 'class-notes', '_inputs/']
PRIVATE_HASHES = {'d616c3ca4ef5e484', '47aaf9275113b66b', '229db48214d0181b', 'fcfeb045fee46e74', '746d0bc63abc9991'}
WORD = re.compile(r'[a-z0-9]+')
sha = lambda w: hashlib.sha256(w.encode()).hexdigest()[:16]
# the Hub itself: always published (home page, reading pages, PDF viewer, icons, licence)
SHELL = ['index.html', 'sw.js', 'site/*.css', 'site/*.js', 'site/*.html', 'site/catalog.json', 'site/manifest.webmanifest',
         'site/icons/*', 'site/vendor/*', 'site/read/*']
TEXT = ('.html', '.css', '.js', '.json', '.webmanifest', '.svg', '.md', '.txt', '.xml')
LINK = re.compile(r'''(?<![\w.-])(?:href|src)\s*=\s*["']([^"'<>]+)["']''')   # not a JS property (e.src = …)
CSSURL = re.compile(r'''url\(\s*["']?([^"')]+)["']?\s*\)''')
JSFILE = re.compile(r'''["'`]([^"'`\s<>{}$]+\.(?:html|pdf|js|css|png|svg|webp|json|xlsx))["'`#?]''')


def found(p, keys):
    """a link target exists: the file itself, a clean URL of a page (x → x.html), or a folder's index page"""
    return p in keys or p + '.html' in keys or (p.endswith('/') and p + 'index.html' in keys) or p + '/index.html' in keys


def app_files(apps):
    """PREFIX=DIR pairs → {published path: bytes} for apps built outside git (e.g. accountancy=Accountancy-Master/out)"""
    out = {}
    for spec in apps:
        prefix, d = spec.split('=', 1)
        d = os.path.join(ROOT, d) if not os.path.isabs(d) else d
        if not os.path.isfile(os.path.join(d, 'index.html')): sys.exit(f'--app {spec}: no built app in {d} (run its build first)')
        for dp, _, fs in os.walk(d):
            for f in fs:
                fp = os.path.join(dp, f)
                out[prefix.strip('/') + '/' + os.path.relpath(fp, d).replace(os.sep, '/')] = open(fp, 'rb').read()
    return out


def private(p):
    return any(p == x or (x.endswith('/') and p.startswith(x)) or fnmatch.fnmatch(p, x) for x in PRIVATE)


def committed():
    """path -> bytes of every file in HEAD"""
    raw = subprocess.run(['git', '-C', ROOT, 'archive', '--format=tar', 'HEAD'], capture_output=True, check=True).stdout
    out = {}
    with tarfile.open(fileobj=io.BytesIO(raw)) as t:
        for m in t.getmembers():
            if m.isfile(): out[m.name] = t.extractfile(m).read()
    return out


def local(l):
    l = l.split('#')[0].split('?')[0]
    return None if not l or re.match(r'^(?:[a-z]+:|//)', l, re.I) or '${' in l else urllib.parse.unquote(l)


def refs(path, data):
    """local files a page / stylesheet / script points at (resolved against the file, and for scripts also the site root)"""
    s = data.decode('utf-8', 'replace'); found = []
    for pat in [LINK, CSSURL] + ([JSFILE] if path.endswith(('.js', '.html')) else []):
        for m in pat.finditer(s):
            l = local(m.group(1))
            if not l: continue
            found.append(posixpath.normpath(posixpath.join(posixpath.dirname(path), l)))
            if pat is JSFILE: found.append(posixpath.normpath(l))   # scripts often build links from the site root
    return [f for f in found if not f.startswith('..')]


def catalog_paths(o):
    if isinstance(o, dict):
        for k, v in o.items():
            if k == 'path' and isinstance(v, str): yield v
            elif k == 'appFiles' and isinstance(v, list): yield from (x for x in v if isinstance(x, str))
            elif k in ('readCss', 'readIndex') and isinstance(v, str): yield v
            else: yield from catalog_paths(v)
    elif isinstance(o, list):
        for x in o: yield from catalog_paths(x)


def prune(o, keep, dropped):
    """remove catalog entries whose file is not published"""
    if isinstance(o, dict):
        for k in list(o):
            v = o[k]
            if isinstance(v, dict) and isinstance(v.get('path'), str) and not found(v['path'], keep): dropped.append(v['path']); del o[k]; continue
            if k == 'appFiles' and isinstance(v, list): o[k] = [x for x in v if x in keep]; continue
            prune(v, keep, dropped)
    elif isinstance(o, list):
        for x in list(o):
            if isinstance(x, dict) and isinstance(x.get('path'), str) and not found(x['path'], keep): dropped.append(x['path']); o.remove(x)
            else: prune(x, keep, dropped)


def build(url, repo, apps=()):
    files = committed()
    built = app_files(apps); files.update(built)   # apps built by the workflow: published whole, checked by their own build
    cat = json.loads(files['site/catalog.json'].decode('utf-8'))
    base = urllib.parse.urlparse(url).path or '/'

    # 1. what the home page links to + the Hub shell, then everything they need
    want = [p for p in files if any(fnmatch.fnmatch(p, g) for g in SHELL)] + list(catalog_paths(cat)) + list(built)
    keep, queue, blocked = set(), list(want), []
    while queue:
        p = queue.pop()
        if p in keep or p not in files: continue
        if private(p): blocked.append(p); continue
        keep.add(p)
        if p.endswith(('.html', '.css', '.js')) and p not in built: queue += [r for r in refs(p, files[p]) if r in files and r not in keep]
    missing = sorted({p for p in catalog_paths(cat) if not found(p, files)})
    if missing: sys.exit('catalog points at files that are not committed: ' + ', '.join(missing))

    # 2. the catalog without anything private; the public About line
    dropped = []; prune(cat, keep, dropped)
    cat['public'] = {'url': url, 'about': (
        'Free study material for <b>commerce students</b> — CBSE Class XI Accountancy, Business Studies and Applied Mathematics, the Accounting Universe, '
        'and Accountancy Learning App for practice and tests in Class XI and XII. No sign-in: your progress stays on this device. '
        'Not an official CBSE or NCERT publication; always check the latest syllabus. '
        'Shared under <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" rel="license">CC BY-NC-SA 4.0</a> — free to use and share for learning, not for sale (app code: MIT). '
        f'<a href="{repo}">Source on GitHub</a>.')}
    out = {p: files[p] for p in keep}
    out['site/catalog.json'] = json.dumps(cat, ensure_ascii=False, indent=1).encode('utf-8')

    # 3. index.html: public marker (no sign-in call, no Sign out), link previews (WhatsApp, search engines)
    desc = 'Free study guides, cheat sheets, interactive labs and exam practice for commerce students: CBSE Class XI Accountancy, Business Studies and Applied Mathematics, Class XII Accountancy practice, and the Accounting Universe simulator.'
    h = out['index.html'].decode('utf-8')
    h = re.sub(r'<meta name="description"[^>]*>', f'<meta name="description" content="{desc}">', h)
    h = h.replace('<a class="icon-btn" id="logout" href="logout" hidden>Sign out</a>', '')
    h = h.replace('<meta name="theme-color"', '<meta name="hub-public" content="1">\n'
                  f'<link rel="canonical" href="{url}">\n<meta property="og:type" content="website">\n<meta property="og:title" content="Commerce Study Hub — CBSE Class 11 and 12">\n'
                  f'<meta property="og:description" content="{desc}">\n<meta property="og:url" content="{url}">\n<meta property="og:image" content="{url}site/icons/og.png">\n'
                  '<meta name="twitter:card" content="summary_large_image">\n<meta name="theme-color"', 1)
    out['index.html'] = h.encode('utf-8')
    for need in ('site/icons/og.png',):
        if need not in out: sys.exit(f'{need} is not committed')

    # 4. files only the website needs
    out['.nojekyll'] = b''
    out['404.html'] = f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Page not found · Commerce Study Hub</title><link rel="icon" href="{base}site/icons/icon.svg" type="image/svg+xml">
<style>body{{font:16px/1.5 system-ui,sans-serif;margin:0;min-height:100vh;display:grid;place-items:center;background:#F2F4F3;color:#16202B}}
main{{max-width:420px;padding:24px;text-align:center}}a{{display:inline-block;margin-top:12px;padding:9px 16px;border-radius:9px;background:#2747A6;color:#fff;text-decoration:none;font-weight:600}}
@media (prefers-color-scheme:dark){{body{{background:#0E1418;color:#E5EBEE}}}}</style></head>
<body><main><h1>Page not found</h1><p>This page has moved or never existed. Everything is on the Commerce Study Hub home page.</p><a href="{base}">Open the Study Hub</a></main></body></html>
'''.encode('utf-8')
    out['robots.txt'] = f'User-agent: *\nAllow: /\nSitemap: {url}sitemap.xml\n'.encode('utf-8')
    pages = sorted(p for p in out if p.endswith('.html') and p != '404.html' and not p.startswith('site/view') and not p.endswith('/404.html') and '/_not-found' not in p)
    out['sitemap.xml'] = ('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
                          + ''.join(f'<url><loc>{url}{urllib.parse.quote("" if p == "index.html" else p)}</loc></url>\n' for p in pages) + '</urlset>\n').encode('utf-8')

    # 5. checks
    problems = []
    for p, d in out.items():
        if private(p): problems.append(f'private file in the output: {p}')
        if p.endswith(TEXT):
            t = d.decode('utf-8', 'replace').lower()
            problems += [f'private text "{w}" in {p}' for w in PRIVATE_WORDS if w.lower() in t]
            problems += [f'a private word (hash {x}) in {p}' for x in {sha(w) for w in set(WORD.findall(t))} & PRIVATE_HASHES]
        if p.endswith(('.html', '.css')) and p != '404.html' and p not in built:
            t = d.decode('utf-8', 'replace')
            for m in list(LINK.finditer(t)) + (list(CSSURL.finditer(t)) if p.endswith('.css') else []):
                l = local(m.group(1))
                if not l: continue
                q = posixpath.normpath(posixpath.join(posixpath.dirname(p), l))
                if q in ('.', '') or q.startswith('..'): continue
                if not found(q, out) and not any(x.startswith(q + '/') for x in out): problems.append(f'broken link in {p}: {l}')
    problems += [f'catalog link to an unpublished file: {p}' for p in catalog_paths(cat) if not found(p, out)]
    return out, sorted(set(problems)), sorted(set(dropped)), sorted(set(blocked))


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--out', required=True, help='folder to write the website into (outside this repository); emptied first')
    ap.add_argument('--url', default='https://smacacademy.github.io/commerce-hub/', help='address of the published site')
    ap.add_argument('--repo', default='https://github.com/SMACAcademy/commerce-hub', help='repository page, for the About line')
    ap.add_argument('--app', action='append', default=[], metavar='PREFIX=DIR',
                    help='also publish an app built outside git, e.g. accountancy=Accountancy-Master/out (see .github/workflows/pages.yml)')
    a = ap.parse_args()
    url = a.url if a.url.endswith('/') else a.url + '/'
    od = os.path.abspath(a.out)
    if os.path.commonpath([od, ROOT]) == ROOT: sys.exit('--out must be outside the repository')

    dirty = subprocess.run(['git', '-C', ROOT, 'status', '--porcelain', '--untracked-files=no'], capture_output=True, text=True).stdout.strip()
    if dirty: print('note: uncommitted changes are NOT published (only HEAD is):\n  ' + dirty.replace('\n', '\n  '))
    head = subprocess.run(['git', '-C', ROOT, 'rev-parse', '--short', 'HEAD'], capture_output=True, text=True).stdout.strip()
    out, problems, dropped, blocked = build(url, a.repo, a.app)
    if problems:
        print('\n'.join(problems[:60])); sys.exit(f'{len(problems)} problem(s) — nothing written')

    os.makedirs(od, exist_ok=True)
    for dp, dn, fn in os.walk(od, topdown=False):
        if os.path.relpath(dp, od).split(os.sep)[0] == '.git': continue
        for f in fn: os.remove(os.path.join(dp, f))
        for d in dn:
            q = os.path.join(dp, d)
            if os.path.relpath(q, od).split(os.sep)[0] != '.git' and not os.listdir(q): os.rmdir(q)
    for p, d in out.items():
        f = os.path.join(od, *p.split('/')); os.makedirs(os.path.dirname(f), exist_ok=True)
        with open(f, 'wb') as fh: fh.write(d)
    print(f'published {len(out)} files, {sum(len(d) for d in out.values()) / 1e6:.1f} MB, from {head} -> {od}')
    if dropped: print('left off the home page (private): ' + ', '.join(dropped))
    if blocked: print('linked from a page but private, so not published: ' + ', '.join(blocked))


if __name__ == '__main__':
    main()
