"""Class XII Ch 2 lab (xii02): expected answers computed here in Python (exact fractions), independently of the lab's JavaScript."""
import os as _os, random
from fractions import Fraction as Fr
_LABS = _os.path.abspath(_os.path.join(_os.path.dirname(__file__), '..', '..'))
from playwright.sync_api import sync_playwright
SH = 'xii02'; _os.makedirs(SH, exist_ok=True)

# ---------- exact matrix algebra ----------
def F(A): return [[Fr(x) for x in r] for r in A]
def T(A): return [list(c) for c in zip(*A)]
def add(*terms):
    k0, A0 = terms[0]; R = [[k0 * x for x in r] for r in F(A0)]
    for k, A in terms[1:]: R = [[R[i][j] + k * Fr(A[i][j]) for j in range(len(R[0]))] for i in range(len(R))]
    return R
def mul(A, B): return [[sum(Fr(A[i][k]) * Fr(B[k][j]) for k in range(len(B))) for j in range(len(B[0]))] for i in range(len(A))]
def minor(A, i, j): return [[x for c, x in enumerate(r) if c != j] for k, r in enumerate(A) if k != i]
def det(A):
    A = F(A)
    if len(A) == 1: return A[0][0]
    return sum((-1) ** j * A[0][j] * det(minor(A, 0, j)) for j in range(len(A)))
def cof(A): return [[(-1) ** (i + j) * det(minor(A, i, j)) for j in range(len(A))] for i in range(len(A))]
def adj(A): return T(cof(A))
def inv(A): d = det(A); return 'dne' if d == 0 else [[x / d for x in r] for r in adj(A)]
def rank(A):
    W = F(A); rk = 0; R, C = len(W), len(W[0])
    for c in range(C):
        p = next((r for r in range(rk, R) if W[r][c] != 0), None)
        if p is None: continue
        W[rk], W[p] = W[p], W[rk]
        for r in range(R):
            if r != rk and W[r][c] != 0: f = W[r][c] / W[rk][c]; W[r] = [x - f * y for x, y in zip(W[r], W[rk])]
        rk += 1
        if rk == R: break
    return rk
def solve(A, b):
    D = det(A)
    if D != 0: return [det([[b[i] if c == j else A[i][c] for c in range(len(A))] for i in range(len(A))]) / D for j in range(len(A))]
    return 'inf' if rank(A) == rank([r + [b[i]] for i, r in enumerate(A)]) else 'none'
def area(P): return abs(det([[x, y, 1] for x, y in P])) / 2
def colk(P):
    f = lambda k: det([[k if x == 'k' else x, k if y == 'k' else y, 1] for x, y in P]); c0 = f(0); c1 = f(1) - c0; return -c0 / c1
def leo(t, D):
    X = [Fr(t[0][2]), Fr(t[1][2])]; A = [[Fr(t[i][j]) / X[j] for j in range(2)] for i in range(2)]; IA = [[(1 if i == j else 0) - A[i][j] for j in range(2)] for i in range(2)]
    d = IA[0][0] * IA[1][1] - IA[0][1] * IA[1][0]
    if not (d > 0 and IA[0][0] > 0 and IA[1][1] > 0): return 'nv'
    return [(IA[1][1] * D[0] - IA[0][1] * D[1]) / d, (-IA[1][0] * D[0] + IA[0][0] * D[1]) / d]
def build(rule, a, b, d, m, n):
    f = {'lin': lambda i, j: Fr(a * i + b * j, d), 'sq': lambda i, j: Fr((a * i + b * j) ** 2, d), 'abs': lambda i, j: Fr(abs(a * i - b * j), d)}[rule]
    return [[f(i, j) for j in range(1, n + 1)] for i in range(1, m + 1)]
def split(A, part): At = T(A); return add((Fr(1, 2), A), (Fr(1 if part == 'P' else -1, 2), At))

# ---------- the book's data (re-typed from the book) ----------
A7, B7, C7 = [[3, 4, 0], [-1, 12, 3], [6, 1, 2]], [[7, 7, 2], [-11, 0, 2], [3, -1, 4]], [[11, 2, -3], [2, 0, 1], [1, 9, 1]]
X8, Y8, S9, D9, A10, B10 = [[-1, 3], [8, 4]], [[-5, 1], [-1, -2]], [[-1, 13], [2, 4]], [[5, -8], [3, 0]], [[3, 5], [-4, 6]], [[-9, 2], [1, -7]]
A2, B2, C2 = [[6, -5], [-7, 4]], [[1, -3], [-2, 4]], [[-2, 1], [3, -1]]
AB7, BB7, A8, A23, A34, B21 = [[1, -1, 0], [2, 3, 4], [0, 1, 2]], [[2, 2, -4], [-4, 2, -4], [2, -1, 5]], [[1, 2, 3], [3, -2, 1], [4, 2, 1]], [[2, -3, 5], [6, 0, 4], [1, 5, -7]], [[2, 3, 10], [4, -6, 5], [6, 9, -20]], [[2, 3, 0], [-3, 1, 7], [1, -2, 5]]
G1, G2 = [[6, 8], [5, 9], [8, 7]], [[4, 6], [5, 4], [4, 5]]
I3 = [[1, 0, 0], [0, 1, 0], [0, 0, 1]]; O3 = [[0] * 3 for _ in range(3)]
def poly(A, terms):
    P = {0: F([[1 if i == j else 0 for j in range(len(A))] for i in range(len(A))]), 1: F(A)}
    for k in range(2, 4): P[k] = mul(P[k - 1], A)
    return add(*[(c, P[k]) for k, c in terms])

