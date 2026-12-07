"""Ch 2 Numbers in Day-to-Day Life: formula flashcards. Clock times are exact fractions (2/11 rule), days of the week
are checked against Python's calendar (datetime), work and speed answers are exact fractions, and the seating answers
are found by trying every arrangement (itertools). `near` ties each result to the figure the verified Notes
(Study-Guides/src/frag/ch02_detail.html) print. Figures are the Notes' own (h.fig)."""
import datetime as dt
from fractions import Fraction as Fr
from itertools import permutations

CH = 2
TITLE = 'Numbers in Day-to-Day Life'
UNIT = 'I'
TOPICS = [
    ('Clock: hands and angles', 'speeds-of-the-hands'),
    ('Clock: time for a given angle', 'book-s-formula-for-time-angle'),
    ('Clock: coinciding hands', 'coinciding-hands-collisions'),
    ('Calendar: odd days', '2-2-calendar'),
    ('Day of the week', 'method-day-of-the-week-for-a-given-date'),
    ('Time and work', '2-3-time-and-work'),
    ('Speed, distance and time', '2-4-speed-distance-and-time'),
    ('Seating arrangement', '2-5-seating-arrangement'),
]
GAPS = {
    'c2-angle': '<span class="fr"><span>11</span><span>2</span></span>',
    'c2-time': '<span class="fr"><span>2</span><span>11</span></span>',
    'c2-count': 'right angle: 22, 44',
    'c2-century': '<b>5</b>',
    'c2-work': '<span class="fr"><span>mn</span><span>m + n</span></span>',
    'c2-avg': '<span class="fr"><span>2ab</span><span>a + b</span></span>',
    'c2-conv': '<span class="fr"><span>5</span><span>18</span></span>',
    'c2-aftermeet': '√t<sub>2</sub> : √t<sub>1</sub>',
    'c2-poles': '(n − 1) gaps',
}
DAYS = ['Sunday','Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']


