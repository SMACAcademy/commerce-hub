"""Ch 5 (Statistics Ch 5, Measures of Central Tendency) — the book's data tables in the Book-answers questions.
Run: py -3.10 bookfigs_ch05.py   (re-runnable; updates ../frag/ch05_answers.html)
Every table is checked against the existing worked answer (asserts) before it is written."""
from qtab import frag, put_html, setq, htab, vtab, block

F = frag('ch05_answers.html')
r2 = lambda x: round(x + 1e-12, 2)


def median_cont(lows, w, f, k):          # value with k items below, continuous classes of width w
    cf = 0
    for L, fi in zip(lows, f):
        if cf + fi >= k: return L + (k - cf) / fi * w
        cf += fi


# Q4 — missing frequency; mean 28
P4 = ['0–10', '10–20', '20–30', '30–40', '40–50', '50–60']
F4 = [12, 18, 27, None, 17, 6]
mids = [5, 15, 25, 35, 45, 55]
# 28 = (sum f m + 35 x) / (80 + x)  ->  x
known = sum(f * m for f, m in zip(F4, mids) if f is not None); n0 = sum(f for f in F4 if f)
x = (28 * n0 - known) / (35 - 28)
assert x == 20
f4 = [12, 18, 27, 20, 17, 6]
assert r2(median_cont([0, 10, 20, 30, 40, 50], 10, f4, sum(f4) / 2)) == 27.41
put_html(F, 'exercises-q4', block(vtab(['Profit per retail shop (₹)', 'Number of retail shops'], [[p, f if f else '—'] for p, f in zip(P4, F4)])))
setq(F, 'exercises-q4', 'The arithmetic mean of the data below is ₹28. Find (a) the missing frequency and (b) the median of the series.')

# Q5 — daily income of ten workers
W5 = list('ABCDEFGHIJ'); I5 = [120, 150, 180, 200, 250, 300, 220, 350, 370, 260]
assert sum(I5) / 10 == 240
put_html(F, 'exercises-q5', block(htab([['Worker'] + W5, ['Daily income (₹)'] + I5])))
setq(F, 'exercises-q5', 'The table gives the daily income of ten workers in a factory. Find the arithmetic mean.')

# Q6 — more-than cumulative frequencies of 150 families
L6 = [75, 85, 95, 105, 115, 125, 135, 145]; C6 = [150, 140, 115, 95, 70, 60, 40, 25]
f6 = [C6[i] - (C6[i + 1] if i + 1 < len(C6) else 0) for i in range(len(C6))]
mean6 = sum(f * (L + 5) for f, L in zip(f6, L6)) / sum(f6)
assert r2(mean6) == 116.33, mean6
put_html(F, 'exercises-q6', block(vtab(['Income (₹)', 'Number of families'], [[f'More than {L}', c] for L, c in zip(L6, C6)])))
setq(F, 'exercises-q6', 'The table gives the daily income of 150 families. Calculate the arithmetic mean.')

# Q7 — land holdings of 380 families
P7 = ['Less than 100', '100–200', '200–300', '300–400', '400 and above']; F7 = [40, 89, 148, 64, 39]
assert sum(F7) == 380 and r2(median_cont([0, 100, 200, 300, 400], 100, F7, 190)) == 241.22
put_html(F, 'exercises-q7', block(vtab(['Size of land holding (acres)', 'Number of families'], list(zip(P7, F7)))))
setq(F, 'exercises-q7', 'The size of land holdings of 380 families in a village is given below. Find the median size of land holdings.')

# Q8 — daily income of workers (inclusive classes)
P8 = ['10–14', '15–19', '20–24', '25–29', '30–34', '35–39']; F8 = [5, 10, 15, 20, 10, 5]
lows8 = [9.5, 14.5, 19.5, 24.5, 29.5, 34.5]; N8 = sum(F8)
assert r2(median_cont(lows8, 5, F8, N8 / 2)) == 25.13
assert r2(median_cont(lows8, 5, F8, N8 / 4)) == 19.92 and r2(median_cont(lows8, 5, F8, 3 * N8 / 4)) == 29.19
put_html(F, 'exercises-q8', block(vtab(['Daily income (₹)', 'Number of workers'], list(zip(P8, F8)))))
setq(F, 'exercises-q8', 'The series below relates to the daily income of workers employed in a firm. Compute (a) the highest income of '
     'the lowest 50% of workers (b) the minimum income earned by the top 25% of workers and (c) the maximum income earned by the '
     'lowest 25% of workers. (Hint: compute the median, lower quartile and upper quartile.)')

# Q9 — wheat yield of 150 farms
lows9 = list(range(50, 77, 3)); F9 = [3, 8, 14, 30, 36, 28, 16, 10, 5]
assert sum(F9) == 150
mean9 = sum(f * (L + 1.5) for f, L in zip(F9, lows9)) / 150
med9 = median_cont(lows9, 3, F9, 75)
k = F9.index(max(F9)); mode9 = lows9[k] + (F9[k] - F9[k - 1]) / (2 * F9[k] - F9[k - 1] - F9[k + 1]) * 3
assert (r2(mean9), r2(med9), r2(mode9)) == (63.82, 63.67, 63.29), (mean9, med9, mode9)
put_html(F, 'exercises-q9', block(vtab(['Production yield (kg per hectare)', 'Number of farms'],
                                       [[f'{L}–{L + 3}', f] for L, f in zip(lows9, F9)])))
setq(F, 'exercises-q9', 'The table gives the production yield of wheat (kg per hectare) of 150 farms in a village. Calculate the mean, '
     'median and mode.')
print('ch05 data written')