M = {  # matrix / vector / word targets
 't1': [[3, 2, 3], [4, 1, 5]], 't2': [[4, -1], [3, 2], [2, -4]], 't4': build('lin', 1, 2, 5, 3, 3), 't5': [-3, 12], 't6': [1, 2, 3, 4], 'a3': build('sq', 1, 2, 2, 2, 3), 'a4': build('abs', 1, 1, 3, 2, 2), 'a7': [14, -7, 7, 1],
 'g1': add((3, [[2, 50, 20], [3, 25, 10]])), 'g2': add((1, G1), (1, G2)), 'g3': add((1, G1), (-1, G2)), 'e7a': add((2, A7)), 'e7b': add((1, A7), (1, B7), (-1, C7)), 'e7c': add((3, B7), (-1, A7), (2, C7)),
 'e8': add((Fr(2, 5), X8), (Fr(1, 5), Y8)), 'e9x': add((Fr(1, 2), S9), (Fr(1, 2), D9)), 'e9y': add((Fr(1, 2), S9), (Fr(-1, 2), D9)), 'g4': mul([[20000, 10000], [15000, 21000]], [[Fr(9, 2)], [5]]),
 'e10a': mul(A10, B10), 'e10b': mul(B10, A10), 'g5': mul([[1, 0], [0, 2]], [[-3, 0], [0, 1]]), 'g6': [[0, 0], [0, 0]], 'e11': mul([[1, -1, 2], [0, 2, -3], [3, -2, 4]], [[-2, 0, 1], [9, 3, -3], [6, 1, -2]]),
 'e12': poly([[2, 3], [1, 2]], [(2, 1), (1, -4), (0, 1)]), 'b2a': mul(A2, B2), 'b2b': mul(B2, A2), 'b2c': mul(A2, mul(B2, C2)), 'b3': [[1, 3, 4], [-2, 1, 2], [3, -2, 1]], 'b5a': poly(A2, [(2, 1), (1, -6)]),
 'b5b': mul(mul([[2, 1, 3]], [[-1, 0, -1], [-1, 1, 0], [0, 1, 1]]), [[1], [0], [-1]]), 'b5c': add((1, [[9, -1, 4], [-2, 1, 3]]), (-1, [[1, 2, -1], [0, 4, 9]])), 'b5d': [1, 2, 3, 4], 'b5e': add((3, [[2, -1], [3, 1]]), (-2, [[1, 4], [7, 2]])),
 'b6': add((Fr(1, 2), [[2, -2], [4, 2], [-5, 1]]), (Fr(-3, 4), [[8, 0], [4, -2], [3, 6]])), 'b7a': add((2, AB7), (-3, BB7)), 'b7b': mul(AB7, BB7), 'b7c': mul(BB7, AB7), 'b7d': add((1, mul(AB7, BB7)), (-1, mul(BB7, AB7))),
 'b8': poly(A8, [(3, 1), (1, -23), (0, -40)]), 'b9': add((1, [[250, 400], [230, 425]]), (1, [[550, 300], [270, 450]])), 'b10': mul([[5, 7], [6, 4]], [[12], [27]]),
 'r0': T([[1, -2, 3], [3, 2, -1]]), 'e14': add((1, T([[2, 3], [1, -4]])), (-2, [[-2, 3], [5, -4]])), 'e15': [[1, 0], [0, 1]], 'e17p': split([[1, 2, 3], [-4, -1, 0], [3, 5, 1]], 'P'), 'e17q': split([[1, 2, 3], [-4, -1, 0], [3, 5, 1]], 'Q'),
 'b4a': T(add((1, [[1, -3], [-2, 4]]), (1, [[2, -4], [-1, 3]]))), 'b4b': T(mul([[1, -3], [-2, 4]], [[2, -4], [-1, 3]])), 'e23a': cof(A23), 'e23c': adj(A23), 'n0': inv([[2, 1], [-3, 5]]),
 'c7i': adj([[2, 1], [-3, 5]]), 'c7ii': adj([[-52, 11], [0, 51]]), 'c7iii': adj([[1, -1, 0], [2, 3, 4], [0, 1, 2]]), 'e36': inv(A34), 'e35': inv([[10, -2], [-5, 1]]), 'e33': inv([[1, 0], [-3, 5]]), 'e34': inv(A34),
 'dd1i': inv([[-5, -1], [3, 2]]), 'dd1ii': inv([[-3, -1], [5, 2]]), 'dd1iii': inv([[1, -1, 1], [2, 1, -3], [1, 1, 1]]), 'dd1iv': inv([[3, 2, 1], [4, 1, 3], [1, 1, 1]]), 'dd2i': inv([[4, -1], [3, 2]]), 'dd2ii': inv([[2, -1, 4], [4, 0, 2], [3, -2, 7]]),
 'e37': solve([[1, -1], [2, 3]], [5, -1]), 'e38': solve([[2, -3], [5, 3]], [5, 2]), 'e39': solve([[1, 1, 1], [2, 1, 0], [1, 1, -4]], [10, 13, 0]), 'e46': solve([[20, 30, 40], [30, 40, 20], [40, 20, 30]], [250, 220, 200]),
 'e47': solve([[1, 1, 1], [1, 0, 3], [1, -2, 1]], [6000, 11000, 0]), 'e40': solve([[2, -3], [5, 3]], [5, 2]), 'e41': solve([[1, 1, 1], [2, 1, 0], [1, 1, -4]], [10, 13, 0]), 'e42': solve([[2, -3], [-4, 6]], [5, -10]),
 'e43': solve([[1, -2, 3], [2, 1, -1], [3, -1, 2]], [1, 3, -2]), 'e44': solve([[1, -3], [2, 1]], [9, -3]), 'e45': solve([[3, 2, -1], [1, 2, -2], [2, 1, -3]], [1, 0, -1]),
 'l0': leo([[20, 15, 60], [12, 30, 45]], [70, 50]), 'e48': leo([[20, 25, 50], [10, 25, 40]], [100, 80]), 'el1': leo([[2, 5, 10], [3, 4, 20]], [8, 12]), 'el2': leo([[20, 10, 40], [30, 20, 60]], [80, 120]),
 'el3': leo([[12, 20, 40], [15, 20, 30]], [8, 8]), 'el4': leo([[5, 7, 30], [6, 14, 21]], [8, 12])}
