"""Milestone 6 — Rectification of errors, recomputed independently in plain Python (no engine code).
Run: py -3.10 Accounting-Universe/tests/expected_m6.py
tests/dump_rect.js writes the 2 classic sets and 30 generated ones (correct journal entries, the errors, the engine's answers).
For each set this script works out, from the Class 11 rules alone: the erroneous ledger, the trial balance difference that goes
to Suspense, each rectifying entry by the 3-step method (should − done; one-sided → note before the TB, Suspense after it), its
kind (NCERT: omission / commission / principle / compensating) and effect on profit; then checks that all the rectifications
restore every balance and close the Suspense A/c, and that profit as per books + effects = the correct profit."""
import json, os, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
data = json.loads(subprocess.run(['node', os.path.join(HERE, 'dump_rect.js')], capture_output=True, text=True, encoding='utf-8', check=True).stdout)
PL = {'purchases', 'purchasesReturn', 'sales', 'salesReturn', 'wages', 'carriageInwards', 'rent', 'salary', 'electricity', 'carriageOutwards', 'advertisement',
      'stationery', 'insurance', 'telephone', 'repairs', 'interestOnLoan', 'discountAllowed', 'generalExpenses', 'commission', 'interestReceived', 'rentReceived', 'discountReceived'}
KIND = {'omitAll': ('omission', 'two'), 'omitPost': ('omission', 'one'), 'wrongSide': ('commission', 'one'), 'wrongAmt': ('commission', 'one'), 'journalAmt': ('commission', 'two'),
        'wrongAcc': ('commission', 'two'), 'reverse': ('commission', 'two'), 'principle': ('principle', 'two'), 'compensating': ('compensating', 'two')}
sgn = lambda side, amt: amt if side == 'dr' else -amt

def add(m, a, v):
    if v: m[a] = m.get(a, 0) + v

problems, checked = [], 0
for c in data:
    entries = {e['n']: e['lines'] for e in c['journal']}
    base = {}
    for lines in entries.values():
        for a, s, v in lines: add(base, a, sgn(s, v))
    wrong, total_profit = dict(base), 0
    for i, e in enumerate(c['errs']):
        parts = e['parts'] if e['type'] == 'compensating' else [e]
        should, done = {}, {}
        for n in sorted({p['txn'] for p in parts}):
            for a, s, v in entries[n]: add(should, a, sgn(s, v))
        for p in parts:
            d = [list(l) for l in entries[p['txn']]]
            t = p['type']
            if t == 'omitAll': d = []
            elif t == 'reverse': d = [[a, 'cr' if s == 'dr' else 'dr', v] for a, s, v in d]
            elif t == 'journalAmt': d = [[a, s, p['amt']] for a, s, v in d]
            elif t == 'omitPost': d = [l for l in d if l[0] != p['acc']]
            elif t == 'wrongSide': d = [[a, ('cr' if s == 'dr' else 'dr') if a == p['acc'] else s, v] for a, s, v in d]
            elif t == 'wrongAmt': d = [[a, s, p['amt'] if a == p['acc'] else v] for a, s, v in d]
            elif t in ('principle', 'wrongAcc'): d = [[p['to'] if a == p['acc'] else a, s, v] for a, s, v in d]
            for a, s, v in d: add(done, a, sgn(s, v))
        fix = {}
        for a in set(should) | set(done): add(fix, a, should.get(a, 0) - done.get(a, 0))
        for a, v in fix.items(): add(wrong, a, -v)            # the erroneous books are the correct ones minus the fix
        net = sum(fix.values())
        mine = sorted([[a, 'dr' if v > 0 else 'cr', abs(v)] for a, v in fix.items() if v])
        if net and c['stage'] == 2: mine = sorted(mine + [['suspense', 'cr' if net > 0 else 'dr', abs(net)]])
        profit = sum(-v for a, v in fix.items() if a in PL)
        total_profit += profit
        eng = c['engine']['sols'][i]
        kind, sided = KIND[e['type']]
        got = (sorted(eng['lines']), eng['profit'], eng['kind'], eng['sided'], eng['note'])
        want = (mine, profit, kind, 'one' if net else 'two', bool(net) and c['stage'] == 1)
        if got != want: problems.append(f"{c['id']} ({i + 1}) {e['type']}: engine {got} python {want}")
        if (sided == 'one') != bool(net): problems.append(f"{c['id']} ({i + 1}): {e['type']} should be {sided}-sided")
        checked += 1
    dr = sum(v for v in wrong.values() if v > 0); cr = -sum(v for v in wrong.values() if v < 0)
    if (dr, cr) != (c['engine']['wrongDr'], c['engine']['wrongCr']): problems.append(f"{c['id']}: erroneous TB python {dr}/{cr} engine {c['engine']['wrongDr']}/{c['engine']['wrongCr']}")
    # rectify: wrong + all entries (+ Suspense opened with the difference, after the TB) = correct; Suspense closes
    fixed = dict(wrong)
    if c['stage'] == 2 and dr != cr: fixed['suspense'] = -(dr - cr)
    for s in c['engine']['sols']:
        for a, side, v in s['lines']: add(fixed, a, sgn(side, v))
    fixed = {a: v for a, v in fixed.items() if v}
    if fixed != {a: v for a, v in base.items() if v}: problems.append(f"{c['id']}: rectification does not restore the books")
    if c['stage'] == 2 and dr == cr: problems.append(f"{c['id']}: after the TB there should be a difference")
    if c['np'] is not None and c['np'] - total_profit != c['engine']['npBooks']: problems.append(f"{c['id']}: profit before rectification")
    if not c['engine']['proved']: problems.append(f"{c['id']}: engine says not proved")

# the two classic sets, by hand (₹): ABC Traders before the TB; Thendral Sweets after it
A = next(c for c in data if c['id'] == 'r1'); B = next(c for c in data if c['id'] == 'r2')
assert (A['engine']['wrongDr'], A['engine']['wrongCr'], A['engine']['npBooks'], A['np']) == (13900000, 13800000, -300000, 300000)
assert (B['engine']['wrongDr'], B['engine']['wrongCr'], B['engine']['npBooks'], B['np']) == (35360000, 39500000, -1300000, 1500000)
# Thendral Sweets: Suspense opens with a debit of 41,400 and is closed by 5,400 + 30,000 + 6,000 on its credit side
assert 39500000 - 35360000 == 540000 + 3000000 + 600000

print(f'{len(data)} rectification sets, {checked} errors recomputed independently')
print('RESULT:', 'all match' if not problems else f'{len(problems)} problem(s): {problems[:4]}')
sys.exit(1 if problems else 0)
