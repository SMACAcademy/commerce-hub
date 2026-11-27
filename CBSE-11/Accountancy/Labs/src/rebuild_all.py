#!/usr/bin/env python3
"""Rebuild every Accountancy lab + the combined lab, then (optionally) run all tests.
Usage:  python3 rebuild_all.py            # build only
        python3 rebuild_all.py --test     # build + run every test (needs playwright + chromium)
        python3 rebuild_all.py acc0506    # rebuild one lab (and the combined file)
"""
import json, os, subprocess, sys
os.environ.setdefault('PYTHONUTF8', '1')  # labs are UTF-8; stop Windows reading/writing them as cp1252
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '..', 'chapter-labs')
os.makedirs(OUT, exist_ok=True)
labs = json.load(open(os.path.join(HERE, 'labs.json'), encoding='utf-8'))
only = [a for a in sys.argv[1:] if not a.startswith('--')]
for L in labs:
    if only and L['id'] not in only: continue
    subprocess.run([sys.executable, os.path.join(HERE, 'build.py'), os.path.join(HERE, L['js']), L['title'], L['sub'], L['tabs'], os.path.join(OUT, L['out'])], check=True)
subprocess.run([sys.executable, os.path.join(HERE, 'build_all.py')], check=True)
if '--test' in sys.argv:
    T = os.path.join(HERE, 'tests'); os.chdir(T)
    for L in labs: os.makedirs('shots' + L['id'][3:], exist_ok=True)
    os.makedirs('shotsAll', exist_ok=True)
    for t in [L['test'] for L in labs if L.get('test') and (not only or L['id'] in only)] + ['testAll.py']:
        print('=====', t); r = subprocess.run([sys.executable, t], capture_output=True, text=True, encoding='utf-8')
        print('\n'.join(l for l in (r.stdout + r.stderr).splitlines() if any(k in l.lower() for k in ('mismatch', 'fail', 'accepted', 'errors', 'overflow', 'traceback', 'error'))))