for k, A, P in [('c4i', [[3, 1], [-1, 8]], 0), ('c4ii', [[-4, 4, 4], [-7, 1, 3], [5, -3, -1]], 0), ('c4iii', [[-2, 0, 1], [9, 2, -3], [6, 1, -2]], 0)]:
    M[k + 'p'] = split(A, 'P'); M[k + 'q'] = split(A, 'Q')
SYS = {'a': ([[2, -3], [3, 5]], [-4, 13]), 'b': ([[1, 1], [5, -7]], [1, 29]), 'c': ([[5, -4], [3, 7]], [9, -4]), 'd': ([[1, -1, 2], [0, 2, -3], [3, -2, 4]], [1, 1, 2]), 'e': ([[2, -3, 5], [3, 2, -4], [1, 1, -2]], [1, -5, -3])}
for s, (A, b) in SYS.items(): M['dd3' + s] = solve(A, b)
SYS4 = {'i': SYS['a'], 'ii': SYS['b'], 'iii': SYS['c'], 'iv': ([[1, -3], [3, -9]], [4, 12]), 'v': ([[-2, 1], [4, -2]], [3, 5]), 'vi': SYS['d'], 'vii': SYS['e'], 'viii': ([[1, 1, 1], [-3, 1, -4], [-2, 2, -3]], [0, 0, 0]), 'ix': ([[2, -1, -3], [3, 2, -5], [5, 1, -8]], [1, 0, 3])}
for s, (A, b) in SYS4.items(): M['dd4' + s] = solve(A, b)

# symbolic determinants: checked here with random numbers
rs = random.Random(7); sym = {}
for _ in range(5):
    a, b, c, x, y, z, p, q = [Fr(rs.randint(-9, 9)) for _ in range(8)]; d = Fr(rs.randint(1, 5)); a2, b2 = a, a + d; c2 = a + 2 * d; yv = Fr(rs.randint(-5, 5))
    vals = {'e28': det([[1, a, b + c], [1, b, c + a], [1, c, a + b]]), 'e29': det([[2 * yv + 4, 5 * yv + 7, 8 * yv + a2], [3 * yv + 5, 6 * yv + 8, 9 * yv + b2], [4 * yv + 6, 7 * yv + 9, 10 * yv + c2]]),
            'c5i': det([[b - c, c - a, a - b], [c - a, a - b, b - c], [a - b, b - c, c - a]]), 'c5ii': det([[x + y, y + z, x + z], [z, x, y], [1, 1, 1]]), 'c5v': det([[a, b, c], [a + 2 * x, b + 2 * y, c + 2 * z], [x, y, z]]),
            'c6v': det([[1, 1 + p, 1 + p + q], [2, 3 + 2 * p, 1 + 3 * p + 2 * q], [3, 6 + 3 * p, 1 + 6 * p + 3 * q]])}
    for k, v in vals.items(): sym.setdefault(k, set()).add(v)
