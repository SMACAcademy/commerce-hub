"""Ch 14 (Taxation and utility bills) Book-answers questions whose book version prints a tariff table: the table is put back
as an HTML <table> under the question line (no pictures in this chapter's exercises).
Run: py -3.10 bookfigs_ch14.py   (re-runnable; updates ../frag/ch14_answers.html)"""
import os, re, sys
sys.path.insert(0, os.path.dirname(__file__))
from qfig import put, set_q
F = os.path.join(os.path.dirname(__file__), '..', 'frag', 'ch14_answers.html')


def nums(s):
    return [float(x.replace(',', '')) for x in re.findall(r'(?<![\w.])\d[\d,]*(?:\.\d+)?', re.sub(r'<[^>]+>', ' ', s))]


def qtext(bid):
    s = open(F, encoding='utf-8').read(); b = s.index(f'<div class="ex bq" id="{bid}">')
    return s[b:s.index('<div class="sol">', b)]


def subseq(want, old, bid):
    """the numbers `want` must appear, in this order, among the numbers of the old question text"""
    it = iter(nums(old))
    assert all(any(abs(float(w) - h) < 1e-9 for h in it) for w in want), (bid, want, nums(old))


def row_table(rows, title=None):
    th = '<th style="white-space:nowrap">'
    t = ''.join(f'<tr>{th}{lab}</th>' + ''.join(f'<td style="white-space:nowrap">{v}</td>' for v in vals) + '</tr>' for lab, vals in rows)
    return (f'<p style="margin:4px 0 2px"><b>{title}</b></p>' if title else '') + f'<table class="c">{t}</table>'


def col_table(head, rows, title=None):
    t = '<tr>' + ''.join(f'<th>{h}</th>' for h in head) + '</tr>' + ''.join('<tr>' + ''.join(f'<td>{v}</td>' for v in r) + '</tr>' for r in rows)
    return (f'<p style="margin:4px 0 2px"><b>{title}</b></p>' if title else '') + f'<table class="c">{t}</table>'


def data_q(bid, text, html, check):
    old = qtext(bid)
    if f'<!--qfig:{bid}-->' not in old: subseq(check, old, bid)
    put(F, bid, f'<div style="text-align:left">{html}</div>')
    set_q(F, bid, text)


data_q('cyp-14-3-q2',
       'The current meter reading of Rahul Choudhary in Gurugram, Haryana is 2,565 units; last month it was 1,895 units. His connection load '
       'is 4 kW. Find the electricity bill for the month if no surcharge is applicable and he has an arrear of ₹500 from the previous bill. '
       'Energy duty of ₹0.10 per unit is levied in Haryana. Tariff:',
       row_table([('Connection load', ['≤ 2 kW', '&gt; 2 kW']), ('Charges/kW', ['₹25', '₹75'])], 'Fixed charges')
       + row_table([('Units/month', ['0–150', '151–250', '251–500', '501–800']), ('Charges/unit', ['₹4.50', '₹5.25', '₹6.30', '₹7.10'])], 'Energy charges'),
       check=[1895, 2565, 4, 25, 2, 75, 2, 0, 150, 4.5, 151, 250, 5.25, 251, 500, 6.3, 501, 800, 7.1, 0.1, 500])
data_q('cyp-14-3-q3',
       'Mrs. Sharma in Jaipur consumed 62 kL of water in a month. Find the total amount payable if she has previous arrears of ₹580 with a '
       'late-payment surcharge of 3%. Sewerage: 65% of water charges; fixed charge: ₹75; GST: 5% (on current charges only). Tariff:',
       row_table([('Consumption (kL)', ['0–10', '10–25', '25–50', '&gt; 50']), ('Rate per kL', ['₹5.50', '₹11.00', '₹20.00', '₹32.00'])]),
       check=[62, 0, 10, 5.5, 10, 25, 11, 25, 50, 20, 50, 32, 65, 75, 5, 580, 3])
data_q('cyp-14-3-q4',
       'Mr. Anthony from Goa consumed 58 m<sup>3</sup> of water in a month. Find his water bill. Sewerage charge = 25% of water consumption '
       'charges; meter rent = ₹40. Water tariff (Goa):',
       row_table([('Units (m<sup>3</sup>)', ['Up to 15', '15–25', '25–50', '&gt; 50']), ('Rate/m<sup>3</sup>', ['₹3.50', '₹9', '₹16', '₹25'])]),
       check=[58, 15, 3.5, 15, 25, 9, 25, 50, 16, 50, 25, 25, 40])
data_q('practice-q13',
       'A family in Lucknow consumed 94 SCM of PNG in 60 days. Find the bimonthly PNG bill. Network tariff is 12% of the consumption '
       'charges and GST is 5%. Tariff:',
       col_table(['Consumption (SCM/60 days)', 'Rate per SCM'], [['Up to 50', '₹31.50'], ['Above 50', '₹45.80']]),
       check=[94, 60, 50, 31.5, 50, 45.8, 12, 5])
data_q('practice-q14',
       'A household in Bengaluru consumed 156 kL of water in a month. Find the total water bill. Additional charges: sewerage 30% of water '
       'consumption charges; meter rent ₹65; fixed charge ₹85. Tariff:',
       col_table(['Consumption (kL)', 'Rate per kL'], [['0–8', '₹6.00'], ['8–25', '₹12.00'], ['25–50', '₹22.00'], ['Above 50', '₹38.00']]),
       check=[156, 0, 8, 6, 8, 25, 12, 25, 50, 22, 50, 38, 30, 65, 85])
print('ch14 tariff tables written')
