"""Import the Accountancy labs' "Which …?" drills into the flashcards' quick-fire mode (deck/which.js).

    py -3.10 CBSE-11/Accountancy/Flashcards/src/import_which.py     # rerun whenever a lab's drill changes

The Accountancy labs (Labs/chapter-labs/*.html) hold many short drills built with mkDrill(box, items, opts): each item is
[question, right option, why] or [question, right option, why, its own options]. They were written and checked when the labs
were built. This script opens each built lab in headless Chromium, reads the drill arrays the lab defines (SETS below), turns
their small HTML into plain text (the player shows quick-fire text as text), and writes them tagged with a chapter and a set
title. The lab's random "Debit or Credit?" drill is rebuilt here deterministically from the lab's own account dictionary ACC and
rule functions, one question per account. An item's own options are shuffled once (seeded by its id), as the lab
shuffles them on screen. Item ids are a hash of set + question, so progress survives reordering."""
import hashlib, html, json, os, random, re, sys
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
LABS = os.path.join(HERE, '..', '..', 'Labs', 'chapter-labs')
OUT = os.path.join(HERE, '..', 'deck', 'which.js')

# (lab file, items variable, options variable or None (each item carries its own), chapter, set title)
SETS = [
    ('Foundations_Lab.html', 'USER_ITEMS', 'USER_OPTS', 1, 'Which user wants this information?'),
    ('Foundations_Lab.html', 'QC_ITEMS', 'QC_OPTS', 1, 'Which qualitative characteristic?'),
    ('Foundations_Lab.html', 'BR_ITEMS', 'BR_OPTS', 1, 'Which branch of accounting?'),
    ('Foundations_Lab.html', 'TERM_ITEMS', None, 2, 'Definition → which term?'),
    ('Foundations_Lab.html', 'CL_ITEMS', 'CL_OPTS', 2, 'Classify the item'),
    ('Foundations_Lab.html', 'CN_ITEMS', 'CONCEPTS', 3, 'Which accounting concept?'),
    ('Foundations_Lab.html', 'WT_ITEMS', 'WT_OPTS', 3, 'Which tax?'),
    ('Foundations_Lab.html', 'FA_ITEMS', 'FA_OPTS', 3, 'Feature or advantage of GST?'),
    ('Foundations_Lab.html', 'YB_ITEMS', 'YB_OPTS', 4, 'Which year, which basis?'),
    ('Accounting_Equation_DrCr_Lab.html', 'EFFITEMS', 'EFFOPTS', 5, 'Which effect on the equation?'),
    ('Accounting_Equation_DrCr_Lab.html', 'DRCR', None, 6, 'Debit or credit?'),
    ('Journal_GST_Lab.html', 'VITEMS', 'VOPTS', 7, 'Which voucher?'),
    ('Journal_GST_Lab.html', 'SITEMS', 'SOPTS', 7, 'Which source document?'),
    ('Journal_GST_Lab.html', 'WITEMS', None, 8, 'Which entry? (classic traps)'),
    ('Ledger_Trial_Balance_Lab.html', 'WITEMS', 'WOPTS', 14, 'Which side of the trial balance?'),
    ('Ledger_Trial_Balance_Lab.html', 'EITEMS', 'EOPTS', 14, 'Does the trial balance disclose the error?'),
    ('Cash_Book_Subsidiary_Books_Lab.html', 'CITEMS', 'COPTS', 10, 'Contra entry or not?'),
    ('Cash_Book_Subsidiary_Books_Lab.html', 'BITEMS', 'BOPTS', 11, 'Which book records it?'),
    ('Bank_Reconciliation_Lab.html', 'EITEMS', 'EOPTS', 13, 'Plus or minus in the BRS?'),
    ('Depreciation_Provisions_Reserves_Lab.html', 'CAUSE_ITEMS', 'CAUSE_OPTS', 15, 'Which cause of depreciation?'),
    ('Depreciation_Provisions_Reserves_Lab.html', 'METH_ITEMS', 'METH_OPTS', 15, 'SLM or WDV?'),
    ('Depreciation_Provisions_Reserves_Lab.html', 'CAP_ITEMS', 'CAP_OPTS', 15, 'Part of the cost of the asset?'),
    ('Depreciation_Provisions_Reserves_Lab.html', 'PR_ITEMS', 'PR_OPTS', 16, 'Provision, reserve or something else?'),
    ('Rectification_Lab.html', 'TITEMS', 'TOPTS', 17, 'Which type of error?'),
    ('Rectification_Lab.html', 'SITEMS', 'SOPTS', 17, 'Does it upset the trial balance?'),
    ('Final_Accounts_Lab.html', 'CR_ITEMS', 'CR_OPTS', 18, 'Capital or revenue?'),
    ('Final_Accounts_Lab.html', 'WH_ITEMS', 'WH_OPTS', 18, 'Where does the trial-balance item go?'),
    ('Final_Accounts_Lab.html', 'EF_ITEMS', 'EF_OPTS', 19, 'The two effects of an adjustment'),
    ('Incomplete_Records_Lab.html', 'SP_ITEMS', 'SP_OPTS', 20, 'Where does the special item go?'),
    ('Incomplete_Records_Lab.html', 'DS_ITEMS', 'DS_OPTS', 20, 'Double entry or single entry?'),
    ('Incomplete_Records_Lab.html', 'SB_ITEMS', 'SB_OPTS', 20, 'Statement of affairs or balance sheet?'),
]