assert all(len(v) == 1 for v in sym.values()), sym
import math
th = 0.7; e22 = det([[0, math.cos(th), -math.sin(th)], [-math.cos(th), 0, math.cos(1.3)], [math.sin(th), -math.cos(1.3), 0]])
exp = {'a2i': -4, 'a2ii': 0 + 2, 'a2iii': -1 + 2 - (-3), 'a5': 3 ** 4, 'a6': sum(1 for m in range(1, 15) if 14 % m == 0), 'd0': det(A2), 'e18': det(minor([[6, -11], [-1, 3]], 0, 1)),
 'e19a': det(A10), 'e19b': det(B10), 'e19c': 2 * det(A10), 'e19d': det(add((2, A10))), 'e19e': det(A10) * det(B10), 'e19f': det(mul(A10, B10)), 'e20': -3, 'e21': det(minor(B21, 1, 2)),
 'd1': -det(minor([[6, -11], [-1, 3]], 0, 1)), 'd2': -det(minor(B21, 1, 2)), 'd3': det([[2, -1, -3], [-3, 0, 5], [1, -1, -2]]), 'e22': round(e22, 9), 'e23b': sum(Fr(A23[0][j]) * cof(A23)[2][j] for j in range(3)),
 'e24': Fr(-2 * 4, 3), 'c1i': det([[4, -2], [6, -3]]), 'c1ii': det([[7, 1], [4, -7]]), 'c1iii': det([[3, 1], [-1, 8]]), 'c1iv': det([[-3, -1, 2], [5, 7, -8], [-2, -6, 6]]), 'c1v': det([[1, 2, 1], [1, 0, 3], [2, -3, 0]]),
 'e25': area([(5, 4), (2, -6), (-2, 4)]), 'e26': colk([(3, -2), (8, 8), ('k', 2)]), 'c2': area([(-2, -3), (-1, -8), (3, 2)]), 'c3': colk([('k', 7), (-4, 5), (1, -5)]),
 'p1': 4 ** 2 * det([[-1, 3], [5, 0]]), 'p2': det([[1, 3, 5], [-2, -4, -2], [4, 2, 4]]), 'p3': det(add((4, A10))), 'p4': det([[2, 7, 1], [1, 1, 1], [10, 8, 1]]), 'p5': det([[-3, 4, -6], [11, 2, 22], [2, 1, 4]]),
 'e27': det([[42, 2, 5], [79, 7, 9], [29, 5, 3]]), 'c5iv': det([[265, 240, 219], [240, 225, 198], [219, 198, 181]])}
assert (-3) ** 3 == -27 and det([[3, -6], [4, 0]]) == -3 - (-27)  # Ex 20: 24 = -3 - x^3
exp.update({k: list(v)[0] for k, v in sym.items()})
exp = {k: float(v) for k, v in exp.items()}

def qs(x):
    x = Fr(x); return str(x.numerator) if x.denominator == 1 else f'{x.numerator}/{x.denominator}'
def mstr(A): return '; '.join(' '.join(qs(x) for x in r) for r in A)
def vstr(X, names='xyz'): return ', '.join(f'{n} = {qs(v)}' for n, v in zip(names, X))
WORDS = {'dne': 'does not exist', 'inf': 'infinitely many solutions', 'none': 'no solution', 'nv': 'not viable'}
typed = {}
for k, v in M.items():
    if isinstance(v, str): typed[k] = WORDS[v]
    elif isinstance(v[0], list): typed[k] = mstr(v)
    elif k in ('t5',): typed[k] = vstr(v, 'ab')
    elif k in ('t6', 'a7'): typed[k] = vstr(v, 'abcd')
    elif k == 'b5d': typed[k] = vstr(v, 'pqrs')
    elif k in ('l0', 'e48', 'el1', 'el2', 'el4'): typed[k] = ', '.join(qs(x) for x in v)
    else: typed[k] = vstr(v)
TYPES = {'a1i': 'row, 1 x 2', 'a1ii': 'column, 3 x 1', 'a1iii': 'rectangular, 3 x 2', 'a1iv': 'row matrix, 1 × 3', 'a1v': 'square, 2 x 2', 'a1vi': 'square, 3 x 3', 'a1vii': 'zero, 2 x 2', 'a1viii': 'null matrix 2 x 3', 'a1ix': 'identity, 3 x 3', 'a1x': 'scalar matrix, 3 x 3'}
typed.update(TYPES)
os_ = lambda o: f'{o[0]} x {o[1]}' if o else 'not possible'
B1 = {'a': [(2, 2), (2, 2)], 'b': [None, (2, 2)], 'c': [None, (3, 1)], 'd': [(3, 3), (3, 3)], 'e': [(2, 3), None], 'f': [(1, 3), None], 'g': [None, (1, 2)]}
typed.update({'b1' + s: ', '.join(os_(o) for o in v) for s, v in B1.items()})
typed.update({'t3': ', '.join(f'{m} x {4 // m}' for m in (1, 2, 4)), 'e13a': 'k = 3, p = n', 'e13b': 'p = n', 'r1': 'yes', 'e16': 'skew-symmetric'})
alt = {'e8': '[[-1.4,1.4],[3,1.2]]', 'n0': '1/13 [5 -1; 3 2]', 'e39': '(5, 3, 2)', 'e37': 'y = -11/5, x = 14/5', 'g6': 'O', 'e15': 'I', 'b7d': 'O', 'e42': 'infinitely many', 'e43': 'inconsistent, no solution',
 'e35': 'A inverse does not exist', 'el3': 'Not viable', 'a1ix': 'Identity matrix, 3 × 3', 't3': '2x2, 4x1, 1x4', 'e24': 'k = -8/3', 'c2': '15 sq units', 'b1b': 'not possible, 2×2', 'b10': '249 180', 'e36': '1/1200 [75 150 75; 110 -100 30; 72 0 -24]',
 'e48': 'X = (875, 680)', 'e17q': '[[0,3,0],[-3,0,-5/2],[0,5/2,0]]', 'b5b': '-4', 'e46': 'x = 0.8148, y = 3.1481, z = 3.4815'}