def cards(h):
    fr, g, near, card, ex, fig = h.fr, h.g, h.near, h.card, h.ex, h.fig
    F = lambda n, has: fig('ch02_detail', n, has)
    C = []
    T1, T2, T3, T4, T5, T6, T7, T8 = (t for t, _ in TOPICS)

    def mx(q):
        """a positive Fraction as a mixed number: 25 5/11"""
        w, r = divmod(q.numerator, q.denominator)
        return (f'{w} ' if w else '') + fr(r, q.denominator) if r else str(w)

    def secs(q):
        """minutes (Fraction) -> 'mm:ss' part, seconds rounded"""
        s = round(q * 60)
        return f'{s // 60:02d}:{s % 60:02d}'

    ang = lambda H, m: min(abs(30 * H - Fr(11, 2) * m), 360 - abs(30 * H - Fr(11, 2) * m))
    when = lambda H, A: [Fr(2, 11) * (30 * H + A), Fr(2, 11) * (30 * H - A)]
    code = lambda d: (d.weekday() + 1) % 7          # the book's code: 0 = Sunday … 6 = Saturday

    # ---------------- Clock: hands and angles ----------------
    t0 = dt.datetime(2026, 1, 1, 14, 15) - dt.timedelta(hours=4.5)
    C.append(card('c2-units', T1,
        'Units of time: minutes in a day, seconds in a day, days in a year, and 1 ms, 1 µs?',
        f'1 day = 24 h = {24 * 60} min = {24 * 3600} s &nbsp;·&nbsp; 1 year = 12 months = 365¼ days<br>'
        '1 ms = 10<sup>−3</sup> s &nbsp;·&nbsp; 1 µs = 10<sup>−6</sup> s &nbsp;·&nbsp; decade / century / millennium = 10 / 100 / 1000 years',
        ex('What will be the time 4½ hours before 2:15 pm? (Book Ex 1)',
           ['2:15 pm − 4 h = 10:15 am',
            '10:15 am − 30 min'],
           f'{t0.hour % 12}:{t0.minute:02d} am'),
        note='Going back past midnight changes the date: 1:25 am − 9 h 30 min = 3:55 pm the previous day.'))
    assert (t0.hour, t0.minute) == (9, 45)

    h520 = 30 * 5 + Fr(20, 2)
    C.append(card('c2-speeds', T1,
        'Speeds of the hour, minute and second hands, and how fast the minute hand gains on the hour hand?',
        'Hour hand: 30° per hour = ½° per minute &nbsp;·&nbsp; minute hand: 6° per minute &nbsp;·&nbsp; second hand: 6° per second<br>'
        f'Minute hand gains 6 − ½ = 5½° per minute = {int(60 * Fr(11, 2) / 6)} minute-spaces per hour.',
        ex('Through how many degrees has the hour hand turned by 20 minutes past 5? (Notes 2.1)',
           ['From 12, the hour hand turns 30° per hour and ½° per minute',
            '30 × 5 + 20 × ½ = 150 + 10'],
           f'{g(near(float(h520), 160))}°'),
        note='At H:m the hour hand is at 30H + m/2 degrees from 12; the minute hand at 6m.',
        trap='The hour hand is never exactly on the number except at o\'clock.'))

    a715 = ang(7, 15)
    C.append(card('c2-angle', T1,
        'Angle between the hands at H hours m minutes = ?',
        'θ = |30H − ' + fr('11', '2') + 'm| &nbsp;· if θ &gt; 180°, the smaller angle is 360° − θ',
        ex('Find the angle between the hands at 15 minutes past 7. (Book Ex 4)',
           ['H = 7, m = 15',
            f'θ = |30 × 7 − {fr(11, 2)} × 15| = |210 − 82.5|'],
           f'{g(near(float(a715), 127.5))}°'),
        fig=F(0, 'at 7:15'),
        note=f'More: 7:40 → {g(float(ang(7, 40)))}°, 4:30 → {g(float(ang(4, 30)))}°, 5:30 → {g(float(ang(5, 30)))}°, 10:45 → {g(float(ang(10, 45)))}°.',
        trap='Forgetting that the hour hand has moved on: at 7:15 it is ¼ of the way from 7 to 8.'))
    assert [ang(7, 40), ang(4, 30), ang(5, 30), ang(10, 45)] == [10, 45, 15, Fr(105, 2)]

    # ---------------- Clock: time for a given angle ----------------
    sw = 6 * 30
    area = sw / 360 * h.math.pi * 6 ** 2
    C.append(card('c2-sweep', T1,
        'The hour hand (length r) turns for t hours. What angle does it turn through, and what area does it sweep?',
        'Angle = 30t° &nbsp;·&nbsp; area swept = ' + fr('angle', '360°') + ' × πr<sup>2</sup> &nbsp;(6 h ⇒ 180° ⇒ ½πr<sup>2</sup>)',
        ex('Big Ben\'s hour hand is 6 ft long. What area does it sweep from 11 am to 5 pm? (Case study, Notes 2.1)',
           [f'11 am → 5 pm = 6 h ⇒ 6 × 30° = {sw}°, half a turn',
            f'Area = ½ × π × 6<sup>2</sup> = 18π'],
           f'18π ≈ {g(near(area, 56.55), 2)} sq ft (the book prints 42.92 m<sup>2</sup>, which is wrong)'),
        note='The minute hand turns 6° per minute: 2:00 → 2:40 pm is 40 × 6 = 240°.'))

    p2, m2 = when(4, 20)
    C.append(card('c2-time', T2,
        'At what time between H and H + 1 o\'clock are the hands θ° apart?',
        'm = ' + fr('2', '11') + '(30H ± θ) minutes past H<br>+θ: minute hand ahead of the hour hand · −θ: behind',
        ex('At what time between 4 and 5 o\'clock will the hands make 20°? (Book Ex 2)',
           ['H = 4, θ = 20°: m = (2/11)(120 ± 20)',
            f'+: (2/11)(140) = {fr(p2.numerator, p2.denominator)} = {mx(p2)} min ⇒ 4:{secs(p2)}',
            f'−: (2/11)(100) = {fr(m2.numerator, m2.denominator)} = {mx(m2)} min ⇒ 4:{secs(m2)}'],
           f'4:{secs(p2)} or 4:{secs(m2)} (the book gives only the first)'),
        note='The book\'s formula box prints 1/11, but its own Ex 2 uses 2/11: 2/11 is correct.',
        trap='Missing the second answer (the − sign).'))
    assert ang(4, p2) == 20 and ang(4, m2) == 20 and secs(p2) == '25:27' and secs(m2) == '18:11'

    r1, r2 = when(5, 90)
    C.append(card('c2-right', T2,
        'Hands at right angles, or in a straight line (opposite): which θ do you use?',
        'Right angle: θ = 90° (two answers in most hours) · opposite: θ = 180° · together: θ = 0°<br>Then m = ' + fr('2', '11') + '(30H ± θ).',
        ex('Between 5 and 6, when are the hands at right angles? (a) 43 7/11 (b) 43 7/12 (c) 43 11/7 min past 5 (d) none (Practice Q14)',
           ['m = (2/11)(150 ± 90)',
            f'+: (2/11)(240) = {mx(r1)} min; −: (2/11)(60) = {mx(r2)} min',
            f'Check at {mx(r1)}: |150 − 5.5 × {g(float(r1), 3)}| = {g(float(abs(150 - Fr(11, 2) * r1)))}°'],
           f'(a) {mx(r1)} min past 5 (also {mx(r2)}); the book key prints (d)'),
        note=f'Opposite between 2 and 3: (2/11)(60 + 180) = {mx(when(2, 180)[0])} min past 2 (Practice Q15).'))
    assert ang(5, r1) == 90 and ang(5, r2) == 90 and r1 == Fr(480, 11) and ang(2, when(2, 180)[0]) == 180

    q16 = sorted(when(4, 24))
    C.append(card('c2-apart', T2,
        'The hands are "k minutes apart". What angle is that?',
        '1 minute-space = 6°, so k minutes apart ⇒ θ = 6k°. Then m = ' + fr('2', '11') + '(30H ± 6k).',
        ex('Between 4 and 5, when are the hands 4 minutes apart? (Practice Q16)',
           ['4 minute-spaces = 4 × 6 = 24°',
            'm = (2/11)(120 ± 24)',
            f'= {mx(q16[0])} or {mx(q16[1])} min past 4'],
           f'{mx(q16[0])} min past 4 (option a), or {mx(q16[1])}'),
        note='3 minutes apart between 5 and 6: (2/11)(150 − 18) = 24 min past 5.'))
    assert q16 == [Fr(192, 11), Fr(288, 11)] and when(5, 18)[1] == 24

    # ---------------- Clock: coinciding hands ----------------
    c3 = when(3, 0)[0]
    C.append(card('c2-coincide', T3,
        'At what time between H and H + 1 o\'clock do the hands coincide?',
        'Put θ = 0: m = ' + fr('2', '11') + ' × 30H = ' + fr('60H', '11') + ' minutes past H',
        ex('Between 3 and 4, when do the hands coincide? (Book Ex 3)',
           ['At 3:00 the minute hand is 15 minute-spaces behind',
            'It gains 55 spaces in 60 min, so 15 spaces take 15 × 12/11 = 180/11 min',
            'Formula check: (2/11)(90 ± 0) = 180/11'],
           f'{mx(near(c3, 180 / 11, 1e-9))} min past 3'),
        note=f'Between 5 and 6: {mx(when(5, 0)[0])}; between 2 and 3: {mx(when(2, 0)[0])} min past the hour.'))
    assert c3 == 15 * Fr(12, 11)

    # counts in 12 hours (t = minutes after 12:00, relative angle 5.5t)
    in12 = lambda base: sum(1 for k in range(20) if Fr(base + 360 * k, 1) / Fr(11, 2) < 720)
    together, opposite, right = in12(0), in12(180), in12(90) + in12(270)
    C.append(card('c2-count', T3,
        'How many times do the hands coincide, point opposite, lie in a straight line and make a right angle, in 12 h and in a day?',
        f'Coincide: {together} (12 h), {2 * together} (day) · opposite: {opposite}, {2 * opposite} · straight line: {together + opposite}, {2 * (together + opposite)} · right angle: {right}, {2 * right}',
        ex('How many times a day are the hands in a straight line? (a) 44 (b) 24 (c) 42 (d) 22 (Practice Q23)',
           [f'Together: {together} times in 12 h (they do not meet between 11 and 12; they meet at 12)',
            f'Opposite: {opposite} times in 12 h',
            f'Straight line = together + opposite = {together + opposite} in 12 h ⇒ × 2 for a day'],
           f'(a) {2 * (together + opposite)}'),
        note='Memory hook: 11 – 22 – 44.',
        trap='Using 24 coincidences a day instead of 22.'))
    assert (together, opposite, right) == (11, 11, 22)

    gap = Fr(720, 11)
    c6 = 6 * gap
    C.append(card('c2-interval', T3,
        'How often do the hands coincide?',
        'Every ' + fr('12', '11') + ' h = ' + fr('720', '11') + f' min = {mx(gap)} min (≈ {g(float(gap), 2)} min). The k-th meeting after 12 is (k − 1) × {mx(gap)} min later.',
        ex('Between 6 and 7, when do the hands meet? (Notes 2.1)',
           [f'Formula: m = (2/11)(30 × 6) = {fr(360, 11)} = {mx(when(6, 0)[0])} min past 6',
            f'Check: 6 gaps after 12:00 = 6 × {mx(gap)} = {mx(c6)} min = 6 h {mx(c6 - 360)} min'],
           f'6:{secs(when(6, 0)[0])} (≈ 6:33)'),
        note='The hands meet at 12:00, 1:05 5/11, 2:10 10/11, 3:16 4/11, 4:21 9/11 …'))
    assert c6 - 360 == when(6, 0)[0] and secs(c6 - 360) == '32:44'

    # ---------------- Calendar: odd days ----------------
    d5 = dt.date(2020, 3, 30) + dt.timedelta(days=61)
    C.append(card('c2-odd', T4,
        'What are odd days? How many in an ordinary year and in a leap year? Which code is which day?',
        'Odd days = days left over after complete weeks = (number of days) mod 7.<br>'
        f'Ordinary year: 365 = 52 weeks + <b>{365 % 7}</b> · leap year: 366 = 52 weeks + <b>{366 % 7}</b><br>'
        'Codes: 0 Sun, 1 Mon, 2 Tue, 3 Wed, 4 Thu, 5 Fri, 6 Sat',
        ex('30 March 2020 was a Monday. What day was it 61 days later? (Book Ex 5)',
           [f'61 = 8 weeks + {61 % 7} days',
            'After 56 days it is Monday again; then 5 more days'],
           f'{DAYS[code(d5)]} ({d5.day} May 2020)'),
        trap='"After n days" and "the n-th day" differ by one day: read carefully.'))
    assert code(dt.date(2020, 3, 30)) == 1 and DAYS[code(d5)] == 'Saturday'

    leap = lambda y: y % 4 == 0 and (y % 100 != 0 or y % 400 == 0)
    nd = (dt.date(2008, 5, 15) - dt.date(2008, 1, 26)).days
    C.append(card('c2-leap', T4,
        'When is a year a leap year?',
        'Divisible by 4 ⇒ leap year (check the last two digits).<br>A <b>century</b> year is a leap year only if divisible by <b>400</b>: 1600, 2000 leap; 1700, 1900, 2100 not.',
        ex('Find the number of days from 26 January 2008 to 15 May 2008. (Notes 2.2)',
           [f'2008 ÷ 4 ⇒ leap year ⇒ February has {29 if leap(2008) else 28} days',
            'Jan 5 (27–31) + Feb 29 + Mar 31 + Apr 30 + May 15'],
           f'{g(near(nd, 110))} days ({nd + 1} if both end days are counted)'),
        trap='1900 and 2100 are NOT leap years.'))
    assert [leap(y) for y in (1600, 1900, 2000, 2100, 2024)] == [True, False, True, False, True]

    lp = 100 // 4 - 1
    od = (100 - lp) * 1 + lp * 2
    C.append(card('c2-century', T4,
        'Odd days in 100, 200, 300 and 400 years?',
        f'100 years → <b>{od % 7}</b> · 200 → <b>{2 * od % 7}</b> · 300 → <b>{3 * od % 7}</b> · 400 → <b>{(4 * od + 1) % 7}</b> (repeats every 400 years)<br>'
        'So the last day of a century is only Monday, Wednesday, Friday or Sunday.',
        ex('What day was 31 December 100 AD? (Book\'s 4-step illustration)',
           [f'100 years: 100/4 = 25, but 100 is not divisible by 400 ⇒ {lp} leap years, {100 - lp} ordinary',
            f'Odd days = {100 - lp} × 1 + {lp} × 2 = {od}',
            f'{od} = {od // 7} weeks + {od % 7} ⇒ code {od % 7}'],
           DAYS[od % 7]),
        note='Memory hook: 5-3-1-0 (Fri, Wed, Mon, Sun).'))
    assert DAYS[code(dt.date(100, 12, 31))] == DAYS[od % 7] == 'Friday'
    assert [(k * od + (k // 4)) % 7 for k in (1, 2, 3, 4)] == [5, 3, 1, 0]

    MO = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
    d2 = (30 - 2) + 31
    C.append(card('c2-month', T4,
        'Odd days of each month (Jan to Dec)?',
        ', '.join(str(x % 7) if i != 1 else '0/1' for i, x in enumerate(MO)) + ' &nbsp;(Feb: 0, or 1 in a leap year)',
        ex('If 2 April is a Friday, what day is the last day of the next month? (Notes 2.2)',
           ['2 April → 31 May = 28 (rest of April) + 31 (May)',
            f'= {d2} days = {d2 // 7} weeks + {d2 % 7}',
            f'Friday + {d2 % 7}'],
           DAYS[(5 + d2) % 7]),
        note='30-day months (Apr, Jun, Sep, Nov) give 2; 31-day months give 3.'))
    assert DAYS[(5 + d2) % 7] == 'Monday'

    # ---------------- Day of the week ----------------
    y46 = 46 // 4
    t47 = [0, 1, (y46 * 2 + (46 - y46)) % 7, sum(MO[:7]) % 7, 15 % 7]
    C.append(card('c2-dow', T5,
        'Method to find the day of the week for any date?',
        '① Completed years: split into 400s + centuries + the rest (400s → 0; centuries → 5/3/1; rest: ordinary × 1 + leap × 2)<br>'
        '② + odd days of the completed months of that year ③ + the date ④ total mod 7 → code → day',
        ex('Find the day of the week on 15 August 1947. (Notes 2.2)',
           [f'Completed years 1946 = 1600 + 300 + 46: 1600 → 0, 300 → 1, 46 years ({y46} leap + {46 - y46} ordinary) = {y46 * 2 + 46 - y46} → {t47[2]}',
            f'1947, Jan–Jul: 3+0+3+2+3+2+3 = {sum(x % 7 for x in MO[:7])} → {t47[3]}; date 15 → {t47[4]}',
            f'Total {" + ".join(map(str, t47))} = {sum(t47)} → {sum(t47) % 7}'],
           DAYS[sum(t47) % 7]),
        note='22 Nov 2025 ⇒ Saturday; 5 June 1999 ⇒ Saturday.',
        trap='February adds 1 odd day only if that year is a leap year AND the date is after February.'))
    assert DAYS[code(dt.date(1947, 8, 15))] == DAYS[sum(t47) % 7] == 'Friday'
    assert DAYS[code(dt.date(2025, 11, 22))] == DAYS[code(dt.date(1999, 6, 5))] == 'Saturday'

    k1 = (dt.date(2000, 1, 11) - dt.date(1997, 1, 11)).days % 7
    k2 = ((dt.date(2000, 1, 7) - dt.date(1997, 1, 11)).days) % 7
    C.append(card('c2-ref', T5,
        'A reference day is given (e.g. "11 Jan 1997 was a Sunday"). How do you find another date\'s day?',
        'Count the odd days between the two dates, then move forward (later date) or back (earlier date) by that many days.',
        ex('11 January 1997 was a Sunday. What day was 7 January 2000? (a) Sunday (b) Saturday (c) Friday (d) Thursday (Practice Q18)',
           [f'11 Jan 1997 → 11 Jan 2000: 1997, 1998, 1999 are ordinary ⇒ {k1} odd days ⇒ Sunday + {k1} = {DAYS[k1]}',
            f'7 Jan is 4 days earlier ⇒ {DAYS[k1]} − 4'],
           f'(b) {DAYS[k2]}'),
        note='Feb 29 is counted only if it falls between the two dates.'))
    assert (k1, DAYS[k2]) == (3, 'Saturday') and (k1 - 4) % 7 == k2

    C.append(card('c2-after', T5,
        'What day will it be n days after a given day?',
        'Odd days = n mod 7; move forward that many days (whole weeks bring you back to the same day).',
        ex('Today is Tuesday. What day will it be after 7706 days? (Notes 2.2)',
           [f'7706 = 7 × {7706 // 7} + {7706 % 7}',
            f'{7706 % 7} odd days ⇒ Tuesday + {7706 % 7}'],
           DAYS[(2 + 7706) % 7]),
        trap='"After n days" vs "the n-th day" differ by one: if today is day 1, the 7706th day is only 7705 days later.'))
    assert DAYS[(2 + 7706) % 7] == 'Monday'

    # ---------------- Time and work ----------------
    p6 = Fr(4 * 5, 4 + 5)
    C.append(card('c2-work', T6,
        'A finishes a work in n days and B in m days. Time p for both together?',
        fr('1', 'n') + ' + ' + fr('1', 'm') + ' = ' + fr('1', 'p') + ' &nbsp;and&nbsp; p = ' + fr('mn', 'm + n') +
        ' &nbsp;(more workers: ' + fr('1', 'n<sub>1</sub>') + ' + ' + fr('1', 'n<sub>2</sub>') + ' + … = ' + fr('1', 'p') + ')',
        ex('Reena paints a canvas in 4 days and Mihir in 5 days. How long will they take together? (Book Ex 6)',
           [f'1-day work: {fr(1, 4)} + {fr(1, 5)} = {fr(9, 20)}',
            f'p = {fr("4 × 5", "4 + 5")} = {fr(20, 9)}'],
           f'{mx(p6)} days'),
        note='Memory hook: TOGETHER = product over sum (works for pipes and funds too).',
        trap='Adding the days (4 + 5 = 9) instead of the rates.'))
    assert 1 / p6 == Fr(1, 4) + Fr(1, 5)

    tA, tB, tC = 30, 30 * 2, Fr(30, 3)
    pabc = 1 / (Fr(1, tA) + Fr(1, tB) + 1 / tC)
    C.append(card('c2-eff', T6,
        'A is k times as efficient as B. How do their times compare?',
        'Efficiency = work per day ∝ ' + fr('1', 'time') + ': k times as efficient ⇒ ' + fr('1', 'k') + ' of the time.<br>'
        '"x% more efficient" ⇒ rate × (1 + x/100), time ÷ (1 + x/100).',
        ex('A takes 30 days. C is thrice as good as A; A is twice as good as B. How long will A, B and C take together? (Notes 2.3)',
           [f'A = 30 days, B = 30 × 2 = {tB} days, C = 30 ÷ 3 = {g(float(tC))} days',
            f'{fr(1, 30)} + {fr(1, 60)} + {fr(1, 10)} = {fr(9, 60)}',
            f'p = {fr(60, 9)} = {mx(pabc)} days'],
           f'{mx(pabc)} days = 6 days 16 h'),
        trap='"40% more efficient" means rate × 1.4 and time ÷ 1.4, NOT time × 0.6.'))
    assert pabc == Fr(20, 3) and (pabc - 6) * 24 == 16

    leakr = Fr(1, 20) - Fr(1, 60)
    C.append(card('c2-leak', T6,
        'A pipe fills a tank in x hours and a leak empties it in y hours. Time to fill with both open?',
        'Negative work: subtract the leak\'s rate: ' + fr('1', 'p') + ' = ' + fr('1', 'x') + ' − ' + fr('1', 'y'),
        ex('Pipe A fills a tank in 20 h. Because of a leak it takes three times as long. If the tank is full, how long will the leak take to empty it (A closed)? (Book Ex 7)',
           ['With the leak the tank fills in 60 h',
            f'Leak rate = {fr(1, 20)} − {fr(1, 60)} = {fr(2, 60)} = {fr(leakr.numerator, leakr.denominator)}'],
           f'{g(near(float(1 / leakr), 30))} hours'),
        note='Self-check: fill 6 h, leak 9 h ⇒ 1/6 − 1/9 = 1/18 ⇒ 18 h.'))
    assert 1 / (Fr(1, 6) - Fr(1, 9)) == 18

    M = Fr(80 * 7 * 18, 6 * 30)
    C.append(card('c2-mdh', T6,
        'Man-days-hours rule: how do men, days, hours and work balance?',
        fr('M<sub>1</sub>D<sub>1</sub>H<sub>1</sub>', 'W<sub>1</sub>') + ' = ' + fr('M<sub>2</sub>D<sub>2</sub>H<sub>2</sub>', 'W<sub>2</sub>'),
        ex('80 labourers working 7 h a day finish a work in 18 days. How many are needed to finish it in 30 days working 6 h a day? (Practice Q1)',
           ['Same work: 80 × 7 × 18 = M × 6 × 30',
            f'M = {fr(80 * 7 * 18, 6 * 30)}'],
           f'(b) {g(near(float(M), 56))} labourers'),
        note='Wages are shared in the ratio of work done.'))

    D = Fr(95 * 195, 65)
    C.append(card('c2-prov', T6,
        'Provisions: some men leave (or join) after some days. How long does the food last?',
        'Men × days = constant for the food that is left.',
        ex('95 men have food for 200 days. After 5 days, 30 men leave. How long will the rest of the food last? (Practice Q3)',
           ['After 5 days the food is enough for 95 men for 195 days',
            f'95 × 195 = (95 − 30) × D = 65 × D ⇒ D = {fr(95 * 195, 65)}'],
           f'(b) {g(near(float(D), 285))} days'),
        trap='Use the days LEFT (200 − 5 = 195), not 200.'))

    d25 = Fr(100 * 40 - 60 * 50, 100 - 60)
    C.append(card('c2-leave', T6,
        'Some workers leave part-way through and the work takes longer. How do you set up the equation?',
        'Total person-days stay the same: (men before × days before) + (men after × days after) = planned men × planned days.',
        ex('100 persons were to finish a work in 40 days. After some days 40 of them left, so the work took 10 days longer. After how many days did they leave? (Notes 2.3)',
           ['Work = 100 × 40 = 4000 person-days; it now takes 50 days',
            '100d + 60(50 − d) = 4000 ⇒ 40d = 1000'],
           f'After {g(near(float(d25), 25))} days'),
        note='Same idea, X leaves 10 days early: (T − 10)/60 + T/40 = 1 ⇒ T = 28 days.'))
    assert (Fr(28 - 10, 60) + Fr(28, 40)) == 1

    doneB = Fr(10, 15)
    restA = (1 - doneB) * 18
    C.append(card('c2-part', T6,
        'B works for a few days and leaves; A finishes the rest. How long does A take?',
        'Work done by B = days worked × B\'s 1-day work. Remaining work = 1 − that. Time for A = remaining × A\'s days.',
        ex('A can do a work in 18 days and B in 15 days. B works for 10 days and leaves. In how many days will A finish the rest? (Practice Q5)',
           [f'B does 10 × {fr(1, 15)} = {fr(doneB.numerator, doneB.denominator)}',
            f'Left: {fr(1, 3)}; A needs {fr(1, 3)} × 18'],
           f'(c) {g(near(float(restA), 6))} days'),
        note='LCM method: take total work = LCM of the days (e.g. 90 units: A 5, B 6 per day) to avoid fractions.'))

    share = 450 * (1 - Fr(8, 20) - Fr(8, 40))
    C.append(card('c2-wages', T6,
        'How are wages for a joint job shared?',
        'In the ratio of the <b>work done</b> by each person (not the days they worked).',
        ex('A (20 days) and B (40 days) take a job for ₹450. With C\'s help it is done in 8 days. Find C\'s share. (Notes 2.3)',
           ['In 8 days A does 8/20 = 2/5 and B does 8/40 = 1/5',
            'C does 1 − 2/5 − 1/5 = 2/5',
            '450 × 2/5'],
           f'₹{g(near(float(share), 180))}'),
        note='Funds work the same way: wages for 21 days or 28 days ⇒ both together 21 × 28/49 = 12 days.'))
    assert Fr(21 * 28, 49) == 12

    # ---------------- Speed, distance and time ----------------
    usual = 44 * Fr(7, 11)
    C.append(card('c2-sdt', T7,
        'Speed, distance and time: the formulas, and how speed and time are linked for a fixed distance?',
        'Speed = ' + fr('Distance', 'Time') + ' · D = S × T · T = D/S<br>Same distance: speeds x : y ⇒ times y : x. Speed k × usual ⇒ time = usual ÷ k.',
        ex('A train runs at 7/11 of its usual speed (fog) and takes 44 h. What is its usual time? (Notes 2.4)',
           ['Time ∝ 1/speed',
            'Usual time = 44 × 7/11'],
           f'{g(near(float(usual), 28))} hours'),
        note='Memory hook: D over S × T, cover the one you need.'))

    d30 = 5 / (Fr(1, 30) + Fr(1, 120))
    avg = Fr(2 * 30 * 120, 150)
    C.append(card('c2-avg', T7,
        'Average speed for a journey, and for equal distances at speeds a and b?',
        'Average speed = ' + fr('total distance', 'total time') + ' · equal distances: ' + fr('2ab', 'a + b'),
        ex('A man goes at 30 km/h and returns at 120 km/h, taking 5 h in all. Find the distance. (Notes 2.4)',
           [f'd/30 + d/120 = 5 ⇒ 5d/120 = 5 ⇒ d = {g(float(d30))} km',
            f'Check: average speed = {fr("2 × 30 × 120", "30 + 120")} = {g(float(avg))} km/h = {g(float(2 * d30))}/5'],
           f'{g(near(float(d30), 120))} km'),
        trap='The average of 30 and 120 is NOT 75: use 2ab/(a + b).'))
    assert avg == 2 * d30 / 5

    v = 36 * Fr(5, 18)
    tp = (120 + 180) / v
    C.append(card('c2-conv', T7,
        'km/h ↔ m/s, and the time for a train to pass a pole or a platform?',
        'km/h × ' + fr('5', '18') + ' = m/s · m/s × ' + fr('18', '5') + ' = km/h<br>Pole / man: ' + fr('L', 'speed') + ' · platform of length P: ' + fr('L + P', 'speed'),
        ex('A 120 m train at 36 km/h crosses a 180 m platform. How long does it take? (Self-check)',
           [f'36 × 5/18 = {g(float(v))} m/s',
            f'Distance = 120 + 180 = 300 m ⇒ 300/{g(float(v))}'],
           f'{g(float(tp))} s'),
        note=f'54 km/h = {g(float(54 * Fr(5, 18)))} m/s; 72 km/h = {g(float(72 * Fr(5, 18)))} m/s.',
        trap='Mixing m and km, or s and h: convert first.'))
    assert tp == 30

    gap6 = 200 - (11 - 10) * Fr(6, 60) * 1000
    C.append(card('c2-rel', T7,
        'Relative speed of two movers, in the same direction and in opposite directions?',
        'Same direction: a − b · opposite directions: a + b',
        ex('A thief is 200 m ahead of a policeman. The thief runs at 10 km/h and the policeman at 11 km/h. What is the gap after 6 minutes? (Practice Q9)',
           ['Same direction ⇒ relative speed = 11 − 10 = 1 km/h',
            'In 6 min = 6/60 h the policeman closes 1 × 6/60 = 0.1 km = 100 m',
            '200 − 100'],
           f'(a) {g(near(float(gap6), 100))} m'),
        note='Boats: downstream b + s, upstream b − s (not in the book, but useful).'))

    rel = (72 - 54) * Fr(5, 18)
    tt = (150 + 200) / rel
    C.append(card('c2-train', T7,
        'Two trains of lengths L<sub>1</sub> and L<sub>2</sub> pass each other. Time taken?',
        'Time = ' + fr('L<sub>1</sub> + L<sub>2</sub>', 'relative speed') + ' &nbsp;(a − b same direction, a + b opposite)',
        ex('Trains of 150 m and 200 m run at 72 km/h and 54 km/h in the same direction. How long does the faster one take to pass the other? (Notes 2.4)',
           [f'Relative speed = 72 − 54 = 18 km/h = 18 × 5/18 = {g(float(rel))} m/s',
            f'Distance = 150 + 200 = 350 m ⇒ 350/{g(float(rel))}'],
           f'{g(near(float(tt), 70))} s'),
        trap='Crossing a man: add only the train\'s length; crossing a train: add both lengths.'))

    tm_ = Fr(210, 70 + 35)
    C.append(card('c2-meet', T7,
        'Two movers start from opposite ends of a road towards each other. When do they meet?',
        'Time to meet = ' + fr('gap', 'a + b') + ' &nbsp;(speeds add when moving towards each other)',
        ex('A car (70 km/h) and a bike (35 km/h) start from opposite ends of a 210 km road. When and where do they meet? (Notes 2.4)',
           [f'Time = 210/(70 + 35) = {g(float(tm_))} h',
            f'Car covers 70 × {g(float(tm_))} = {g(float(70 * tm_))} km'],
           f'After {g(float(tm_))} h, {g(near(float(70 * tm_), 140))} km from the car\'s start'),
        note='If one starts later, first move it alone, then share the rest: A at 7 am (20 km/h), B at 8 am (25 km/h), 110 km ⇒ 10 am.'))
    assert 8 + Fr(110 - 20, 20 + 25) == 10

    s1, s2 = 16 ** 0.5, 9 ** 0.5
    T = 5.0   # check the rule on a made-up meeting: speeds s1, s2 meeting after T hours
    near((s2 * T / s1) / (s1 * T / s2), 9 / 16, 1e-12)
    C.append(card('c2-aftermeet', T7,
        'Two trains meet; afterwards they take t<sub>1</sub> and t<sub>2</sub> hours to reach their ends. Ratio of their speeds?',
        'S<sub>1</sub> : S<sub>2</sub> = √t<sub>2</sub> : √t<sub>1</sub> &nbsp;(note the swap)',
        ex('After meeting, two trains take 9 h and 16 h to reach their destinations. Find the ratio of their speeds. (Practice Q12)',
           ['S<sub>1</sub> : S<sub>2</sub> = √16 : √9'],
           f'(b) {g(s1)} : {g(s2)}'),
        trap='It is √t<sub>2</sub> : √t<sub>1</sub>, not √t<sub>1</sub> : √t<sub>2</sub>.'))

    gp = Fr(360 * 1000, 7201 - 1)
    C.append(card('c2-poles', T7,
        'n poles (or trees) stand in a line, equally spaced. How many gaps are there?',
        'n poles ⇒ (n − 1) gaps. Distance = gaps × spacing.',
        ex('7201 equally spaced poles stand along 360 km. What is the gap between two poles? (Notes 2.4)',
           ['7201 poles ⇒ 7200 gaps',
            '360 km = 3,60,000 m ⇒ 360000/7200'],
           f'{g(near(float(gp), 50))} m'),
        trap='Counting gaps as n instead of n − 1.'))

    # ---------------- Seating arrangement ----------------
    P5 = ['Bubbly', 'Siya', 'Rani', 'Reet', 'Maria']
    sol = [o for o in permutations(P5) if (lambda p: p['Bubbly'] < p['Siya'] < p['Rani'] < p['Maria']
           and min(p['Rani'], p['Maria']) < p['Reet'] < max(p['Rani'], p['Maria']))({n: o.index(n) for n in o})]
    assert len(sol) == 1
    row = sol[0]
    C.append(card('c2-seat-types', T8,
        'Types of seating arrangement, and how do left and right change in a photograph?',
        '<b>Linear</b>: horizontal, vertical, diagonal · <b>Circular</b>: facing inwards (round table) or outwards (musical chairs).<br>'
        'A row facing you, or a photograph: the viewer\'s right is the person\'s left (left ⇄ right swap).',
        ex('Riya photographs 5 cousins on a bench: Siya is left of Rani and right of Bubbly; Maria is right of Rani; Reet is between Rani and Maria. (a) Who is in the middle? (b) Who is immediately right of Reet? (Notes 2.5)',
           ['Siya is between Bubbly and Rani: Bubbly – Siya – Rani',
            'Maria is right of Rani with Reet between them: Rani – Reet – Maria',
            'Order: ' + ' – '.join(row)],
           f'(a) {row[2]} (b) {row[row.index("Reet") + 1]}'),
        fig=F(1, 'Types of arrangement')))

    NM = {'D2': 'Director II', 'D1': 'Director I', 'Ch': 'Chairman', 'VC': 'VC', 'CEO': 'CEO', 'CFO': 'CFO'}
    sols = []
    for o in permutations(['D1', 'Ch', 'VC', 'CEO', 'CFO']):   # D-II fixed at seat 0; seats numbered clockwise
        s = ['D2'] + list(o); p = {c: s.index(c) for c in s}    # facing centre: right = anticlockwise (seat − 1)
        dist = lambda a, b: min((p[a] - p[b]) % 6, (p[b] - p[a]) % 6)
        if (p['D1'] == (p['D2'] - 1) % 6 and dist('Ch', 'VC') != 1 and dist('D1', 'CEO') == dist('D1', 'CFO')
                and p['VC'] == (p['CEO'] - 1) % 6):
            sols.append(s)
    assert len(sols) == 1
    S6 = sols[0]; pv, pc = S6.index('VC'), S6.index('Ch')
    gapseat = [S6[k] for k in range(6) if min((k - pv) % 6, (pv - k) % 6) == 1 and min((k - pc) % 6, (pc - k) % 6) == 1]
    assert len(gapseat) == 1
    C.append(card('c2-seat-circle', T8,
        'Circular seating facing the centre: which way is "left" and which is "right"?',
        'Facing the centre: <b>left = clockwise</b>, right = anticlockwise. Facing outwards: the other way round.',
        ex('Directors I and II, the Chairman, VC, CEO and CFO sit round a table facing the centre. D-I is (immediately) to the right of D-II; the Chairman is not next to the VC; D-I is equally far from the CEO and the CFO; the VC is immediately right of the CEO. (i) Who is opposite the VC? (ii) One member leaves, leaving one empty seat between the Chairman and the VC. Who left? (Case study, Notes 2.5)',
           ['Fix D-II. Right = anticlockwise, so D-I sits in the next seat anticlockwise',
            'VC immediately right of CEO; D-I equally far from CEO and CFO; Chairman not next to VC: only one seating fits',
            'Clockwise: ' + ', '.join(NM[c] for c in S6)],
           f'(i) {NM[S6[(pv + 3) % 6]]} (ii) the {NM[gapseat[0]]}'),
        fig=F(2, 'left = clockwise'),
        trap='"Second to the left" means skip one seat.'))

    P = ['Riya', 'Kavya', 'Shiva', 'Priya', 'Diya']
    sols = [o for o in permutations(P) if (lambda p: p['Riya'] == 0 and abs(p['Kavya'] - p['Riya']) == 1
            and abs(p['Shiva'] - p['Priya']) == 1 and abs(p['Shiva'] - p['Diya']) != 1
            and abs(p['Diya'] - p['Kavya']) != 1)({n: o.index(n) for n in o})]
    assert len(sols) == 1
    r8 = sols[0]; i = r8.index('Shiva')
    C.append(card('c2-seat-method', T8,
        'Method for a seating puzzle, and what do "next to", "between" and "second to the left" mean?',
        'Draw the frame → place a <b>definite</b> clue first (end, middle, opposite) → add relative clues, branch into cases → remove cases with the negative clues → check every clue.<br>'
        '"Next to" = immediately beside · "between" need not be adjacent unless "immediately" · "second to the left" = skip one.',
        ex('Five children sit in a row. Shiva is next to Priya but not Diya. Kavya is next to Riya, who is at the extreme left. Diya is not next to Kavya. Who are Shiva\'s neighbours? (Book Ex 8)',
           ['Riya 1st (extreme left), Kavya 2nd',
            'Diya cannot be 3rd (next to Kavya). If Diya is 4th, Priya and Shiva are 3rd and 5th: not together ✗. So Diya is 5th',
            f'Shiva is not next to Diya ⇒ Shiva 3rd, Priya 4th: {", ".join(r8)}'],
           f'{r8[i - 1]} and {r8[i + 1]} (the book prints "Priya and Diya", which breaks its own clue)'),
        trap='"To the left" without "immediately" may be any seat on that side.'))

    # ---------------- 🪤 trap cards (spot the mistake), from the Notes' 🪤 boxes ----------------
    trap, work = h.trap, h.work
    w715 = abs(30 * 7 - 6 * 15)
    C.append(trap('t02-hourhand', T1,
        work('Find the angle between the hands of a clock at 7:15.', ['Hour hand on 7: 7 × 30° = 210° from 12', 'Minute hand on 3: 15 × 6° = 90° from 12', f'Angle = 210° − 90° = {w715}°']),
        'The hour hand has moved on: in 15 minutes it turns 15 × ½° = 7.5° past the 7.',
        f'Hour hand = 210° + 7.5° = 217.5°; minute hand = 90° ⇒ θ = |30 × 7 − {fr(11, 2)} × 15| = <b>{g(near(float(ang(7, 15)), 127.5))}°</b>',
        fig=F(0, 'at 7:15')))

    w11 = Fr(1, 11) * (30 * 4 + 20)
    C.append(trap('t02-twoeleven', T2,
        work('At what time between 4 and 5 o\'clock will the hands be 20° apart (minute hand ahead)?', ['m = (1/11)(30H + θ)', f'm = (1/11)(120 + 20) = {fr(140, 11)} = {mx(w11)} min past 4']),
        'The book\'s formula box prints 1/11; the correct factor is 2/11 (from θ = 30H − 11m/2).',
        f'm = {fr(2, 11)}(120 + 20) = {fr(280, 11)} = <b>{mx(p2)} min past 4</b> (4:{secs(p2)}). Check: at {mx(w11)} min the angle is {g(float(ang(4, w11)), 2)}°, not 20°.'))
    assert ang(4, p2) == 20 and ang(4, w11) != 20

    C.append(trap('t02-coincide', T3,
        work('How many times do the hands of a clock coincide in a day?', ['They coincide once every hour', 'A day has 24 hours', 'So 24 times']),
        'They meet every 65 5/11 min, not every 60 min, so they do NOT meet between 11 and 12 (they meet exactly at 12).',
        f'{together} times in 12 hours ⇒ <b>{2 * together} times</b> in a day'))

    lp_w = 100 // 4
    od_w = (100 - lp_w) + 2 * lp_w
    C.append(trap('t02-century', T4,
        work('How many odd days are there in 100 years? What day was 31 December 100 AD?', [f'Leap years = 100 ÷ 4 = {lp_w}', f'Odd days = {100 - lp_w} × 1 + {lp_w} × 2 = {od_w} = {od_w // 7} weeks + {od_w % 7}', f'Code {od_w % 7} ⇒ {DAYS[od_w % 7]}']),
        'The year 100 is a century year not divisible by 400, so it is NOT a leap year: only 24 leap years.',
        f'{100 - lp} × 1 + {lp} × 2 = {od} ⇒ <b>{od % 7} odd days</b> ⇒ 31 Dec 100 AD was a <b>{DAYS[od % 7]}</b>'))
    assert DAYS[od_w % 7] != DAYS[code(dt.date(100, 12, 31))]

    tue = dt.date(2026, 12, 1)
    while tue.weekday() != 1:
        tue += dt.timedelta(days=1)
    nth = tue + dt.timedelta(days=7706 - 1)          # today is day 1
    C.append(trap('t02-nthday', T5,
        work('Today is a Tuesday; call it day 1. Which day of the week is day 7706?', [f'7706 = 7 × {7706 // 7} + {7706 % 7}', f'{7706 % 7} odd days ⇒ Tuesday + {7706 % 7} = {DAYS[(2 + 7706) % 7]}']),
        'Day 7706 is only 7705 days after day 1. Count the days AFTER today ("after n days" and "the n-th day" differ by one).',
        f'7705 = 7 × {7705 // 7} + {7705 % 7} ⇒ Tuesday + {7705 % 7} = <b>{DAYS[code(nth)]}</b>'))
    assert DAYS[code(nth)] == DAYS[(2 + 7705) % 7] != DAYS[(2 + 7706) % 7]

    C.append(trap('t02-adddays', T6,
        work('Reena paints a canvas in 4 days and Mihir in 5 days. How long will they take together?', ['Together time = 4 + 5', '= 9 days']),
        'Working together takes LESS time than either alone. Add the RATES (1-day work), not the days.',
        f'{fr(1, 4)} + {fr(1, 5)} = {fr(9, 20)} ⇒ p = {fr(20, 9)} = <b>{mx(p6)} days</b>'))

    w_avg = Fr(30 + 120, 2)
    C.append(trap('t02-avgspeed', T7,
        work('A man goes to a place at 30 km/h and returns by the same road at 120 km/h. Find his average speed.', [f'Average speed = {fr("30 + 120", "2")}', f'= {g(float(w_avg))} km/h']),
        'He spends more time at the slower speed, so the plain average is wrong. Average speed = total distance ÷ total time.',
        f'Equal distances: {fr("2ab", "a + b")} = {fr("2 × 30 × 120", "30 + 120")} = <b>{g(float(avg))} km/h</b> (check: 240 km in 5 h)'))

    tw = Fr(150, 1) / rel
    C.append(trap('t02-trainlen', T7,
        work('Trains of 150 m and 200 m run at 72 km/h and 54 km/h in the same direction. How long does the faster one take to pass the other?', [f'Relative speed = 72 − 54 = 18 km/h = {g(float(rel))} m/s', f'Time = 150/{g(float(rel))} = {g(float(tw))} s']),
        'To pass a TRAIN, the faster train must cover BOTH lengths (only its own length when passing a pole or a man).',
        f'Time = {fr("150 + 200", g(float(rel)))} = <b>{g(float(tt))} s</b>'))
    return C