# the lab builds "Debit or Credit?" at random each time; here: every account once, alternating increase / decrease
DRCR_JS = '''ACC.filter(a => !['Purchases Return', 'Sales Return'].includes(a.n)).map((a, k) => { const inc = k % 2 === 0;
  return ['<b>' + a.n + '</b> ' + (inc ? 'increases' : 'decreases'), drcrModern(a.m, inc) === 'Dr' ? 0 : 1,
          'Modern: ' + modernWhy(a, inc) + '. Traditional: ' + tradWhy(a, inc) + '.', ['Debit', 'Credit']]; })'''


def text(s):
    """lab HTML → plain text (the player escapes quick-fire text)"""
    s = re.sub(r'<br\s*/?>', ' ', str(s))
    s = re.sub(r'<[^>]+>', '', s)
    return re.sub(r'\s+', ' ', html.unescape(s)).strip()


def main():
    items, ids, problems, skipped = [], set(), [], 0
    with sync_playwright() as p:
        br = p.chromium.launch(); ctx = br.new_context()
        ctx.route(re.compile(r'^https?://'), lambda r: r.abort())
        pg = ctx.new_page(); loaded = None
        for lab, itv, optv, ch, title in SETS:
            if lab != loaded:
                pg.goto('file:///' + os.path.abspath(os.path.join(LABS, lab)).replace(os.sep, '/')); pg.wait_for_timeout(300); loaded = lab
            data = pg.evaluate('''([itv, optv, drcr]) => { try {
                const v = itv === 'DRCR' ? eval(drcr) : eval(itv);
                return {opts: optv ? eval(optv) : null, items: v.map(it => [typeof it[0] === 'function' ? null : it[0], it[1], it[2], it[3] || null])};
              } catch (e) { return {err: String(e)}; } }''', [itv, optv, DRCR_JS])
            if 'err' in data:
                problems.append(f'{lab} {itv}: {data["err"]}'); continue
            for q, a, why, own in data['items']:
                opts = own or data['opts']
                if q is None:
                    skipped += 1; continue
                if not (opts and isinstance(a, int) and 0 <= a < len(opts) and q and why):
                    problems.append(f'{lab} {title}: bad item {q!r}'); continue
                q, why, opts = text(q), text(why), [text(o) for o in opts]
                iid = 'w-' + hashlib.sha1((title + '|' + q).encode('utf-8')).hexdigest()[:10]
                if iid in ids:
                    continue   # the same question twice in one set (a lab may repeat a classic item): keep one
                ids.add(iid)
                if own:   # the lab shuffles an item's own options on screen; the player keeps the given order, so shuffle here (fixed per item)
                    order = list(range(len(opts))); random.Random(iid).shuffle(order)
                    opts, a = [opts[k] for k in order], order.index(a)
                items.append({'id': iid, 'ch': ch, 'set': title, 'q': q, 'opts': opts, 'a': a, 'why': why})
        br.close()
    if problems:
        print('\n'.join(problems)); sys.exit(1)
    items.sort(key=lambda x: x['ch'])
    js = ('/* GENERATED by src/import_which.py from the Accountancy labs\' "Which …?" drills — rerun it after a lab changes. */\n'
          'FC.which(' + json.dumps(items, ensure_ascii=False, indent=0) + ');\n')
    open(OUT, 'w', encoding='utf-8', newline='\n').write(js)
    per = {}
    for x in items:
        per[x['ch']] = per.get(x['ch'], 0) + 1
    print(f'which.js: {len(items)} items · ' + ', '.join(f'Ch {k}: {v}' for k, v in sorted(per.items()))
          + (f' · {skipped} generated (function) questions skipped' if skipped else ''))


if __name__ == '__main__':
    main()