wrong = {'e11': '1 -1 0; 0 3 0; 0 -2 0', 'dd3e': 'x = 1, y = 2, z = 3', 'dd4vii': 'x = 1, y = 2, z = 3', 'el2': 'not viable', 'c7iii': '2 2 -4; -4 2 -2; 2 -1 5', 'b7a': '-5 -8 12; -8 0 20; -6 5 -11',
 'e36': '1/16 1/8 1/16; 1/120 -1/12 1/40; 3/50 0 -1/50', 'd3': '0', 'p2': '42', 'e48': '70/8, 34/5', 'e42': 'no solution', 'e43': 'infinitely many solutions', 'e35': '1 2; 3 4', 'e19d': '76', 'e10b': '-22 -29; 42 -50',
 'a1v': 'row, 2 x 2', 't3': '1 x 4, 2 x 2', 'b1e': '2 x 3, 2 x 2', 'e16': 'symmetric', 'r1': 'no', 'g6': 'I', 'e15': 'O', 'l0': '1800/7, 31950/135', 'el1': '1880/109, 2400/109', 'e9x': '2 2.5; 2.5 3', 'e12': 'I', 'e13a': 'k = 3'}

def same(u, v):
    if isinstance(v, str) or isinstance(u, str) or u is None: return u == v
    if isinstance(v, list):
        if not isinstance(u, list) or len(u) != len(v): return False
        return all(same(a, b) for a, b in zip(u, v))
    return abs(float(u) - float(v)) <= 1e-6 * max(1, abs(float(v)))

def py_gen(name, p):
    """Recompute a generated problem's answer in Python from its parameters."""
    if name == 'lin': return add(*[(k, A) for k, _, A in p['terms']])
    if name == 'mul': return mul(p['A'], p['B']) if len(p['A'][0]) == len(p['B']) else 'np'
    if name == 'tr': return T(p['A'])
    if name == 'split': return split(p['A'], p['part'])
    if name in ('det', 'pzero'): return det(p['A'])
    if name == 'minor': v = det(minor(p['A'], p['i'], p['j'])); return v * (-1) ** (p['i'] + p['j']) if p.get('cof') else v
    if name == 'singk': return Fr(p['a'] * p['d'], p['b'])
    if name == 'adj': return adj(p['A'])
    if name in ('inv', 'rinv'): return inv(p['A'])
    if name in ('sinv', 'cramer', 'rowred'): return solve(p['A'], p['b'])
    if name == 'area': return area(p['P'])
    if name == 'colk': return colk(p['P'])
    if name == 'leo': return leo(p['t'], p['D'])
    if name == 'build': return build(p['rule'], p['a'], p['b'], p['d'], p['m'], p['n'])
    if name == 'orders': return sum(1 for m in range(1, p['N'] + 1) if p['N'] % m == 0) if p.get('count') else None
    if name == 'eq4':
        E = [[p['pv'] - p['qv'], 2 * p['pv'] + p['rv']], [2 * p['pv'] - p['qv'], 3 * p['rv'] + p['sv']]]  # the matrix shown in the question
        pp = E[1][0] - E[0][0]; qq = pp - E[0][0]; rr = E[0][1] - 2 * pp; return [pp, qq, rr, E[1][1] - 3 * rr]
    if name == 'pk': return Fr(p['k']) ** p['n'] * p['d']
    if name == 'padj': return Fr(p['d']) ** (p['n'] - 1)
    if name == 'pab': return {'AB': Fr(p['d1'] * p['d2']), 'inv': 1 / Fr(p['d1']), 'T': Fr(p['d1'])}[p['ask']]
    return None


# ---------- upgrade checks (2026-12-06): example dropdowns, animations, commerce cards ----------
import re, json
def bold_of(step):
    m = re.findall(r'<b>(.*?)</b>', step, re.S); t = ' '.join(m) if m else step
    t = re.sub(r'<[a-zA-Z/][^>]*>', ' ', t).replace('−', '-').replace('&lt;', '<').replace('&gt;', '>')
    return re.sub(r'(?<=\d),(?=\d)', '', t)
def toks(t):
    out = []
    for m in re.finditer(r'(-?\d+)\s+(\d+)/(\d+)|-?\d*\.?\d+(?:/\d+)?', t):
        if m.group(1): out.append(int(m.group(1)) + int(m.group(2)) / int(m.group(3)))
        else:
            x = m.group(0); a, _, b = x.partition('/'); out.append(float(a) / float(b) if b else float(a))
    return out
def close(u, v): return abs(u - v) <= max(0.006, 0.002 * abs(v)) + 1e-9
SCENE_JS = '''(() => { const p = PLAY["%s"]; if (!p) return "no player"; p.frame(0); p.frame(0.5); p.frame(1); const it = xbItems("%s")[%d], key = it.sc && it.sc.key;
  const res = JSON.parse(document.getElementById("sc-%s").dataset.res || "{}"); return key ? [key, res[key], it.sc.want != null ? it.sc.want : (it.tgt != null && typeof it.tgt !== "string") ? it.tgt : (isNaN(it.ans) ? null : it.ans)] : null; })()'''
GEN_JS = '''Array.from({length:60}, () => { const i = XB["%s"].gen(); return {tpl:i.tpl, p:i.p, ans:isNaN(i.ans) ? null : i.ans, tgt:i.tgt === undefined ? null : i.tgt, last:i.steps[i.steps.length - 1], all:i.q + i.steps.join(" ")}; })'''
SHOWN_JS = '''(() => { const l = [...document.querySelectorAll('[data-xb="%s"] .xb-st li')]; return [l.filter(x => !x.hidden).length, l.length]; })()'''
def vclose(u, v):
    if isinstance(v, list): return isinstance(u, list) and len(u) == len(v) and all(vclose(a, b) for a, b in zip(u, v))
    if isinstance(u, str) or isinstance(v, str): return u == v
    return u is not None and v is not None and close(float(u), float(v))
def mtoks(t): return [float(a) / float(b) if b else float(a) for a, _, b in (x.partition('/') for x in re.findall(r'-?\d*\.?\d+(?:/\d+)?', t))]   # matrix entries: no mixed numbers
def flat(v): return [x for r in v for x in (r if isinstance(r, list) else [r])]
WORD = {'np': 'not defined', 'dne': 'does not exist', 'inf': 'infinitely many', 'none': 'no solution', 'nv': 'not viable'}
def py_check(tpl, p, ans, last, tgt=None):
    """Recompute a template item in Python (exact fractions) and check the lab's target and the bold answer. None = fine."""
    if not last.startswith('Answer:'): return 'no Answer line'
    b = bold_of(last); tk = toks(b); want = py_gen(tpl, p) if tpl != 'poly' else poly(p['A'], [tuple(t) for t in p['terms']])
    if tpl == 'orders' and want is None:
        N = p['N']; o = [f'{m} × {N // m}' for m in range(1, N + 1) if N % m == 0]
        return None if all(x in b for x in o) else f'orders {b!r}'
    if want is None: return f'no Python check for {tpl}'
    if isinstance(want, str):
        return None if tgt == want and WORD[want] in b.lower() else f'{tpl} {tgt} {b!r} vs {want}'
    if isinstance(want, list):
        fw = [float(x) for x in flat(want)]
        if not vclose(tgt, [[float(x) for x in r] if isinstance(r, list) else float(r) for r in want]): return f'{tpl} tgt {tgt} vs {want}'
        tt = mtoks(b)[-len(fw):]
        return None if len(tt) == len(fw) and all(close(u, w) for u, w in zip(tt, fw)) else f'{tpl} bold {b[:80]!r} vs {fw}'
    w = float(want)
    if ans is None or not close(ans, w): return f'ans {ans} vs python {w}'
    return None if any(close(u, w) for u in tk[:1] + tk[-1:]) else f'bold {b!r} vs {w}'
def item_check(i):
    if i['proof']: return None
    if i['id'] in exp:
        w = float(exp[i['id']]); tk = toks(bold_of(i['last']))
        return None if i['ans'] is not None and close(i['ans'], w) and any(close(u, w) for u in tk) else ('book', w, bold_of(i['last'])[:60])
    if i['id'] in M:
        w = M[i['id']]; return None if same(i['tgt'], w) else ('book', i['id'], i['tgt'], w)
    if i['id'] in typed: return None   # non-numeric book answer: typed in and accepted in the Examples tab above
    return py_check(i['tpl'], i['p'], i['ans'], i['last'], i['tgt']) if i['tpl'] != 'custom' else 'unchecked custom item'
CONCEPT = ['ops', 'trans', 'det', 'inv', 'solve', 'extra']

URL = 'file:///' + _LABS.replace('\\', '/') + '/chapter-labs/Matrices_Determinants_Lab.html'
with sync_playwright() as pw:
    b = pw.chromium.launch(); pg = b.new_page(viewport={'width':1280, 'height':900}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and 'TUNNEL' not in m.text and 'fonts.g' not in m.text and errs.append(m.text))
    pg.goto(URL); pg.wait_for_timeout(500)
    tabs = pg.eval_on_selector_all('#tabs [data-tab]', 'b => b.map(x => x.dataset.tab)')
    for t in tabs:
        pg.click(f'#tabs [data-tab="{t}"]'); pg.wait_for_timeout(250); pg.screenshot(path=f'{SH}/{t}.png', full_page=True)
    pg.click('#tabs [data-tab="ex"]'); pg.wait_for_timeout(300)
    lab = pg.evaluate('Object.fromEntries(Object.values(EXS).map(e => [e.id, {ans:isNaN(e.ans) ? null : e.ans, tgt:e.tgt === undefined ? null : e.tgt, proof:!!e.proof}]))')
    bad = {k: (lab.get(k, {}).get('ans'), v) for k, v in exp.items() if k not in lab or not same(lab[k]['ans'], v)}
    bad.update({k: (lab.get(k, {}).get('tgt'), v) for k, v in M.items() if k not in lab or not same(lab[k]['tgt'], v)})
    print('examples', len(lab), '| book', len([k for k in lab if not __import__('re').match(r'^g[0-9a-z]{6,}', k)]), '| proofs', sum(v['proof'] for v in lab.values()), '| mismatches', bad)
    print('not covered by exp/M/typed:', [k for k, v in lab.items() if k not in exp and k not in M and k not in typed and not v['proof']])
    fails = []
    def chk(k, v):
        pg.fill(f'#in-{k}', v); pg.click(f'[data-ex="{k}"] [data-exact="check"]'); return pg.inner_text(f'[data-ex="{k}"] .fb')
    for k, v in lab.items():
        if v['proof']: continue
        s = typed.get(k) or (str(round(v['ans'], 4)) if v['ans'] is not None else None)
        if s is None: fails.append((k, 'NO TYPED')); continue
        fb = chk(k, s)
        if not fb.startswith('✓'): fails.append((k, s, fb[:60]))
    for k, v in alt.items():
        fb = chk(k, v)
        if not fb.startswith('✓'): fails.append(('alt', k, v, fb[:50]))
    print('check fails', fails)
    print('wrong accepted', [k for k, v in wrong.items() if chk(k, v).startswith('✓')])
    print('steps without Answer line', pg.evaluate('Object.values(EXS).filter(e => !/^Answer:/.test(e.steps[e.steps.length - 1])).map(e => e.id)'))
    gens = pg.eval_on_selector_all('[data-gen]', 'b => b.map(x => x.dataset.gen)')
    for t in gens:
        for _ in range(30): pg.click(f'[data-gen="{t}"]')
    gen = pg.evaluate('Object.values(EXS).filter(e => /^g[0-9a-z]{6,}/.test(e.id)).map(e => ({id:e.id, t:e.topic, tpl:e.tpl.name, p:e.p, ans:isNaN(e.ans) ? null : e.ans, tgt:e.tgt === undefined ? null : e.tgt, chk:!!e.check, txt:e.ansText, q:e.q, steps:e.steps.join(" ")}))')
    badg = [g for g in gen if any(s in (str(g['txt']) + g['q'] + g['steps']) for s in ('NaN', 'undefined', 'Infinity', 'null')) or '—' in str(g['txt']) or (g['ans'] is None and not g['chk'])]
    print('generated', len(gen), 'from', len(gens), 'topics | bad', [(g['tpl'], g['q'][:70], g['txt']) for g in badg[:6]])
    gm, unchecked = [], set()
    for g in gen:
        want = py_gen(g['tpl'], g['p'])
        if want is None: unchecked.add(g['tpl']); continue
        got = g['tgt'] if g['tgt'] is not None else g['ans']
        if not same(got, want): gm.append((g['tpl'], g['p'], got, want))
    print('generator answers vs Python: mismatches', gm[:5], '| not recomputed:', sorted(unchecked))
    print('generated kinds', sorted({(g['tpl'], g['tgt'] if isinstance(g['tgt'], str) else '') for g in gen}))
    gf = []
    for g in random.sample(gen, min(80, len(gen))):
        v = g['txt'] if g['ans'] is None else str(round(g['ans'], 4))
        fb = chk(g['id'], v)
        if not fb.startswith('✓'): gf.append((g['tpl'], v, fb[:40]))
    print('generated check fails', gf)
    for g in random.sample(gen, 8): print('  ', g['t'], '|', g['q'][:90], '=>', g['txt'])
    pg.click('#tabs [data-tab="quiz"]'); pg.wait_for_timeout(200)
    for i in range(10): pg.click('.qopt >> nth=0'); pg.click('#qzNext')
    print('quiz bank', pg.evaluate('QZ.bank.length'), '| AR', pg.evaluate("QZ.bank.filter(q => q.type === 'Assertion–Reason').length"), '| case', pg.evaluate("QZ.bank.filter(q => q.type === 'Case study').length"),
          '| bad answer index', pg.evaluate('QZ.bank.filter(q => !(q.a >= 0 && q.a < q.opts.length)).length'), '|', pg.inner_text('#quiz')[:40].replace('\n', ' '))
    pg.click('#tabs [data-tab="which"]'); n = pg.evaluate('WITEMS.length')
    for i in range(n): pg.click('.wo >> nth=0'); pg.click('#wNext')
    print('trainer', n, 'items:', pg.inner_text('#wq')[:40].replace('\n', ' '))
    # interactive widgets
    last = lambda sel: pg.inner_text(sel).strip().split('\n')[-1]
    pg.click('#tabs [data-tab="ops"]'); pg.click('[data-op="0"]'); print('  ops AB:', last('#oOut')); pg.click('#oPic [data-cell="1,1"]'); print('  ops cell:', pg.inner_text('#oPic .tip')[:90])
    pg.select_option('#oOp', 'lin'); print('  ops kA+lB:', last('#oOut')); pg.select_option('#oA select[data-dim="r"]', '3'); print('  ops resized:', last('#oOut')[:90])
    pg.click('#tabs [data-tab="trans"]'); pg.click('[data-tr="0"]'); print('  trans:', last('#tOut')[:100])
    pg.click('#tabs [data-tab="det"]'); pg.click('[data-dt="2"]'); print('  det:', pg.inner_text('#dOut').split('\n')[-3][:90]); pg.click('#dCof [data-cell="0,1"]'); print('  cof:', pg.inner_text('#dCof .tip'))
    pg.select_option('#dA select[data-dim="n"]', '2'); print('  det 2x2:', pg.inner_text('#dOut').split('\n')[0][:80])
    pg.click('#tabs [data-tab="inv"]'); pg.click('[data-iv="1"]'); print('  inv:', last('#iOut')[:120]); pg.click('[data-iv="2"]'); print('  inv singular:', last('#iOut'))
    pg.select_option('#iM', 'row'); pg.click('[data-iv="0"]'); print('  inv rows:', last('#iOut'))
    pg.click('#tabs [data-tab="solve"]'); pg.click('[data-sv="1"]'); print('  solve:', last('#sOut')); pg.select_option('#sM', 'cr'); pg.click('[data-sv="5"]'); print('  cramer Ex 43:', last('#sOut'))
    pg.select_option('#sN', '2'); print('  solve 2 vars:', last('#sOut'))
    pg.click('#tabs [data-tab="extra"]'); print('  area:', last('#arOut')); pg.click('[data-le="20,25,50,10,25,40,100,80"]'); print('  leontief:', last('#leOut'))
    for k in range(6): pg.select_option('#pOp', str(k)); print('  prop:', pg.inner_text('#ppOut .tip'))
    # ===== upgrade: every concept tab: animation, example dropdown, commerce cards =====
    xb_bad, xb_count, scene_bad, gen_bad, ui_bad, play_bad = [], {}, [], [], [], []
    for t in CONCEPT:
        pg.click(f'#tabs [data-tab="{t}"]'); pg.wait_for_timeout(150)
        nb = pg.evaluate('document.querySelectorAll("#main .bizcard").length')
        if nb < 2: ui_bad.append((t, 'bizcards', nb))
        for x in pg.eval_on_selector_all('#main [data-xb]', 'e => e.map(x => x.dataset.xb)'):
            its = pg.evaluate(f'xbItems("{x}").map(i => ({{t:i.t, tag:i.tag, id:i.id || null, tpl:i.tpl, p:i.p, ans:isNaN(i.ans) ? null : i.ans, tgt:i.tgt === undefined ? null : i.tgt, proof:!!i.proof, last:i.steps[i.steps.length - 1]}}))')
            fixed = [i for i in its if i['tag'] != 'New']; xb_count[x] = {g: sum(1 for i in fixed if i['tag'] == g) for g in ('Book', 'Commerce', 'Exam')}
            if len(fixed) < 10: xb_bad.append((x, 'only', len(fixed)))
            for n, i in enumerate(its):
                e = item_check(i)
                if e: xb_bad.append((x, i['t'], e))
                pg.select_option(f'[data-xb="{x}"] select', str(n))
                r = pg.evaluate(SCENE_JS % (t, x, n, t))
                if r == 'no player': scene_bad.append((t, i['t'], r))
                elif r and (r[1] is None or r[2] is None or not vclose(r[1], r[2])): scene_bad.append((t, i['t'], r))
            # generated examples: 60 per dropdown, each recomputed in Python
            for g in pg.evaluate(GEN_JS % x):
                e = py_check(g['tpl'], g['p'], g['ans'], g['last'], g['tgt'])
                if e or any(z in g['all'] for z in ('NaN', 'undefined', 'Infinity')): gen_bad.append((g['tpl'], g['p'], e))
            # UI: + 5 new, reveal one step, show all
            n0 = pg.evaluate(f'xbItems("{x}").length'); pg.click(f'[data-xb="{x}"] [data-xb-gen]'); n1 = pg.evaluate(f'xbItems("{x}").length')
            if n1 != n0 + 5: ui_bad.append((x, 'gen', n0, n1))
            pg.click(f'[data-xb="{x}"] [data-xb-step]'); a1 = pg.evaluate(SHOWN_JS % x)
            pg.click(f'[data-xb="{x}"] [data-xb-all]'); a2 = pg.evaluate(SHOWN_JS % x)
            if a1[0] != 1 or a2[0] != a2[1]: ui_bad.append((x, 'steps', a1, a2))
        # the player: play to the end, then scrub to 0, 0.5, 1
        pg.select_option('#main [data-xb] select', '0'); pg.evaluate(f'PLAY["{t}"].secs = 0.4'); pg.click(f'#pl-{t} [data-play]'); pg.wait_for_timeout(900)
        if pg.evaluate(f'PLAY["{t}"].t') < 1: play_bad.append((t, 'did not reach t = 1'))
        for v in ('0', '500', '1000'): pg.fill(f'#pl-{t} [data-scrub]', v); pg.dispatch_event(f'#pl-{t} [data-scrub]', 'input')
        pg.screenshot(path=f'{SH}/up_{t}.png', full_page=True)
    print('dropdown items (fixed, by tag)', xb_count)
    print('dropdown problems', xb_bad)
    print('scene vs answer mismatches', scene_bad)
    print('generated dropdown items checked', 60 * len(xb_count), 'problems', gen_bad[:5])
    print('dropdown/biz UI problems', ui_bad, '| player problems', play_bad)
    print('progress:', pg.inner_text('#prog').replace('\n', ' '))
    m = b.new_page(viewport={'width':390, 'height':800}); m.goto(URL)
    for t in tabs:
        m.click(f'#tabs [data-tab="{t}"]'); m.wait_for_timeout(150)
        sw = m.evaluate('document.documentElement.scrollWidth')
        if sw > 392: print('mobile overflow', t, sw, m.evaluate('[...document.querySelectorAll("#main *")].filter(e => e.getBoundingClientRect().right > 392).slice(0, 4).map(e => e.tagName + "." + e.className + " " + (e.id || "") + " " + Math.round(e.getBoundingClientRect().right))'))
        m.screenshot(path=f'{SH}/m_{t}.png', full_page=True)
        if t in CONCEPT:
            x = m.eval_on_selector('#main [data-xb]', 'e => e.dataset.xb'); over = []
            for n in range(m.evaluate(f'xbItems("{x}").length')):
                m.select_option(f'[data-xb="{x}"] select', str(n)); m.evaluate(f'PLAY["{t}"].frame(0.5); PLAY["{t}"].frame(1)')
                if m.evaluate('document.documentElement.scrollWidth') > 392: over.append(n)
            if over: print('mobile overflow in examples', t, over[:10])
            m.screenshot(path=f'{SH}/m_up_{t}.png', full_page=True)
    print('ERRORS', errs)
