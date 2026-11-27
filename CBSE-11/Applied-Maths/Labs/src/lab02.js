/* ================= Chapter 2 · Numbers in Day-to-Day Life ================= */
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONF = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const isLeap = y => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
const mDays = y => [31, isLeap(y) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a), lcm = (a, b) => a / gcd(a, b) * b;
const pad2 = n => String(n).padStart(2, '0');
const mixS = (n, d) => { const g = gcd(Math.abs(n), d); n /= g; d /= g; if (d === 1) return String(n); const w = Math.trunc(n / d), r = Math.abs(n % d); return w ? `${w} ${r}/${d}` : `${n}/${d}`; };
const minSec = m => { let mm = Math.floor(m + 1e-9), ss = Math.round((m - mm) * 60); if (ss === 60){ mm++; ss = 0; } return [mm, ss]; };
const hms = (H, m) => { const [mm, ss] = minSec(m); return `${H}:${pad2(mm)}:${pad2(ss)}`; };
const ftime = (h, m) => `${((h + 11) % 12) + 1}:${pad2(m)} ${h < 12 ? 'am' : 'pm'}`;

/* ---------- answer checkers ---------- */
function parseMixed(v){ let s = String(v).trim().toLowerCase().replace(/−/g, '-'); if (!s) return NaN;
  let m = s.match(/^(\d+)\s*min(?:utes?)?\s*(\d+(?:\.\d+)?)\s*s/); if (m) return +m[1] + m[2] / 60;
  m = s.match(/^(-?\d+)\s*(?:\+|\s)\s*(\d+)\s*\/\s*(\d+)/); if (m) return +m[1] + (m[1].startsWith('-') ? -1 : 1) * m[2] / m[3];
  s = s.replace(/\s*(min(utes?)?|minutes past.*|past.*|°|deg(rees)?|days?|hours?|h|km\/h|km|m\/s|m|s|sq ?ft)\s*$/, '');
  return parseAns(s); }
const chkMin = (list, tol = 0.02) => v => { const u = parseMixed(v); if (!isFinite(u)) return String(v).trim() ? 'no' : 'blank'; return list.some(t => Math.abs(u - t) <= tol) ? 'ok' : 'no'; };
const chkDay = k => v => { const s = String(v).trim().toLowerCase(); if (!s) return 'blank'; return s.length >= 2 && DAYS[k].toLowerCase().startsWith(s.slice(0, 3)) ? 'ok' : 'no'; };
function parseTime(v){ const m = String(v).trim().toLowerCase().match(/^(\d{1,2})(?:[:.](\d{2}))?\s*(a\.?m\.?|p\.?m\.?)?/); if (!m) return null; let h = +m[1]; const mi = +(m[2] || 0), ap = m[3] ? m[3][0] : null;
  if (ap === 'p' && h < 12) h += 12; if (ap === 'a' && h === 12) h = 0; return {h, mi, ap}; }
const chkTime = (h24, mi) => v => { if (!String(v).trim()) return 'blank'; const t = parseTime(v); if (!t) return 'no'; if (t.mi !== mi) return 'no'; return (t.ap || t.h > 12 || t.h === 0 ? t.h === h24 : t.h % 12 === h24 % 12) ? 'ok' : 'no'; };
const normN = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const chkNames = list => v => { const parts = String(v).split(/,|&|\band\b|\//i).map(normN).filter(Boolean); if (!parts.length) return 'blank'; const want = list.map(normN);
  return parts.length === want.length && want.every(w => parts.some(p => p === w || (p.length >= 3 && w.startsWith(p)))) ? 'ok' : 'no'; };
const chkYN = yes => v => { const s = String(v).trim().toLowerCase(); if (!s) return 'blank'; return (/^(y|yes|leap|true)/.test(s) && !/not|no/.test(s)) === yes ? 'ok' : 'no'; };

/* ---------- clock maths ---------- */
const clockAngle = (H, m) => { let t = Math.abs(30 * (H % 12) - 5.5 * m) % 360; return t > 180 ? 360 - t : t; };
function timesForAngle(H, A){ const h30 = 30 * (H % 12), out = [];
  [A, -A, 360 - A, -(360 - A)].forEach(k => { const num = 2 * (h30 - k); if (num >= 0 && num < 660 && !out.some(o => o.num === num)) out.push({k, num}); });
  return out.sort((a, b) => a.num - b.num); }

/* ---------- day of week by odd days ---------- */
function dowSteps(d, M, Y){
  const y1 = Y - 1, q = Math.floor(y1 / 400), rem = y1 % 400, c = Math.floor(rem / 100), r = rem % 100, Lp = Math.floor(r / 4), Od = r - Lp;
  const oC = [0, 5, 3, 1][c], rawR = 2 * Lp + Od, oR = rawR % 7, md = mDays(Y).slice(0, M - 1), rawM = md.reduce((a, b) => a + b % 7, 0), oM = rawM % 7, oD = d % 7, tot = oC + oR + oM + oD, code = tot % 7;
  const split = [q ? `${q * 400}` : '', c ? `${c * 100}` : '', r ? `${r}` : ''].filter(Boolean).join(' + ') || '0';
  const steps = [`Completed years = ${y1} = ${split}`];
  if (q) steps.push(`${q * 400} years (a multiple of 400) ⇒ 0 odd days`);
  if (c) steps.push(`${c * 100} years ⇒ ${oC} odd days [100 → 5, 200 → 3, 300 → 1]`);
  steps.push(r ? `${r} years: ${Lp} leap + ${Od} ordinary ⇒ 2 × ${Lp} + ${Od} = ${rawR} ⇒ ${oR} odd day(s)` : 'No leftover years ⇒ 0');
  steps.push(M > 1 ? `${Y} is ${isLeap(Y) ? '' : 'not '}a leap year. Completed months ${MON[0]}${M > 2 ? '–' + MON[M - 2] : ''}: ${md.map(x => x % 7).join(' + ')} = ${rawM} ⇒ ${oM}` : 'No completed months (January)');
  steps.push(`Date ${d} ⇒ ${d} mod 7 = ${oD}`);
  steps.push(`Total = ${oC} + ${oR} + ${oM} + ${oD} = ${tot} ⇒ ${tot} mod 7 = ${code} ⇒ code ${code} = <b>${DAYS[code]}</b>`);
  return {steps, code, parts:{oC, oR, oM, oD, tot}};
}
const jsDow = (d, M, Y) => { const t = new Date(Date.UTC(2000, M - 1, d)); t.setUTCFullYear(Y); return t.getUTCDay(); };

/* ---------- templates ---------- */
const T2 = {
  custom(o){ return o; },
  angle({H, m}){ const h = 30 * (H % 12) + m / 2, mi = 6 * m, raw = Math.abs(30 * (H % 12) - 5.5 * m), a = clockAngle(H, m);
    return {given:[`Time ${H}:${pad2(m)}`, 'H = ' + H + ', m = ' + m], find:'angle between the hands', ph:'degrees', unit:'°',
      steps:[`Hour hand from 12: 30H + m/2 = ${30 * (H % 12)} + ${fmt(m / 2, 1)} = ${fmt(h, 1)}° (it has moved past ${H}!)`, `Minute hand from 12: 6m = ${mi}°`, `θ = |30H − 11m/2| = |${30 * (H % 12)} − ${fmt(5.5 * m, 1)}| = ${fmt(raw, 1)}°`].concat(raw > 180 ? [`More than 180° ⇒ smaller angle = 360 − ${fmt(raw, 1)} = ${fmt(a, 1)}°`] : []).concat([`Answer: <b>${fmt(a, 1)}°</b>`]),
      ans:a, ansText:`${fmt(a, 1)}°`}; },
  timeAt({H, A, what}){ const sols = timesForAngle(H, A), h30 = 30 * (H % 12), mins = sols.map(s => s.num / 11);
    return {given:[`Between ${H} and ${H % 12 + 1} o'clock`, `angle A = ${A}°`], find:`time (minutes past ${H})`, ph:'e.g. 25 5/11',
      steps:[`At ${H}:00 the minute hand is ${h30}° behind the hour hand; it gains 5½° per minute`, `Use m = (2/11)(30H ± A) with H = ${H}, A = ${A}${sols.some(s => Math.abs(s.k) !== A) ? ' (and 360 − A where needed)' : ''}`]
        .concat(sols.map(s => `${s.k > 0 ? '−' : '+'}: m = 2(${h30} ${s.k > 0 ? '−' : '+'} ${Math.abs(s.k)})/11 = ${s.num}/11 = <b>${mixS(s.num, 11)}</b> min ≈ ${hms(H, s.num / 11)}`))
        .concat([`${sols.length > 1 ? 'Both are valid (0 ≤ m < 60). ' : ''}Answer: <b>${sols.map(s => mixS(s.num, 11)).join(' or ')} min past ${H}</b>${what ? ' — ' + what : ''}`]),
      ans:NaN, check:chkMin(mins), ansText:sols.map(s => mixS(s.num, 11)).join(' or ') + ` min past ${H}`}; },
  dow({d, M, Y}){ const r = dowSteps(d, M, Y);
    return {given:[`${d} ${MONF[M - 1]} ${Y}`, 'code 0 = Sunday … 6 = Saturday'], find:'day of the week', ph:'e.g. Friday', steps:r.steps.concat([`Answer: <b>${DAYS[r.code]}</b>`]), ans:NaN, check:chkDay(r.code), ansText:DAYS[r.code]}; },
  after({day, n}){ const k = (day + n) % 7;
    return {given:[`Today: ${DAYS[day]}`, `n = ${n} days`], find:'day after n days', ph:'e.g. Monday', steps:[`${n} = 7 × ${Math.floor(n / 7)} + ${n % 7} ⇒ ${n % 7} odd day(s)`, `Whole weeks bring back ${DAYS[day]}`, `${DAYS[day]} + ${n % 7} = <b>${DAYS[k]}</b>`], ans:NaN, check:chkDay(k), ansText:DAYS[k]}; },
  together({w, unit = 'days'}){ const L = w.reduce((a, x) => lcm(a, x.d), 1), rates = w.map(x => x.s * L / x.d), net = rates.reduce((a, b) => a + b, 0), t = L / net;
    return {given:w.map(x => `${x.n}: ${x.s > 0 ? '' : 'empties in '}${x.d} ${unit}`), find:`time ${w.some(x => x.s < 0) ? 'with all open' : 'together'}`, ph:'a/b or decimal', unit,
      steps:[`LCM method: take total work = LCM(${w.map(x => x.d).join(', ')}) = ${L} units`, ...w.map((x, i) => `${x.n}: ${L} ÷ ${x.d} = ${x.s > 0 ? '' : '−'}${Math.abs(rates[i])} unit(s) per ${unit.replace(/s$/, '')}${x.s < 0 ? ' (leak/outlet ⇒ subtract)' : ''}`), `Combined: ${rates.map((r, i) => i && r > 0 ? '+ ' + r : (r < 0 ? '− ' + -r : r)).join(' ')} = ${net} units per ${unit.replace(/s$/, '')}`, `Time = ${L}/${net} = ${frBoth(t, 2)} ${unit}`, `Answer: <b>${fr(t)} ${unit}</b>${Number.isInteger(t) ? '' : unit === 'days' ? ` = ${Math.floor(t)} days ${fmt((t % 1) * 24, 1)} h` : ` = ${Math.floor(t)} h ${fmt((t % 1) * 60, 1)} min`}`],
      ans:t, ansText:`${fr(t)} ${unit}`}; },
  avg({a, b}){ const v = 2 * a * b / (a + b);
    return {given:[`speeds ${a} and ${b} km/h over equal distances`], find:'average speed', unit:'km/h', steps:[`Take each distance = d. Time = d/${a} + d/${b}`, `Average speed = total distance / total time = 2d ÷ (d/${a} + d/${b}) = 2ab/(a + b)`, `= 2 × ${a} × ${b} / ${a + b} = ${frBoth(v, 2)}`, `Answer: <b>${fr(v)} km/h</b> (not ${fmt((a + b) / 2, 1)}, the plain average)`], ans:v, ansText:`${fr(v)} km/h`}; },
  train({L1, v1, L2, v2, dir, obj}){ const rel = dir === 'opp' ? v1 + v2 : Math.abs(v1 - v2), ms = rel * 5 / 18, D = L1 + L2, t = D / ms;
    return {given:[`train ${L1} m at ${v1} km/h`, obj + (L2 ? ` ${L2} m` : '') + (v2 ? ` at ${v2} km/h (${dir === 'opp' ? 'opposite' : 'same'} direction)` : '')], find:'time to cross (s)', unit:'s',
      steps:[v2 ? `Relative speed = ${dir === 'opp' ? `${v1} + ${v2}` : `${v1} − ${v2}`} = ${rel} km/h [${dir === 'opp' ? 'opposite ⇒ add' : 'same direction ⇒ subtract'}]` : `Speed = ${v1} km/h (${obj} is still)`, `In m/s: ${rel} × 5/18 = ${fr(ms)} m/s`, `Distance to cover = ${L2 ? `${L1} + ${L2} = ${D}` : `${L1} (only the train's own length)`} m`, `Time = ${D} ÷ ${fr(ms)} = ${fmt(t, 2)} s`, `Answer: <b>${fr(t)} s</b>`],
      ans:t, ansText:`${fr(t)} s`}; },
  meet({D, a, b}){ const t = D / (a + b);
    return {given:[`gap ${D} km`, `speeds ${a} and ${b} km/h towards each other`], find:'time to meet (h)', unit:'h', steps:[`Towards each other ⇒ the gap closes at ${a} + ${b} = ${a + b} km/h`, `Time = ${D}/${a + b} = ${frBoth(t, 2)} h`, `They meet ${fmt(a * t, 2)} km from the first one's start`, `Answer: <b>${fr(t)} h</b>`], ans:t, ansText:`${fr(t)} h`}; },
};

/* ---------- examples ---------- */
const EX2 = [
 {id:'k1', topic:'clock', src:'Book Ex 4', q:'Find the angle between the hands at 15 minutes past 7.', tpl:T2.angle, p:{H:7, m:15}},
 {id:'k2', topic:'clock', src:'Book', q:'Find the angle between the hands at 7:40 pm.', tpl:T2.angle, p:{H:7, m:40}},
 {id:'k3', topic:'clock', src:'Book', q:'Find the angle between the hands at 4:15.', tpl:T2.angle, p:{H:4, m:15}},
 {id:'k4', topic:'clock', src:'Book', q:'Find the angle between the hands at 4:30.', tpl:T2.angle, p:{H:4, m:30}},
 {id:'k5', topic:'clock', src:'Book', q:'Find the angle between the hands at 5:30.', tpl:T2.angle, p:{H:5, m:30}},
 {id:'k6', topic:'clock', src:'Self-check', q:'Find the angle between the hands at 3:40.', tpl:T2.angle, p:{H:3, m:40}},
 {id:'k7', topic:'clock', src:'Book', q:'Through how many degrees has the hour hand turned (from 12) by 20 minutes past 5?', tpl:T2.custom, p:{given:['5:20'], find:'hour-hand angle', unit:'°', ans:160, ansText:'160°', steps:['Hour hand moves 30° per hour and ½° per minute', '30 × 5 + 20 × ½ = 150 + 10', 'Answer: <b>160°</b>']}},
 {id:'k8', topic:'clock', src:'Book Ex 2', q:'At what time between 4 and 5 o\'clock will the hands be at 20°? (Either answer.)', tpl:T2.timeAt, p:{H:4, A:20}},
 {id:'k9', topic:'clock', src:'Book Ex 3', q:'Between 3 and 4 o\'clock, when do the hands coincide?', tpl:T2.timeAt, p:{H:3, A:0}},
 {id:'k10', topic:'clock', src:'Book', q:'Between 6 and 7 o\'clock, when do the hands meet?', tpl:T2.timeAt, p:{H:6, A:0}},
 {id:'k11', topic:'clock', src:'Self-check', q:'Between 2 and 3 o\'clock, when do the hands coincide?', tpl:T2.timeAt, p:{H:2, A:0}},
 {id:'k12', topic:'clock', src:'Book', q:'Between 3 and 4, when are the hands 3° apart? (Either answer.)', tpl:T2.timeAt, p:{H:3, A:3}},
 {id:'k13', topic:'clock', src:'MCQ (key error)', q:'Between 5 and 6, when are the hands at right angles? (Either answer.)', tpl:T2.timeAt, p:{H:5, A:90}},
 {id:'k14', topic:'clock', src:'MCQ', q:'Between 2 and 3, when are the hands in a straight line but not together?', tpl:T2.timeAt, p:{H:2, A:180}},
 {id:'k15', topic:'clock', src:'Book', q:'Between 4 and 5, when are the hands 4 minute-spaces (24°) apart? (Either answer.)', tpl:T2.timeAt, p:{H:4, A:24}},
 {id:'k16', topic:'clock', src:'Book', q:'Between 5 and 6, when are the hands 3 minute-spaces (18°) apart? (Either answer.)', tpl:T2.timeAt, p:{H:5, A:18}},
 {id:'k17', topic:'clock', src:'Book', q:'How many times do the hands coincide in a day?', tpl:T2.custom, p:{given:['24 hours'], find:'coincidences', ans:22, ansText:'22', steps:['In 12 h they coincide 11 times, not 12: there is no meeting between 11 and 1 except at 12 itself', 'They meet every 12/11 h = 65 5/11 min', '2 × 11', 'Answer: <b>22</b>']}},
 {id:'k18', topic:'clock', src:'Book', q:'How many times are the hands at right angles in a day?', tpl:T2.custom, p:{given:['24 hours'], find:'right angles', ans:44, ansText:'44', steps:['Twice in every hour-gap normally ⇒ 24 in 12 h', 'But between 2–4 and 8–10 one right angle is shared at 3 and 9 ⇒ 22 in 12 h', 'Answer: <b>44</b> in a day']}},
 {id:'k19', topic:'clock', src:'Book', q:'After how many minutes do the hands coincide again? (minutes, fraction)', tpl:T2.custom, p:{given:['relative speed 5½° per min'], find:'interval', ph:'e.g. 65 5/11', ans:720 / 11, ansText:'65 5/11 min', check:chkMin([720 / 11]), steps:['To meet again, the minute hand must gain a full 360°', '360 ÷ 5½ = 720/11', 'Answer: <b>65 5/11 min</b>']}},
 {id:'k20', topic:'clock', src:'Book', q:'A train leaves every 40 min. At 10:15 a passenger learns one left 10 min ago and waits for the next one. Find the angle between the hands when the next train leaves (10:45).', tpl:T2.angle, p:{H:10, m:45}},
 {id:'k21', topic:'clock', src:'Case study (key error)', q:'Big Ben\'s hour hand is 6 ft long. What area (sq ft) does it sweep from 11 am to 5 pm?', tpl:T2.custom, p:{given:['r = 6 ft', '6 hours'], find:'area', unit:'sq ft', ans:18 * Math.PI, ansText:'18π ≈ 56.55 sq ft', steps:['6 hours ⇒ 6 × 30° = 180°: a half circle', 'Area = ½ πr² = ½ × π × 36', 'Answer: <b>18π ≈ 56.55 sq ft</b> (the book prints 42.92 — wrong)']}},
 {id:'k22', topic:'clock', src:'Case study', q:'Big Ben: between 1 and 2 am, when do the hands coincide?', tpl:T2.timeAt, p:{H:1, A:0}},
 {id:'k23', topic:'clock', src:'Book Ex 1', q:'What time is it 4½ hours before 2:15 pm?', tpl:T2.custom, p:{given:['2:15 pm − 4 h 30 min'], find:'time', ph:'e.g. 9:45 am', ans:NaN, check:chkTime(9, 45), ansText:'9:45 am', steps:['2:15 pm − 4 h = 10:15 am', '10:15 am − 30 min', 'Answer: <b>9:45 am</b>']}},
 {id:'k24', topic:'clock', src:'Book', q:'India is 9 h 30 min ahead of Ottawa. What time is it in Ottawa when it is 1:25 am in India?', tpl:T2.custom, p:{given:['1:25 am − 9 h 30 min'], find:'Ottawa time', ph:'e.g. 3:55 pm', ans:NaN, check:chkTime(15, 55), ansText:'3:55 pm (previous day)', steps:['1:25 am − 9 h = 4:25 pm the previous day', '4:25 pm − 30 min', 'Answer: <b>3:55 pm</b> (previous day)']}},
 {id:'c1', topic:'cal', src:'Book', q:'What day of the week was 15 August 1947?', tpl:T2.dow, p:{d:15, M:8, Y:1947}},
 {id:'c2', topic:'cal', src:'Book', q:'What day of the week is 22 November 2025?', tpl:T2.dow, p:{d:22, M:11, Y:2025}},
 {id:'c3', topic:'cal', src:'Book', q:'What day of the week will 21 September 2080 be?', tpl:T2.dow, p:{d:21, M:9, Y:2080}},
 {id:'c4', topic:'cal', src:'Book', q:'What day of the week will 18 October 2100 be?', tpl:T2.dow, p:{d:18, M:10, Y:2100}},
 {id:'c5', topic:'cal', src:'Book', q:'What day of the week was 5 June 1999?', tpl:T2.dow, p:{d:5, M:6, Y:1999}},
 {id:'c6', topic:'cal', src:'Self-check', q:'What day of the week was 26 January 1950 (Republic Day)?', tpl:T2.dow, p:{d:26, M:1, Y:1950}},
 {id:'c7', topic:'cal', src:'Book Ex 5', q:'30 March 2020 was a Monday. What day was it 61 days later?', tpl:T2.after, p:{day:1, n:61}},
 {id:'c8', topic:'cal', src:'Book', q:'Today is Tuesday. What day will it be after 7706 days?', tpl:T2.after, p:{day:2, n:7706}},
 {id:'c9', topic:'cal', src:'Book', q:'Count the days from 26 January 2008 to 15 May 2008 (start day not counted).', tpl:T2.custom, p:{given:['2008 is a leap year'], find:'days', unit:'days', ans:110, ansText:'110', steps:['January: 27–31 = 5 days', 'February 29 (leap) + March 31 + April 30', 'May: 15', '5 + 29 + 31 + 30 + 15', 'Answer: <b>110</b> (111 if both ends are counted)']}},
 {id:'c10', topic:'cal', src:'Book', q:'2 April is a Friday. What day is the last day of the next month (31 May)?', tpl:T2.after, p:{day:5, n:59}},
 {id:'c11', topic:'cal', src:'Book', q:'Lockdown: 25 March 2020 to 3 May 2020, both days included. How many days?', tpl:T2.custom, p:{given:['25 Mar → 3 May, inclusive'], find:'days', unit:'days', ans:40, ansText:'40', steps:['March 25–31 = 7 days', 'April = 30 days', 'May 1–3 = 3 days', 'Answer: <b>40 days</b>']}},
 {id:'c12', topic:'cal', src:'Book', q:'25 March 2020 was a Wednesday. What day was 3 May 2020?', tpl:T2.after, p:{day:3, n:39}},
 {id:'c13', topic:'cal', src:'MCQ', q:'11 January 1997 was a Sunday. What day was 7 January 2000?', tpl:T2.custom, p:{given:['11 Jan 1997 = Sunday'], find:'day', ph:'e.g. Monday', ans:NaN, check:chkDay(6), ansText:'Saturday', steps:['11 Jan 1997 → 11 Jan 2000 passes through 1997, 1998, 1999 (all ordinary; Feb 2000 not yet reached) ⇒ 3 odd days', 'Sunday + 3 = Wednesday (11 Jan 2000)', '7 Jan is 4 days earlier: Wednesday − 4', 'Answer: <b>Saturday</b>']}},
 {id:'c14', topic:'cal', src:'Book', q:'How many odd days are there in 300 years?', tpl:T2.custom, p:{given:['300 years'], find:'odd days', ans:1, ansText:'1', steps:['100 years ⇒ 76 ordinary + 24 leap ⇒ 124 days ⇒ 5 odd days', '300 years ⇒ 15 ⇒ 15 mod 7', 'Answer: <b>1</b>']}},
 {id:'c15', topic:'cal', src:'Book', q:'Is 1900 a leap year? (yes/no)', tpl:T2.custom, p:{given:['1900'], find:'leap?', ph:'yes / no', ans:NaN, check:chkYN(false), ansText:'No', steps:['Century year ⇒ must be divisible by 400', '1900 ÷ 400 is not whole', 'Answer: <b>No</b> (1600 and 2000 are leap; 1700, 1800, 1900, 2100 are not)']}},
 {id:'c16', topic:'cal', src:'Book', q:'What day was 31 December 100 AD?', tpl:T2.custom, p:{given:['100 years'], find:'day', ph:'e.g. Monday', ans:NaN, check:chkDay(5), ansText:'Friday', steps:['24 leap years (year 100 is not leap) + 76 ordinary', '76 + 2 × 24 = 124 = 17 × 7 + 5', '5 odd days ⇒ code 5', 'Answer: <b>Friday</b>']}},
 {id:'c17', topic:'cal', src:'Book', q:'Pranil\'s sale: after 17 Oct and before 21 Oct. Colleague: after 19 Oct and before 24 Oct. Common date?', tpl:T2.custom, p:{given:['{18, 19, 20}', '{20, 21, 22, 23}'], find:'date (October)', ans:20, ansText:'20 October', steps:['Pranil: 18, 19, 20', 'Colleague: 20, 21, 22, 23', 'Answer: <b>20 October</b>']}},
 {id:'w1', topic:'work', src:'Book Ex 6', q:'Reena paints a canvas in 4 days, Mihir in 5 days. How long together?', tpl:T2.together, p:{w:[{n:'Reena', d:4, s:1}, {n:'Mihir', d:5, s:1}]}},
 {id:'w2', topic:'work', src:'Book Ex 7', q:'Pipe A fills a tank in 20 h; with a leak it takes thrice as long. How long does the leak alone take to empty the full tank?', tpl:T2.custom, p:{given:['A: 20 h', 'with leak: 60 h'], find:'leak time', unit:'h', ans:30, ansText:'30 h', steps:['Fill rate 1/20; with leak 1/60', 'Leak rate = 1/20 − 1/60 = 2/60 = 1/30', 'Answer: <b>30 hours</b>']}},
 {id:'w3', topic:'work', src:'Book', q:'Navya is twice as efficient as Nitti; together they take 10 days. How long does Navya alone take?', tpl:T2.custom, p:{given:['Navya = 2 × Nitti', 'together 10 days'], find:'Navya alone', unit:'days', ans:15, ansText:'15 days', steps:['Let Nitti\'s rate be r: 2r + r = 1/10', 'r = 1/30 ⇒ Nitti 30 days', 'Navya = 2r = 1/15', 'Answer: <b>15 days</b>']}},
 {id:'w4', topic:'work', src:'Book', q:'A takes 30 days; C is thrice as good as A; A is twice as good as B. How long do A, B, C take together?', tpl:T2.together, p:{w:[{n:'A', d:30, s:1}, {n:'B', d:60, s:1}, {n:'C', d:10, s:1}]}},
 {id:'w5', topic:'work', src:'Book', q:'X takes 60 days, Y 40 days. They start together; X leaves 10 days before the work ends. Total time?', tpl:T2.custom, p:{given:['X 60, Y 40', 'X stops at T − 10'], find:'T', unit:'days', ans:28, ansText:'28 days', steps:['X works T − 10 days, Y works T days', '(T − 10)/60 + T/40 = 1', '× 120: 2T − 20 + 3T = 120', 'Answer: <b>T = 28 days</b>']}},
 {id:'w6', topic:'work', src:'Book', q:'100 people plan 40 days. After some days 40 leave and the work is 10 days late. After how many days did they leave?', tpl:T2.custom, p:{given:['work = 4000 person-days', 'actual 50 days'], find:'d', unit:'days', ans:25, ansText:'25 days', steps:['100d + 60(50 − d) = 4000', '40d = 1000', 'Answer: <b>after 25 days</b>']}},
 {id:'w7', topic:'work', src:'Book', q:'Efficiencies of x, y, z are 3 : 2 : 6; together they take 2 h. How long does x alone take?', tpl:T2.custom, p:{given:['3k + 2k + 6k = ½'], find:'x alone', unit:'h', ans:22 / 3, ansText:'22/3 h = 7 h 20 min', steps:['Together rate 1/2 per hour ⇒ 11k = 1/2 ⇒ k = 1/22', 'x\'s rate = 3/22', 'Answer: <b>22/3 h</b> (y 11 h, z 11/3 h)']}},
 {id:'w8', topic:'work', src:'Book', q:'A is 3 times as efficient as B and takes 30 days less. How long do they take together?', tpl:T2.custom, p:{given:['B = 3a, A = a', '3a − a = 30'], find:'together', unit:'days', ans:45 / 4, ansText:'45/4 = 11¼ days', steps:['a = 15 ⇒ A 15 days, B 45 days', '1/15 + 1/45 = 4/45', 'Answer: <b>45/4 = 11¼ days</b>']}},
 {id:'w9', topic:'work', src:'Book', q:'Machine P is 40% more efficient than Q. P makes 100 bags in 30 h. How long do P and Q take together for 100 bags?', tpl:T2.custom, p:{given:['P = 100/30 bags/h', 'P = 1.4 Q'], find:'time', unit:'h', ans:17.5, ansText:'17.5 h', steps:['P = 10/3 bags/h; Q = (10/3)/1.4 = 50/21', 'Together = 70/21 + 50/21 = 40/7 bags/h', '100 ÷ 40/7', 'Answer: <b>17.5 h</b>']}},
 {id:'w10', topic:'work', src:'MCQ Q1', q:'80 labourers working 7 h/day finish in 18 days. How many are needed at 6 h/day to finish in 30 days?', tpl:T2.custom, p:{given:['M₁D₁H₁ = M₂D₂H₂'], find:'M₂', ans:56, ansText:'56', steps:['80 × 7 × 18 = M × 6 × 30', 'M = 10080/180', 'Answer: <b>56</b>']}},
 {id:'w11', topic:'work', src:'MCQ', q:'95 men have food for 200 days. After 5 days, 30 leave. How long does the rest of the food last?', tpl:T2.custom, p:{given:['men × days = constant'], find:'days', unit:'days', ans:285, ansText:'285 days', steps:['Food left = 95 × 195 man-days', '65 men: D = 95 × 195/65', 'Answer: <b>285 days</b>']}},
 {id:'w12', topic:'work', src:'MCQ', q:'A job was planned for 9 days. 6 men were absent, so the rest took 15 days. How many men were there?', tpl:T2.custom, p:{given:['9x = 15(x − 6)'], find:'x', ans:15, ansText:'15', steps:['9x = 15x − 90', '6x = 90', 'Answer: <b>15 men</b>']}},
 {id:'w13', topic:'work', src:'MCQ', q:'A takes 18 days, B 15 days. B works 10 days and leaves. How long does A take to finish?', tpl:T2.custom, p:{given:['B did 10/15'], find:'A\'s days', unit:'days', ans:6, ansText:'6 days', steps:['B finishes 10/15 = 2/3', 'Left: 1/3 of the work', '1/3 × 18', 'Answer: <b>6 days</b>']}},
 {id:'w14', topic:'work', src:'MCQ', q:'A 24, B 9, C 12 days. B and C work 3 days and leave. How long does A take to finish?', tpl:T2.custom, p:{given:['B + C for 3 days'], find:'A\'s days', unit:'days', ans:10, ansText:'10 days', steps:['3(1/9 + 1/12) = 3 × 7/36 = 7/12', 'Left 5/12', '5/12 × 24', 'Answer: <b>10 days</b>']}},
 {id:'w15', topic:'work', src:'MCQ', q:'3/5 of a cistern fills in 1 minute. How many seconds to fill the rest?', tpl:T2.custom, p:{given:['3/5 in 60 s'], find:'seconds', unit:'s', ans:40, ansText:'40 s', steps:['Rest = 2/5', 'Time = (2/5) ÷ (3/5) × 60 = 2/3 × 60', 'Answer: <b>40 s</b>']}},
 {id:'w16', topic:'work', src:'Practice Q24', q:'A + B take 6 days, A + C 10 days, A + B + C 4 days. How long do B and C take together?', tpl:T2.custom, p:{given:['A+B = 1/6', 'A+C = 1/10', 'A+B+C = 1/4'], find:'B + C', unit:'days', ans:30 / 7, ansText:'30/7 days', steps:['C = 1/4 − 1/6 = 1/12', 'B = 1/4 − 1/10 = 3/20', 'B + C = 3/20 + 1/12 = 14/60 = 7/30', 'Answer: <b>30/7 days</b>']}},
 {id:'w17', topic:'work', src:'Book', q:'A (20 days) and B (40 days) take a job for ₹450; with C it is done in 8 days. What is C\'s share (₹)?', tpl:T2.custom, p:{given:['8 days'], find:'C\'s share', unit:'₹', ans:180, ansText:'₹180', steps:['In 8 days A does 8/20 = 2/5, B does 8/40 = 1/5', 'C does 1 − 3/5 = 2/5', 'Wages ∝ work: 450 × 2/5', 'Answer: <b>₹180</b>']}},
 {id:'w18', topic:'work', src:'Book', q:'A fund pays Team A for 21 days or Team B for 28 days. For how long does it pay both together?', tpl:T2.together, p:{w:[{n:'Team A', d:21, s:1}, {n:'Team B', d:28, s:1}]}},
 {id:'w19', topic:'work', src:'Self-check', q:'A pipe fills a tank in 6 h; a leak empties it in 9 h. How long to fill with both open?', tpl:T2.together, p:{w:[{n:'Pipe', d:6, s:1}, {n:'Leak', d:9, s:-1}], unit:'hours'}},
 {id:'w20', topic:'work', src:'Self-check', q:'A takes 12 days, B 18 days. Together?', tpl:T2.together, p:{w:[{n:'A', d:12, s:1}, {n:'B', d:18, s:1}]}},
 {id:'s1', topic:'sdt', src:'Book', q:'An insect goes A → C (A–B 5 cm, B–C 2 cm) and back to B in 6 s. Speed (cm/s)?', tpl:T2.custom, p:{given:['A→C 7 cm', 'C→B 2 cm', '6 s'], find:'speed', unit:'cm/s', ans:1.5, ansText:'1.5 cm/s', steps:['Distance = 7 + 2 = 9 cm', 'Speed = 9/6', 'Answer: <b>1.5 cm/s</b>']}},
 {id:'s2', topic:'sdt', src:'Book', q:'A car\'s speed rises from 40 to 60 km/h. Time saved on 120 km (hours)?', tpl:T2.custom, p:{given:['120 km'], find:'time saved', unit:'h', ans:1, ansText:'1 h', steps:['Old time 120/40 = 3 h', 'New time 120/60 = 2 h', 'Answer: <b>1 hour</b>']}},
 {id:'s3', topic:'sdt', src:'Book', q:'Going at 30 km/h and returning at 120 km/h takes 5 h in all. One-way distance?', tpl:T2.custom, p:{given:['d/30 + d/120 = 5'], find:'d', unit:'km', ans:120, ansText:'120 km', steps:['LCD 120: 4d/120 + d/120 = 5', '5d = 600', 'Answer: <b>120 km</b> (average speed 240/5 = 48 = 2·30·120/150 ✓)']}},
 {id:'s4', topic:'sdt', src:'Book', q:'In fog a train runs at 7/11 of its speed and takes 44 h. Usual time?', tpl:T2.custom, p:{given:['speed × 7/11'], find:'usual time', unit:'h', ans:28, ansText:'28 h', steps:['Same distance ⇒ time ∝ 1/speed', 'Slower time = usual × 11/7 = 44', 'Usual = 44 × 7/11', 'Answer: <b>28 hours</b>']}},
 {id:'s5', topic:'sdt', src:'Book', q:'7201 equally spaced poles stand along 360 km. Gap between poles (m)?', tpl:T2.custom, p:{given:['7201 poles'], find:'gap', unit:'m', ans:50, ansText:'50 m', steps:['7201 poles ⇒ 7200 gaps', '360 000 m ÷ 7200', 'Answer: <b>50 m</b>']}},
 {id:'s6', topic:'sdt', src:'Book', q:'A boy walks A → B at 4 km/h and back at 6 km/h in 5 h total. Find AB.', tpl:T2.custom, p:{given:['d/4 + d/6 = 5'], find:'AB', unit:'km', ans:12, ansText:'12 km', steps:['5d/12 = 5', 'Answer: <b>12 km</b>']}},
 {id:'s7', topic:'sdt', src:'MCQ', q:'A man covers a distance in 30 h. Reducing his speed by 1/15, he covers 10 km less in the same time. His speed?', tpl:T2.custom, p:{given:['30 h', 'loss = 10 km'], find:'speed', unit:'km/h', ans:5, ansText:'5 km/h', steps:['Lost speed s/15 for 30 h ⇒ 2s km less', '2s = 10', 'Answer: <b>5 km/h</b>']}},
 {id:'s8', topic:'sdt', src:'MCQ', q:'A distance takes 8 h; with 4 km/h more it takes 7½ h. Distance?', tpl:T2.custom, p:{given:['8s = 7.5(s + 4)'], find:'distance', unit:'km', ans:480, ansText:'480 km', steps:['0.5s = 30 ⇒ s = 60', '8 × 60', 'Answer: <b>480 km</b>']}},
 {id:'s9', topic:'sdt', src:'MCQ', q:'A thief 200 m ahead runs at 10 km/h; a policeman chases at 11 km/h. Gap after 6 min (m)?', tpl:T2.custom, p:{given:['relative 1 km/h', '6 min'], find:'gap', unit:'m', ans:100, ansText:'100 m', steps:['Same direction ⇒ relative speed 11 − 10 = 1 km/h', 'In 6 min = 1/10 h: 0.1 km = 100 m closer', '200 − 100', 'Answer: <b>100 m</b>']}},
 {id:'s10', topic:'sdt', src:'MCQ', q:'A train passes men walking at 4.5 and 5.4 km/h (same direction) in 8.4 s and 8.5 s. Train speed?', tpl:T2.custom, p:{given:['length same'], find:'v', unit:'km/h', ans:81, ansText:'81 km/h', steps:['(v − 4.5) × 8.4 = (v − 5.4) × 8.5', '8.5 × 5.4 − 8.4 × 4.5 = 0.1v ⇒ 45.9 − 37.8 = 0.1v', 'Answer: <b>81 km/h</b>']}},
 {id:'s11', topic:'sdt', src:'MCQ', q:'A and B are 110 km apart. A train leaves A at 7 am at 20 km/h; another leaves B at 8 am at 25 km/h. When do they meet?', tpl:T2.custom, p:{given:['head start 1 h'], find:'time', ph:'e.g. 10 am', ans:NaN, check:chkTime(10, 0), ansText:'10 am', steps:['By 8 am the first covers 20 km ⇒ gap 90 km', 'Closing speed 20 + 25 = 45 km/h ⇒ 2 h', 'Answer: <b>10 am</b>']}},
 {id:'s12', topic:'sdt', src:'MCQ', q:'After meeting, two trains take 9 h and 16 h to reach their destinations. Ratio S₁ : S₂ (as a fraction)?', tpl:T2.custom, p:{given:['t₁ = 9, t₂ = 16'], find:'S₁/S₂', ph:'a/b', ans:4 / 3, ansText:'4 : 3', steps:['S₁ : S₂ = √t₂ : √t₁', '√16 : √9', 'Answer: <b>4 : 3</b>']}},
 {id:'s13', topic:'sdt', src:'Book', q:'Trains of 150 m and 200 m run at 72 and 54 km/h in the same direction. Time to pass (s)?', tpl:T2.train, p:{L1:150, v1:72, L2:200, v2:54, dir:'same', obj:'train'}},
 {id:'s14', topic:'sdt', src:'Book', q:'A car (70 km/h) and a bike (35 km/h) start from opposite ends of 210 km. After how many hours do they meet?', tpl:T2.meet, p:{D:210, a:70, b:35}},
 {id:'s15', topic:'sdt', src:'Self-check', q:'Convert 54 km/h to m/s.', tpl:T2.custom, p:{given:['× 5/18'], find:'m/s', unit:'m/s', ans:15, ansText:'15 m/s', steps:['54 × 5/18 = 3 × 5', 'Answer: <b>15 m/s</b>']}},
 {id:'s16', topic:'sdt', src:'Self-check', q:'Average speed for equal distances at 40 and 60 km/h?', tpl:T2.avg, p:{a:40, b:60}},
 {id:'s17', topic:'sdt', src:'Self-check', q:'A 120 m train at 36 km/h crosses a 180 m platform. Time (s)?', tpl:T2.train, p:{L1:120, v1:36, L2:180, v2:0, dir:'same', obj:'platform'}},
 {id:'p1', topic:'seat', src:'Book Ex 8 (key error)', q:'Five children sit in a row. Riya is at the extreme left and Kavya is next to her. Shiva is next to Priya but not Diya. Diya is not next to Kavya. Who are Shiva\'s neighbours? (Try it in the Seating tab.)', tpl:T2.custom, p:{given:['5 clues'], find:'neighbours of Shiva', ph:'e.g. A, B', ans:NaN, check:chkNames(['Kavya', 'Priya']), ansText:'Kavya and Priya', steps:['Riya 1, Kavya 2. Diya cannot be 3 (next to Kavya)', 'Diya at 4 would leave seats 3 and 5 for Shiva and Priya, which are not adjacent ✗', 'So Diya 5; Shiva not next to Diya ⇒ Shiva 3, Priya 4', 'Riya, Kavya, Shiva, Priya, Diya', 'Answer: <b>Kavya and Priya</b> (the book says Priya and Diya, which breaks its own clue)']}},
 {id:'p2', topic:'seat', src:'Book', q:'Photo of 5 cousins on a bench: Siya is left of Rani and right of Bubbly; Maria is right of Rani; Reet is between Rani and Maria. Who is in the middle?', tpl:T2.custom, p:{given:['4 clues'], find:'middle', ph:'name', ans:NaN, check:chkNames(['Rani']), ansText:'Rani', steps:['Bubbly < Siya < Rani; Rani < Reet < Maria', 'Bubbly – Siya – Rani – Reet – Maria', 'Answer: <b>Rani</b> (Reet\'s immediate right: Maria)']}},
 {id:'p3', topic:'seat', src:'Book', q:'7 AC brands in a row: Voltas is at one end and 3rd to the left of Lloyd; Whirlpool is 4th to the right of Voltas; LG is immediately right of Whirlpool; Hitachi is between Lloyd and Samsung. Which brand is at the extreme right?', tpl:T2.custom, p:{given:['Voltas, Samsung, Hitachi, Lloyd, Whirlpool, LG, Deccan'], find:'extreme right', ph:'name', ans:NaN, check:chkNames(['Deccan']), ansText:'Deccan', steps:['Voltas must be at the left end (from the right end, "3rd to the left" works but "4th to the right" would fall off)', 'Voltas 1, Lloyd 4, Whirlpool 5, LG 6', 'Hitachi between Lloyd and Samsung ⇒ Hitachi 3, Samsung 2', 'The only brand left, Deccan, takes 7', 'Answer: <b>Deccan</b> (between Hitachi and Whirlpool: Lloyd)']}},
 {id:'p4', topic:'seat', src:'Book', q:'Five friends face a wall: Black is in the middle; Yellow and Red are not at the ends; Red is not to the left of Black; Violet is at the extreme right. Who is 4th from the right?', tpl:T2.custom, p:{given:['Grey, Yellow, Black, Red, Violet'], find:'4th from right', ph:'name', ans:NaN, check:chkNames(['Yellow']), ansText:'Yellow', steps:['Black 3, Violet 5', 'Red not at an end, right of Black ⇒ 4', 'Yellow not at an end ⇒ 2; Grey 1', 'Grey, Yellow, Black, Red, Violet', 'Answer: <b>Yellow</b>']}},
 {id:'p5', topic:'seat', src:'Book', q:'Six people sit in a circle facing the centre: S is immediately left of T; P is immediately left of S; U is next to T; R is second to the right of U. Who are Q\'s neighbours?', tpl:T2.custom, p:{given:['facing centre ⇒ left = clockwise'], find:'neighbours of Q', ph:'e.g. A, B', ans:NaN, check:chkNames(['R', 'U']), ansText:'R and U', steps:['Put T anywhere. Left = clockwise: S next clockwise, then P', 'U next to T: the other side (anticlockwise)', 'R is 2 places to the right (anticlockwise) of U', 'Clockwise: T, S, P, R, Q, U', 'Answer: <b>R and U</b> (between S and R: P)']}},
 {id:'p6', topic:'seat', src:'Case study', q:'Board meeting round a table, facing centre: D-I is immediately right of D-II; Chairman is not next to VC; D-I is equidistant from CEO and CFO; VC is immediately right of CEO. Who sits opposite the VC?', tpl:T2.custom, p:{given:['6 people'], find:'opposite VC', ph:'name', ans:NaN, check:v => /d\s*-?\s*(i|1)\b|director\s*(i|1)\b/i.test(String(v)) && !/ii|2/i.test(String(v)) ? 'ok' : (String(v).trim() ? 'no' : 'blank'), ansText:'Director I', steps:['Place D-II; D-I is immediately to its right (anticlockwise)', 'CEO and CFO are 2 seats from D-I on either side', 'VC immediately right of CEO ⇒ CEO is the one 2 places clockwise of D-II…', 'Clockwise: D-II, CFO, VC, CEO, Chairman, D-I', 'Answer: <b>Director I</b>']}},
 {id:'p7', topic:'seat', src:'Book', q:'Doctors: Aggarwal 1–5 pm Mon, Wed, Sun; Chabbra 11 am–3 pm Tue, Wed, Fri, Sun; Roy 10 am–1 pm Tue, Thu and 3–5 pm Fri, Sat, Sun. On which day can you meet Chabbra and Roy together?', tpl:T2.custom, p:{given:['three timetables'], find:'day', ph:'e.g. Monday', ans:NaN, check:chkDay(2), ansText:'Tuesday (11 am – 1 pm)', steps:['Days both come: Tue, Fri, Sun', 'Tue: 11–3 ∩ 10–1 = 11–1 ✓; Fri/Sun: 11–3 ∩ 3–5 = only the instant 3 pm', 'Answer: <b>Tuesday, 11 am – 1 pm</b>']}},
];
const TOPICS2 = {clock:'Clocks', cal:'Calendar', work:'Time & work', sdt:'Speed & distance', seat:'Seating'};

/* ---------- generators ---------- */
const GEN2 = {
  clock(){ if (Math.random() < 0.5){ const H = rnd(1, 12), m = rnd(1, 59); return {q:`Find the angle between the hands at ${H}:${pad2(m)}.`, tpl:T2.angle, p:{H, m}}; }
    const H = rnd(1, 11), A = pick([0, 90, 180, rnd(1, 17) * 5]), what = A === 0 ? 'coincide' : A === 90 ? 'at right angles' : A === 180 ? 'in a straight line, opposite' : `${A}° apart`;
    return {q:`Between ${H} and ${H + 1} o'clock, when ${A === 0 ? 'do the hands coincide' : 'are the hands ' + what}?${timesForAngle(H, A).length > 1 ? ' (Either answer.)' : ''}`, tpl:T2.timeAt, p:{H, A}}; },
  cal(){ if (Math.random() < 0.7){ const Y = rnd(1600, 2200), M = rnd(1, 12), d = rnd(1, mDays(Y)[M - 1]); return {q:`What day of the week is ${d} ${MONF[M - 1]} ${Y}?`, tpl:T2.dow, p:{d, M, Y}}; }
    const day = rnd(0, 6), n = rnd(20, 5000); return {q:`Today is ${DAYS[day]}. What day will it be after ${n} days?`, tpl:T2.after, p:{day, n}}; },
  work(){ const ds = shuffle([4, 5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30]); if (Math.random() < 0.3){ const f = ds[0], l = ds.find(x => x > f); return {q:`A pipe fills a tank in ${f} h; a leak empties it in ${l} h. How long to fill with both open?`, tpl:T2.together, p:{w:[{n:'Pipe', d:f, s:1}, {n:'Leak', d:l, s:-1}], unit:'hours'}}; }
    const k = pick([2, 2, 3]), w = ds.slice(0, k).map((d, i) => ({n:'ABC'[i], d, s:1})); return {q:`${w.map(x => `${x.n} takes ${x.d} days`).join(', ')}. How long working together?`, tpl:T2.together, p:{w}}; },
  sdt(){ const r = Math.random();
    if (r < 0.33){ const [a, b] = pick([[30, 60], [40, 60], [20, 30], [30, 70], [45, 90], [36, 54], [50, 75]]); return {q:`Equal distances are covered at ${a} km/h and ${b} km/h. Average speed?`, tpl:T2.avg, p:{a, b}}; }
    if (r < 0.66){ const L1 = rnd(10, 30) * 10, v1 = pick([36, 54, 72, 90, 108]), kind = pick(['pole', 'platform', 'same', 'opp']);
      if (kind === 'pole') return {q:`A ${L1} m train at ${v1} km/h passes a pole. Time (s)?`, tpl:T2.train, p:{L1, v1, L2:0, v2:0, dir:'same', obj:'a pole'}};
      if (kind === 'platform'){ const L2 = rnd(10, 40) * 10; return {q:`A ${L1} m train at ${v1} km/h crosses a ${L2} m platform. Time (s)?`, tpl:T2.train, p:{L1, v1, L2, v2:0, dir:'same', obj:'platform'}}; }
      const L2 = rnd(10, 30) * 10, v2 = pick([18, 36, 54].filter(x => x < v1)); return {q:`Trains of ${L1} m (${v1} km/h) and ${L2} m (${v2} km/h) run in ${kind === 'opp' ? 'opposite directions' : 'the same direction'}. Time to cross (s)?`, tpl:T2.train, p:{L1, v1, L2, v2, dir:kind, obj:'train'}}; }
    const a = rnd(3, 12) * 5, b = rnd(3, 12) * 5, t = pick([1, 1.5, 2, 2.5, 3, 4]); return {q:`Two cyclists ${a * t + b * t} km apart ride towards each other at ${a} and ${b} km/h. After how many hours do they meet?`, tpl:T2.meet, p:{D:(a + b) * t, a, b}}; },
};
function genEx2(topic){ const g = GEN2[topic](); return buildEx(Object.assign({id:'g' + Date.now().toString(36) + rnd(10, 99), topic, topicLabel:TOPICS2[topic], src:'Random practice'}, g)); }

/* ---------- quiz ---------- */
const AR2 = ['Both true, R explains A', 'Both true, R does not explain A', 'A true, R false', 'A false, R true'];
QZ.bank = [
 {q:'Angle between the hands at 7:15:', opts:['127.5°', '120°', '135°', '112.5°'], a:0, why:'|210 − 82.5| = 127.5°. The hour hand is already ¼ of the way to 8.'},
 {q:'The minute hand gains on the hour hand at:', opts:['5½° per min', '6° per min', '½° per min', '30° per min'], a:0, why:'6 − ½.'},
 {q:'The hands coincide how many times in a day?', opts:['22', '24', '11', '44'], a:0, why:'11 per 12 h.'},
 {q:'Right angles in a day:', opts:['44', '48', '22', '24'], a:0, why:'22 per 12 h.'},
 {q:'Between 5 and 6, the hands are at right angles at:', opts:['43 7/11 min past 5', '43 min past 5', '45 min past 5', '30 min past 5'], a:0, why:'(2/11)(150 + 90) = 480/11. (The book key prints (d).)'},
 {q:'Between 2 and 3, the hands coincide at:', opts:['10 10/11 min past 2', '10 min past 2', '11 min past 2', '12 min past 2'], a:0, why:'(2/11)(60) = 120/11.'},
 {q:'The hour hand turns in 1 minute:', opts:['½°', '6°', '1°', '30°'], a:0, why:'30° per 60 min.'},
 {q:'Angle between the hands at 4:30:', opts:['45°', '60°', '30°', '90°'], a:0, why:'|120 − 165|.'},
 {q:'An ordinary year has how many odd days?', opts:['1', '2', '0', '3'], a:0, why:'365 = 52 × 7 + 1.'},
 {q:'Which is NOT a leap year?', opts:['1900', '2000', '1600', '2024'], a:0, why:'A century year must be divisible by 400.'},
 {q:'Odd days in 400 years:', opts:['0', '5', '1', '3'], a:0, why:'20 + 1 = 21 = 3 weeks.'},
 {q:'The last day of a century can NOT be:', opts:['Tuesday', 'Monday', 'Friday', 'Sunday'], a:0, why:'Only Mon, Wed, Fri, Sun (5-3-1-0).'},
 {q:'15 August 1947 was a:', opts:['Friday', 'Thursday', 'Saturday', 'Monday'], a:0, why:'0 + 1 + 1 + 2 + 1 = 5.'},
 {q:'Today is Tuesday. After 7706 days it will be:', opts:['Monday', 'Tuesday', 'Wednesday', 'Sunday'], a:0, why:'7706 = 7 × 1100 + 6.'},
 {q:'11 Jan 1997 was a Sunday. 7 Jan 2000 was a:', opts:['Saturday', 'Sunday', 'Tuesday', 'Wednesday'], a:0, why:'+3 then −4.'},
 {q:'A in 4 days, B in 5 days. Together:', opts:['20/9 days', '9 days', '4.5 days', '1/9 day'], a:0, why:'Product ÷ sum.'},
 {q:'"P is 40% more efficient than Q" means:', opts:['P\'s rate = 1.4 × Q\'s rate', 'P\'s time = 0.6 × Q\'s time', 'P\'s time = 1.4 × Q\'s time', 'P\'s rate = 0.4 × Q\'s rate'], a:0, why:'Time ÷ 1.4, not × 0.6.'},
 {q:'A pipe fills in 6 h, a leak empties in 9 h. Both open:', opts:['18 h', '3.6 h', '15 h', '3 h'], a:0, why:'1/6 − 1/9 = 1/18.'},
 {q:'95 men have food for 200 days; after 5 days 30 leave. Food lasts:', opts:['285 days', '195 days', '300 days', '260 days'], a:0, why:'95 × 195 = 65 × D.'},
 {q:'72 km/h in m/s:', opts:['20', '25', '259.2', '7.2'], a:0, why:'× 5/18.'},
 {q:'Average speed at 30 km/h out and 120 km/h back:', opts:['48 km/h', '75 km/h', '60 km/h', '45 km/h'], a:0, why:'2ab/(a + b).'},
 {q:'After meeting, trains take 9 h and 16 h. S₁ : S₂ =', opts:['4 : 3', '3 : 4', '16 : 9', '9 : 16'], a:0, why:'√t₂ : √t₁.'},
 {q:'A train passing a pole covers:', opts:['its own length', 'its length + pole', 'twice its length', 'nothing'], a:0, why:'A pole has (almost) no length.'},
 {q:'Facing the centre of a circle, "to the left" is:', opts:['clockwise', 'anticlockwise', 'opposite', 'depends on the person'], a:0, why:'Facing outwards it reverses.'},
 {q:'In a photograph, the person on YOUR left is on the photographed person\'s:', opts:['right', 'left', 'front', 'back'], a:0, why:'They face you.'},
 {type:'Assertion–Reason', q:'<b>A:</b> At 3:15 the hands do not coincide. <b>R:</b> The hour hand moves ½° every minute.', opts:AR2, a:0, why:'At 3:15 the hour hand is at 97.5°, the minute hand at 90°.'},
 {type:'Assertion–Reason', q:'<b>A:</b> 2100 will be a leap year. <b>R:</b> A year divisible by 4 is a leap year.', opts:AR2, a:3, why:'Century years need ÷ 400.'},
 {type:'Assertion–Reason', q:'<b>A:</b> Average speed for 40 and 60 km/h over equal distances is 48 km/h. <b>R:</b> Average speed = total distance / total time.', opts:AR2, a:0, why:'2·40·60/100 = 48.'},
 {type:'Assertion–Reason', q:'<b>A:</b> If A does a job in 10 days and B in 15, together they take 25 days. <b>R:</b> Rates (work per day) add, not times.', opts:AR2, a:3, why:'Together = 6 days.'},
];

/* ---------- which-formula trainer ---------- */
const WOPTS = ['Product ÷ sum', 'Subtract rates', 'M₁D₁H₁ = M₂D₂H₂', 'Relative speed a + b', 'Relative speed a − b', '2ab/(a + b)', 'Odd days', '|30H − 5.5m|'];
const WITEMS = [
 ['A does a job in 12 days, B in 15. Together?', 0, 'Two rates add: 12 × 15/27.'], ['A tap fills in 6 h, an outlet empties in 10 h. Both open?', 1, 'Outlet is negative work.'], ['40 men, 8 h/day, 15 days; how many men for 10 days at 6 h/day?', 2, 'Man-hours are constant.'],
 ['Two trains approach each other; when do they meet?', 3, 'Opposite directions: speeds add.'], ['A policeman chases a thief; how fast does the gap close?', 4, 'Same direction: subtract.'], ['Go at 40, return at 60. Average speed?', 5, 'Equal distances.'],
 ['What day was 2 October 1869?', 6, 'Count odd days.'], ['Angle between the hands at 9:20?', 7, '|270 − 110| = 160°.'], ['A fund pays X for 20 days, Y for 30 days. Both?', 0, 'Same structure as two workers: 12 days.'],
 ['A faster train overtakes a slower one; time to pass?', 4, 'Same direction ⇒ subtract, distance = both lengths.'], ['A car and a bike start from opposite ends of a road.', 3, 'Towards each other.'], ['Food for 120 men for 30 days; 20 more join.', 2, 'Men × days constant.'],
 ['Day of the week 100 days after Monday?', 6, '100 mod 7 = 2 ⇒ Wednesday.'], ['When between 7 and 8 are the hands together?', 7, 'Set θ = 0: m = 420/11.'], ['A fills in 10 h, but with a leak takes 12 h. Leak alone?', 1, '1/10 − 1/12 = 1/60 ⇒ 60 h.'],
];
let WI = 0, WS = {right:0, done:0, streak:0}, WO = [];

/* ---------- seating puzzles ---------- */
const adj = (a, b) => Math.abs(a - b) === 1;
const PZ = [
 {id:'kids', title:'Book Ex 8: five children in a row', kind:'line', names:['Riya', 'Kavya', 'Shiva', 'Priya', 'Diya'], note:'Left/right as you look at the row.',
  clues:[['Riya is at the extreme left', ['Riya'], P => P.Riya === 0], ['Kavya is next to Riya', ['Kavya', 'Riya'], P => adj(P.Kavya, P.Riya)], ['Shiva is next to Priya', ['Shiva', 'Priya'], P => adj(P.Shiva, P.Priya)], ['Shiva is NOT next to Diya', ['Shiva', 'Diya'], P => !adj(P.Shiva, P.Diya)], ['Diya is NOT next to Kavya', ['Diya', 'Kavya'], P => !adj(P.Diya, P.Kavya)]],
  sol:['Riya', 'Kavya', 'Shiva', 'Priya', 'Diya'], ask:'Shiva\'s neighbours: Kavya and Priya.'},
 {id:'photo', title:'Cousins in a photo', kind:'line', names:['Bubbly', 'Siya', 'Rani', 'Reet', 'Maria'], note:'Left/right as seen in the photo.',
  clues:[['Siya is to the left of Rani', ['Siya', 'Rani'], P => P.Siya < P.Rani], ['Siya is to the right of Bubbly', ['Siya', 'Bubbly'], P => P.Siya > P.Bubbly], ['Maria is to the right of Rani', ['Maria', 'Rani'], P => P.Maria > P.Rani], ['Reet is between Rani and Maria', ['Reet', 'Rani', 'Maria'], P => P.Reet > Math.min(P.Rani, P.Maria) && P.Reet < Math.max(P.Rani, P.Maria)]],
  sol:['Bubbly', 'Siya', 'Rani', 'Reet', 'Maria'], ask:'Middle: Rani. Immediate right of Reet: Maria.'},
 {id:'ac', title:'Seven AC brands', kind:'line', names:['Voltas', 'Samsung', 'Hitachi', 'Lloyd', 'Whirlpool', 'LG', 'Deccan'], note:'Left/right as you look.',
  clues:[['Voltas is at one end', ['Voltas'], P => P.Voltas === 0 || P.Voltas === 6], ['Voltas is 3rd to the left of Lloyd', ['Voltas', 'Lloyd'], P => P.Lloyd - P.Voltas === 3], ['Whirlpool is 4th to the right of Voltas', ['Whirlpool', 'Voltas'], P => P.Whirlpool - P.Voltas === 4], ['LG is immediately right of Whirlpool', ['LG', 'Whirlpool'], P => P.LG - P.Whirlpool === 1], ['Hitachi is between (next to both) Lloyd and Samsung', ['Hitachi', 'Lloyd', 'Samsung'], P => adj(P.Hitachi, P.Lloyd) && adj(P.Hitachi, P.Samsung)]],
  sol:['Voltas', 'Samsung', 'Hitachi', 'Lloyd', 'Whirlpool', 'LG', 'Deccan'], ask:'Extreme right: Deccan. Between Hitachi and Whirlpool: Lloyd.'},
 {id:'wall', title:'Five friends facing a wall', kind:'line', names:['Grey', 'Yellow', 'Black', 'Red', 'Violet'], note:'They face away from you, so their left is your left.',
  clues:[['Black is in the middle', ['Black'], P => P.Black === 2], ['Yellow is not at an end', ['Yellow'], P => P.Yellow > 0 && P.Yellow < 4], ['Red is not at an end', ['Red'], P => P.Red > 0 && P.Red < 4], ['Red is not to the left of Black', ['Red', 'Black'], P => P.Red > P.Black], ['Violet is at the extreme right', ['Violet'], P => P.Violet === 4]],
  sol:['Grey', 'Yellow', 'Black', 'Red', 'Violet'], ask:'4th from the right: Yellow. Extreme left: Grey.'},
 {id:'circ', title:'Six in a circle, facing the centre', kind:'circle', names:['T', 'S', 'P', 'R', 'Q', 'U'], note:'Facing the centre: LEFT = clockwise, RIGHT = anticlockwise.',
  clues:[['S is immediately left of T', ['S', 'T'], P => cw(P.S, P.T) === 1], ['P is immediately left of S', ['P', 'S'], P => cw(P.P, P.S) === 1], ['U is an immediate neighbour of T', ['U', 'T'], P => cw(P.U, P.T) === 1 || cw(P.T, P.U) === 1], ['R is second to the right of U', ['R', 'U'], P => cw(P.U, P.R) === 2]],
  sol:['T', 'S', 'P', 'R', 'Q', 'U'], ask:'Q\'s neighbours: R and U. Between S and R: P.'},
 {id:'board', title:'Board meeting (case study)', kind:'circle', names:['D-I', 'D-II', 'Chairman', 'VC', 'CEO', 'CFO'], note:'Facing the centre: LEFT = clockwise, RIGHT = anticlockwise.',
  clues:[['D-I is immediately right of D-II', ['D-I', 'D-II'], P => cw(P['D-II'], P['D-I']) === 1], ['Chairman is not next to VC', ['Chairman', 'VC'], P => cw(P.Chairman, P.VC) !== 1 && cw(P.VC, P.Chairman) !== 1], ['D-I is equidistant from CEO and CFO', ['D-I', 'CEO', 'CFO'], P => dist6(P['D-I'], P.CEO) === dist6(P['D-I'], P.CFO)], ['VC is immediately right of CEO', ['VC', 'CEO'], P => cw(P.CEO, P.VC) === 1]],
  sol:['D-II', 'CFO', 'VC', 'CEO', 'Chairman', 'D-I'], ask:'Opposite VC: Director I.'},
];
let CUR = {pz:0, seats:[], pick:null}, cwN = 6;
function cw(a, b){ return ((a - b) % cwN + cwN) % cwN; }   // how many places clockwise a is from b
function dist6(a, b){ const d = cw(a, b); return Math.min(d, cwN - d); }

/* ================= renderers ================= */
const RD = LAB.render, AD = LAB.after;
RD.start = () => `
 <section class="panel"><div class="eyebrow">Chapter 2 · Unit I Numbers, Quantification &amp; Numerical Applications</div>
  <h2>Numbers in day-to-day life</h2>
  <p class="big-idea"><b>The big idea:</b> almost every question in this chapter is about a <b>rate</b>. Clock hands turn at fixed rates (6° and ½° a minute); days advance one "odd day" a year; workers and pipes do a fraction of a job per day; vehicles cover distance per hour. Find the rates, then add or subtract them. Seating puzzles are pure logic: draw the frame, place the sure clue first.</p>
  <div class="map">
   <button class="mapcard" data-go="clock"><span class="q">Clock lab</span><span class="t">Set any time, see both hands and the angle; solve "when is the angle A?"</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="cal"><span class="q">Calendar lab</span><span class="t">Any date → odd-day table → day of the week, with the month printed.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="work"><span class="q">Work &amp; pipes</span><span class="t">Add workers and leaks; the LCM-units method and a filling tank.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="sdt"><span class="q">Speed lab</span><span class="t">Meeting and chasing on a track; trains crossing; average-speed trap.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="seat"><span class="q">Seating puzzles</span><span class="t">Place people, watch each clue turn green or red.</span><span class="go">Open →</span></button>
   <button class="mapcard" data-go="ex"><span class="q">Worked examples</span><span class="t">${EX2.length} book questions + random practice.</span><span class="go">Open →</span></button>
  </div></section>
 <section class="panel"><h3>Answer formats in this lab</h3>
  <ol class="steps"><li>Clock times: minutes past the hour, as a mixed number: <code>25 5/11</code> (or <code>280/11</code>, or <code>25.45</code>).</li><li>Days: <code>Friday</code> or <code>Fri</code>. Times of day: <code>9:45 am</code>. Names: <code>Kavya, Priya</code>.</li><li>Write the formula first, then substitute. CBSE gives a mark for the method.</li></ol></section>`;

function clockSVG(H, m, sz = 260){
  const c = sz / 2, R = c - 14, hA = (30 * (H % 12) + m / 2) * Math.PI / 180, mA = 6 * m * Math.PI / 180, P = (a, r) => [c + r * Math.sin(a), c - r * Math.cos(a)];
  let g = `<circle cx="${c}" cy="${c}" r="${R}" style="fill:var(--paper);stroke:var(--ink);stroke-width:2"/>`;
  for (let i = 0; i < 60; i++){ const a = i * 6 * Math.PI / 180, [x1, y1] = P(a, R), [x2, y2] = P(a, R - (i % 5 ? 5 : 10)); g += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" style="stroke:var(--muted);stroke-width:${i % 5 ? 1 : 2}"/>`; }
  for (let i = 1; i <= 12; i++){ const [x, y] = P(i * 30 * Math.PI / 180, R - 24); g += `<text x="${x}" y="${y + 5}" text-anchor="middle" style="font-size:14px;fill:var(--ink)">${i}</text>`; }
  let a1 = hA, a2 = mA; let d = ((a2 - a1) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI); if (d > Math.PI){ [a1, a2] = [a2, a1]; d = 2 * Math.PI - d; }
  const r0 = R * 0.38, [sx, sy] = P(a1, r0), [ex, ey] = P(a1 + d, r0);
  if (d > 0.001) g += `<path d="M${c},${c} L${sx},${sy} A${r0},${r0} 0 0 1 ${ex},${ey} Z" style="fill:color-mix(in srgb,var(--a2) 30%,transparent);stroke:var(--a2)"/>`;
  const [hx, hy] = P(hA, R * 0.52), [mx, my] = P(mA, R * 0.82);
  g += `<line x1="${c}" y1="${c}" x2="${hx}" y2="${hy}" style="stroke:var(--ink);stroke-width:6;stroke-linecap:round"/><line x1="${c}" y1="${c}" x2="${mx}" y2="${my}" style="stroke:var(--accent);stroke-width:3.5;stroke-linecap:round"/><circle cx="${c}" cy="${c}" r="5" style="fill:var(--ink)"/>`;
  return `<svg viewBox="0 0 ${sz} ${sz}" width="${sz}" height="${sz}" style="max-width:100%" role="img" aria-label="clock showing ${H}:${pad2(Math.floor(m))}">${g}</svg>`;
}
RD.clock = () => `
 <section class="panel"><h2>Clock lab: angle between the hands</h2>
  <p class="big-idea"><b>Big idea:</b> the hour hand moves 30° an hour = <b>½° a minute</b>; the minute hand moves <b>6° a minute</b>. So at H:m the hour hand is at 30H + m/2 and the minute hand at 6m, giving <b>θ = |30H − 5½m|</b> (take 360 − θ if it is over 180°).</p>
  <div class="grid2"><div style="text-align:center"><div id="ckSvg"></div></div>
   <div><div class="ctrl"><label>Hour H <input type="number" id="ckH" value="7" min="1" max="12" style="width:70px"></label><label>Minute m <input type="number" id="ckM" value="15" min="0" max="59" step="0.5" style="width:80px"></label></div>
    <input type="range" id="ckR" min="0" max="59.5" step="0.5" value="15" style="width:100%" aria-label="minutes"><div class="actions"><button class="btn small" id="ckPlay">▶ Sweep the hour</button></div><div id="ckOut"></div></div></div></section>
 <section class="panel"><h2>Reverse: when is the angle A?</h2>
  <p class="note">The minute hand starts 30H degrees behind and gains 5½° a minute. Setting 30H − 5½m = ±A gives <b>m = (2/11)(30H ± A)</b>; keep the answers with 0 ≤ m &lt; 60.</p>
  <div class="ctrl"><label>Between H = <input type="number" id="rvH" value="4" min="1" max="12" style="width:70px"></label><label>and H + 1; angle A = <input type="number" id="rvA" value="20" min="0" max="180" style="width:80px">°</label></div>
  <div class="actions"><span class="lbl">Quick:</span><button class="btn small" data-a="0">coincide (0°)</button><button class="btn small" data-a="90">right angle</button><button class="btn small" data-a="180">straight, opposite</button></div><div id="rvOut"></div></section>
 <section class="panel"><h3>The 11 meetings in 12 hours (every 65 5/11 min)</h3>${table(['#', 'Exact time', 'h:m:s'], Array.from({length:11}, (_, k) => { const h = Math.floor(720 * k / 660), mn = 720 * k - 660 * h; return [k + 1, `${h || 12} h ${mixS(mn, 11)} min`, hms(h || 12, mn / 11)]; }), {firstTxt:true})}
  <p class="trap"><b>Traps:</b> the hour hand is NOT on 7 at 7:15; there are 22 meetings a day, not 24; give the smaller angle; look for the second answer (±A).</p></section>`;
AD.clock = () => {
  const draw = () => { const H = Math.min(12, Math.max(1, Math.round(+$('#ckH').value || 12))), m = Math.min(59.5, Math.max(0, +$('#ckM').value || 0)), raw = Math.abs(30 * (H % 12) - 5.5 * m), a = clockAngle(H, m);
    $('#ckSvg').innerHTML = clockSVG(H, m); $('#ckR').value = m;
    $('#ckOut').innerHTML = `<ol class="steps"><li>Hour hand: 30 × ${H % 12} + ${fmt(m, 1)}/2 = <b>${fmt(30 * (H % 12) + m / 2, 2)}°</b> from 12</li><li>Minute hand: 6 × ${fmt(m, 1)} = <b>${fmt(6 * m, 1)}°</b></li><li>θ = |30H − 5½m| = |${30 * (H % 12)} − ${fmt(5.5 * m, 2)}| = ${fmt(raw, 2)}°${raw > 180 ? ` ⇒ 360 − ${fmt(raw, 2)}` : ''}</li><li class="final">Angle = <b>${fmt(a, 2)}°</b>${a < 0.01 ? ' — the hands coincide!' : Math.abs(a - 90) < 0.01 ? ' — a right angle' : Math.abs(a - 180) < 0.01 ? ' — a straight line' : ''}</li></ol>`; };
  $('#ckH').oninput = draw; $('#ckM').oninput = draw; $('#ckR').oninput = () => { $('#ckM').value = $('#ckR').value; draw(); };
  let timer = null; $('#ckPlay').onclick = () => { if (timer){ clearInterval(timer); timer = null; $('#ckPlay').textContent = '▶ Sweep the hour'; return; } $('#ckPlay').textContent = '■ Stop'; $('#ckM').value = 0;
    timer = setInterval(() => { if (!document.body.contains($('#ckM'))){ clearInterval(timer); return; } let m = +$('#ckM').value + 0.5; if (m > 59.5){ clearInterval(timer); timer = null; $('#ckPlay').textContent = '▶ Sweep the hour'; return; } $('#ckM').value = m; draw(); }, 60); };
  draw();
  const rv = () => { const H = Math.min(12, Math.max(1, Math.round(+$('#rvH').value || 12))), A = Math.min(180, Math.max(0, +$('#rvA').value || 0)), s = timesForAngle(H, A);
    $('#rvOut').innerHTML = `<ol class="steps"><li>30H = ${30 * (H % 12)}° (minute hand's lag at ${H}:00)</li>${s.map(x => `<li>30H ${x.k >= 0 ? '−' : '+'} ${Math.abs(x.k)} ⇒ m = 2 × ${30 * (H % 12) - x.k}/11 = <b>${mixS(x.num, 11)}</b> min ⇒ <b>${hms(H, x.num / 11)}</b> <span class="note">(check: angle ${fmt(clockAngle(H, x.num / 11), 2)}°)</span></li>`).join('')}<li class="final">${s.length ? `${s.length} time(s) between ${H} and ${H % 12 + 1}` : 'No time in this hour'}</li></ol><div class="actions">${s.map(x => `<button class="btn small" data-see="${H},${x.num / 11}">Show ${hms(H, x.num / 11)} on the clock ↑</button>`).join('')}</div>`;
    $$('[data-see]').forEach(b => b.onclick = () => { const [h, m] = b.dataset.see.split(',').map(Number); $('#ckH').value = h; $('#ckM').value = +m.toFixed(4); draw(); $('#ckSvg').scrollIntoView({behavior:'smooth', block:'center'}); }); };
  $('#rvH').oninput = rv; $('#rvA').oninput = rv; $$('[data-a]').forEach(b => b.onclick = () => { $('#rvA').value = b.dataset.a; rv(); }); rv();
};

RD.cal = () => `
 <section class="panel"><h2>Calendar lab: day of the week by odd days</h2>
  <p class="big-idea"><b>Big idea:</b> 365 days = 52 weeks + <b>1 odd day</b> (leap year: 2). Only the odd days move the weekday. Count odd days from 1 Jan 1 AD: 400s give 0; 100 → 5, 200 → 3, 300 → 1; then the leftover years, the completed months and the date. Total mod 7 gives the code: 0 = Sunday … 6 = Saturday.</p>
  <div class="ctrl"><label>Day <input type="number" id="cD" value="15" min="1" max="31" style="width:70px"></label><label>Month <select id="cM">${MONF.map((m, i) => `<option value="${i + 1}" ${i === 7 ? 'selected' : ''}>${m}</option>`).join('')}</select></label><label>Year <input type="number" id="cY" value="1947" min="1" max="9999" style="width:90px"></label></div>
  <div class="actions"><span class="lbl">Book dates:</span>${[[15, 8, 1947], [22, 11, 2025], [21, 9, 2080], [18, 10, 2100], [5, 6, 1999], [26, 1, 1950]].map(([d, m, y]) => `<button class="btn small" data-dt="${d},${m},${y}">${d} ${MON[m - 1]} ${y}</button>`).join('')}</div>
  <div class="grid2"><div id="cSteps"></div><div id="cMonth"></div></div></section>
 <section class="panel"><h3>The tables to remember</h3><div class="grid2">
  ${table(['Month', 'Days', 'Odd'], MON.map((m, i) => [m, i === 1 ? '28/29' : mDays(2001)[i], i === 1 ? '0/1' : mDays(2001)[i] % 7]), {firstTxt:true})}
  <div>${table(['Years', 'Odd days', 'Last day'], [[100, 5, 'Friday'], [200, 3, 'Wednesday'], [300, 1, 'Monday'], [400, 0, 'Sunday']], {firstTxt:true})}
  <div class="ctrl" style="margin-top:12px"><label>Leap year? <input type="number" id="lpY" value="1900" style="width:90px"></label></div><div id="lpOut"></div>
  <div class="ctrl" style="margin-top:12px"><label>From <select id="afD">${DAYS.map((d, i) => `<option value="${i}" ${i === 2 ? 'selected' : ''}>${d}</option>`).join('')}</select></label><label>add n days <input type="number" id="afN" value="7706" style="width:90px"></label></div><div id="afOut"></div></div></div>
  <p class="trap"><b>Traps:</b> 1900 and 2100 are not leap years; February of the given year adds 1 only if the year is leap AND the date is after February; "after n days" vs "the n-th day" differ by one.</p></section>`;
AD.cal = () => {
  const run = () => { const Y = Math.max(1, Math.min(9999, Math.round(+$('#cY').value || 1))), M = +$('#cM').value, d = Math.max(1, Math.min(mDays(Y)[M - 1], Math.round(+$('#cD').value || 1))), r = dowSteps(d, M, Y), js = jsDow(d, M, Y);
    $('#cSteps').innerHTML = `<div class="lbl">Odd-day table</div><ol class="steps">${r.steps.map((s, i) => `<li ${i === r.steps.length - 1 ? 'class="final"' : ''}>${s}</li>`).join('')}</ol><p class="note">${r.code === js ? '✓ Matches the computer\'s calendar.' : '⚠ check'}</p>`;
    const first = jsDow(1, M, Y), n = mDays(Y)[M - 1], cells = Array(first).fill('').concat(Array.from({length:n}, (_, i) => i + 1));
    $('#cMonth').innerHTML = `<div class="lbl">${MONF[M - 1]} ${Y}</div><div class="tablewrap"><table><thead><tr>${DAYS.map(x => `<th style="text-align:center">${x.slice(0, 3)}</th>`).join('')}</tr></thead><tbody>${Array.from({length:Math.ceil(cells.length / 7)}, (_, w) => `<tr>${Array.from({length:7}, (_, k) => { const v = cells[w * 7 + k]; return `<td style="text-align:center;${v === d ? 'background:var(--accent);color:#fff;font-weight:700;border-radius:6px' : ''}">${v || ''}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div>`; };
  ['#cD', '#cM', '#cY'].forEach(s => $(s).oninput = run); $$('[data-dt]').forEach(b => b.onclick = () => { const [d, m, y] = b.dataset.dt.split(','); $('#cD').value = d; $('#cM').value = m; $('#cY').value = y; run(); }); run();
  const lp = () => { const y = Math.round(+$('#lpY').value); $('#lpOut').innerHTML = `<p>${y % 100 === 0 ? `${y} is a century year ⇒ test ÷ 400: ${y} ÷ 400 = ${fmt(y / 400, 2)}` : `${y} ÷ 4 = ${fmt(y / 4, 2)}`} ⇒ <b>${isLeap(y) ? 'leap year (366 days, 2 odd days)' : 'not a leap year (365 days, 1 odd day)'}</b></p>`; };
  $('#lpY').oninput = lp; lp();
  const af = () => { const d = +$('#afD').value, n = Math.round(+$('#afN').value || 0); $('#afOut').innerHTML = `<p>${n} = 7 × ${Math.floor(n / 7)} + ${((n % 7) + 7) % 7} ⇒ ${DAYS[d]} + ${((n % 7) + 7) % 7} = <b>${DAYS[(((d + n) % 7) + 7) % 7]}</b></p>`; };
  $('#afD').oninput = af; $('#afN').oninput = af; af();
};

let WK = [{n:'Reena', d:4, s:1}, {n:'Mihir', d:5, s:1}];
const WPRE = {'Reena + Mihir':[{n:'Reena', d:4, s:1}, {n:'Mihir', d:5, s:1}], 'A, B, C (30, 60, 10)':[{n:'A', d:30, s:1}, {n:'B', d:60, s:1}, {n:'C', d:10, s:1}], 'Pipe + leak (6, 9)':[{n:'Pipe', d:6, s:1}, {n:'Leak', d:9, s:-1}], 'Two pipes + outlet':[{n:'Pipe A', d:10, s:1}, {n:'Pipe B', d:15, s:1}, {n:'Outlet', d:12, s:-1}]};
RD.work = () => `
 <section class="panel"><h2>Time &amp; work: rates add, times do not</h2>
  <p class="big-idea"><b>Big idea:</b> someone who takes n days does <b>1/n of the job per day</b>. Working together, add the rates (subtract a leak or outlet), then time = 1 ÷ total rate. For two people this becomes <b>ab/(a + b)</b>, "product over sum". The LCM trick: call the job LCM(days) units so every rate is a whole number.</p>
  <div class="actions"><span class="lbl">Presets:</span>${Object.keys(WPRE).map(k => `<button class="btn small" data-wp="${k}">${k}</button>`).join('')}</div>
  <div id="wkRows"></div><div class="actions"><button class="btn small" id="wkAdd">+ worker / pipe</button></div>
  <div class="grid2"><div id="wkSteps"></div><div id="wkTank"></div></div></section>
 <section class="panel"><h3>Other tools</h3>${table(['Situation', 'Rule'], [['k times as efficient', 'time = time ÷ k'], ['40% more efficient', 'rate × 1.4 ⇒ time ÷ 1.4 (not × 0.6)'], ['Men, days, hours, work', 'M₁D₁H₁/W₁ = M₂D₂H₂/W₂'], ['Food / provisions', 'men × days = constant'], ['Wages', 'shared in the ratio of work done'], ['Someone leaves early', 'write each person\'s days worked, add the fractions = 1']], {txt:true})}</section>`;
AD.work = () => {
  const rows = () => { $('#wkRows').innerHTML = WK.map((w, i) => `<div class="ctrl" style="margin:4px 0"><label>Name <input class="inp wn" data-i="${i}" value="${w.n}" style="width:100px"></label><label>takes <input type="number" class="wd" data-i="${i}" value="${w.d}" min="1" style="width:70px"> days/hours</label><label><select class="ws" data-i="${i}"><option value="1" ${w.s > 0 ? 'selected' : ''}>fills / works</option><option value="-1" ${w.s < 0 ? 'selected' : ''}>empties (leak)</option></select></label>${WK.length > 1 ? `<button class="btn small" data-del="${i}">✕</button>` : ''}</div>`).join('');
    $$('.wn').forEach(x => x.oninput = () => { WK[+x.dataset.i].n = x.value; calc(); }); $$('.wd').forEach(x => x.oninput = () => { WK[+x.dataset.i].d = Math.max(1, Math.round(+x.value || 1)); calc(); });
    $$('.ws').forEach(x => x.onchange = () => { WK[+x.dataset.i].s = +x.value; calc(); }); $$('[data-del]').forEach(x => x.onclick = () => { WK.splice(+x.dataset.del, 1); rows(); calc(); }); };
  const calc = () => { const L = WK.reduce((a, x) => lcm(a, x.d), 1), rates = WK.map(x => x.s * L / x.d), net = rates.reduce((a, b) => a + b, 0);
    $('#wkSteps').innerHTML = `<ol class="steps"><li>Job = LCM(${WK.map(x => x.d).join(', ')}) = <b>${L} units</b></li>${WK.map((x, i) => `<li>${x.n}: ${L} ÷ ${x.d} = ${rates[i] < 0 ? '−' : ''}${Math.abs(rates[i])} units per day${x.s < 0 ? ' (leak: subtract)' : ''}</li>`).join('')}<li>Net = ${net} units per day</li><li class="final">${net > 0 ? `Time = ${L} ÷ ${net} = <b>${frBoth(L / net, 2)}</b>` : '<b>Never finishes</b>: the leak is at least as fast as the filling.'}</li></ol>`;
    if (net <= 0){ $('#wkTank').innerHTML = ''; return; } const T = L / net, days = Math.min(12, Math.ceil(T)), W = 280, H = 200;
    let g = `<rect x="40" y="10" width="${W - 80}" height="${H - 30}" style="fill:none;stroke:var(--ink);stroke-width:2"/>`;
    for (let k = 1; k < T - 1e-9 && k <= days; k++){ const f = Math.min(1, k * net / L), y = 10 + (H - 30) * (1 - f); g += `<line x1="40" x2="${W - 40}" y1="${y}" y2="${y}" style="stroke:var(--line)"/><text x="${W - 34}" y="${y + 4}" style="font-size:11px;fill:var(--muted)">day ${k}</text>`; }
    g += `<rect id="tankW" x="41" y="${H - 21}" width="${W - 82}" height="0" style="fill:color-mix(in srgb,var(--accent) 40%,transparent)"/>`;
    $('#wkTank').innerHTML = `<div class="lbl">Watch the job fill: ${net} of ${L} units per day</div><svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="max-width:100%">${g}</svg><input type="range" id="tankT" min="0" max="${T}" step="any" value="${T}" style="width:${W}px;max-width:100%" aria-label="time"><p class="note" id="tankL"></p>`;
    const tk = () => { const t = +$('#tankT').value, f = Math.min(1, t * net / L), h = (H - 31) * f; const r = $('#tankW'); r.setAttribute('y', H - 21 - h); r.setAttribute('height', h); $('#tankL').textContent = `After ${fmt(t, 2)} days: ${fmt(f * 100, 1)}% done`; };
    $('#tankT').oninput = tk; tk(); };
  $$('[data-wp]').forEach(b => b.onclick = () => { WK = WPRE[b.dataset.wp].map(x => Object.assign({}, x)); rows(); calc(); });
  $('#wkAdd').onclick = () => { WK.push({n:'ABCDEFG'[WK.length] || 'X', d:10, s:1}); rows(); calc(); }; rows(); calc();
};

RD.sdt = () => `
 <section class="panel"><h2>Speed lab: meeting and chasing</h2>
  <p class="big-idea"><b>Big idea:</b> when two things move, only the <b>relative speed</b> matters for the gap between them: towards each other the gap closes at <b>a + b</b>; in the same direction at <b>a − b</b>. Time = gap ÷ relative speed.</p>
  <div class="ctrl"><label>Mode <select id="mvMode"><option value="meet">towards each other</option><option value="chase">chase (same direction)</option></select></label><label>Gap (km) <input type="number" id="mvD" value="210" style="width:80px"></label><label>Speed A <input type="number" id="mvA" value="70" style="width:70px"></label><label>Speed B <input type="number" id="mvB" value="35" style="width:70px"></label></div>
  <div id="mvSvg"></div><input type="range" id="mvT" min="0" max="1" step="0.005" value="0" style="width:100%" aria-label="time"><div id="mvOut"></div></section>
 <section class="panel"><h2>Trains crossing</h2>
  <div class="ctrl"><label>Train length <input type="number" id="trL1" value="150" style="width:70px"> m</label><label>speed <input type="number" id="trV1" value="72" style="width:70px"> km/h</label></div>
  <div class="ctrl"><label>Crossing <select id="trK"><option value="pole">a pole / man (no length)</option><option value="plat">a platform / bridge</option><option value="same">a train, same direction</option><option value="opp" selected>a train, opposite direction</option></select></label><label>its length <input type="number" id="trL2" value="200" style="width:70px"> m</label><label>its speed <input type="number" id="trV2" value="54" style="width:70px"> km/h</label></div><div id="trOut"></div></section>
 <section class="panel"><h2>The average-speed trap</h2>
  <div class="ctrl"><label>Out at <input type="number" id="avA" value="30" style="width:70px"> km/h</label><label>back at <input type="number" id="avB" value="120" style="width:70px"> km/h</label><label>one-way distance <input type="number" id="avD" value="120" style="width:80px"> km</label></div><div id="avOut"></div>
  <p class="tip"><b>Conversions:</b> km/h × 5/18 = m/s (72 km/h = 20 m/s); m/s × 18/5 = km/h. Same distance ⇒ time ∝ 1/speed (speeds x : y ⇒ times y : x).</p></section>`;
AD.sdt = () => {
  const mv = () => { const mode = $('#mvMode').value, D = +$('#mvD').value || 1, a = +$('#mvA').value || 0, b = +$('#mvB').value || 0, rel = mode === 'meet' ? a + b : a - b, tm = rel > 0 ? D / rel : Infinity, Tmax = isFinite(tm) ? tm * 1.25 : D / Math.max(a, 1);
    const t = +$('#mvT').value * Tmax, W = Math.min(640, $('#main').clientWidth - 44), span = mode === 'meet' ? D : Math.max(D + b * Tmax, a * Tmax), X = x => 20 + x / span * (W - 40);
    const xa = Math.min(a * t, span), xb = mode === 'meet' ? Math.max(D - b * t, 0) : D + b * t, gap = mode === 'meet' ? Math.max(0, D - (a + b) * t) : Math.max(0, D + b * t - a * t), met = t >= tm;
    $('#mvSvg').innerHTML = `<svg viewBox="0 0 ${W} 90" width="${W}" height="90" style="max-width:100%"><line x1="20" x2="${W - 20}" y1="50" y2="50" style="stroke:var(--line);stroke-width:6;stroke-linecap:round"/>${!met ? `<line x1="${X(Math.min(xa, xb))}" x2="${X(Math.max(xa, xb))}" y1="50" y2="50" style="stroke:var(--a2);stroke-width:6"/>` : ''}<circle cx="${X(xa)}" cy="50" r="10" style="fill:var(--accent)"/><text x="${X(xa)}" y="28" text-anchor="middle" style="fill:var(--accent);font-size:13px">A →</text><circle cx="${X(met && isFinite(tm) ? xa : xb)}" cy="50" r="10" style="fill:var(--a1);opacity:.85"/><text x="${X(met && isFinite(tm) ? xa : xb)}" y="80" text-anchor="middle" style="fill:var(--a1);font-size:13px">${mode === 'meet' ? '← B' : 'B →'}</text></svg>`;
    $('#mvOut').innerHTML = `<div class="stats-row"><div class="stat"><span>Time</span><b>${fmt(Math.min(t, tm), 2)} h</b></div><div class="stat a2"><span>Gap</span><b>${fmt(met ? 0 : gap, 1)} km</b></div><div class="stat acc"><span>Relative speed</span><b>${mode === 'meet' ? `${a} + ${b}` : `${a} − ${b}`} = ${rel} km/h</b></div></div><p>${rel > 0 ? `${mode === 'meet' ? 'Meet' : 'A catches B'} after ${D}/${rel} = <b>${frBoth(tm, 2)} h</b>, ${fmt(a * tm, 2)} km from A's start.` : '<b>A never catches B</b>: A is not faster.'} ${met && rel > 0 ? '✓ Done!' : 'Drag the slider to run time.'}</p>`; };
  ['#mvMode', '#mvD', '#mvA', '#mvB', '#mvT'].forEach(s => $(s).oninput = mv); $('#mvMode').onchange = () => { if ($('#mvMode').value === 'chase'){ $('#mvD').value = 0.2; $('#mvA').value = 11; $('#mvB').value = 10; } else { $('#mvD').value = 210; $('#mvA').value = 70; $('#mvB').value = 35; } mv(); }; mv();
  const tr = () => { const k = $('#trK').value, L1 = +$('#trL1').value, v1 = +$('#trV1').value; let L2 = +$('#trL2').value, v2 = +$('#trV2').value;
    if (k === 'pole'){ L2 = 0; v2 = 0; } if (k === 'plat') v2 = 0; $('#trL2').disabled = k === 'pole'; $('#trV2').disabled = k === 'pole' || k === 'plat';
    const rel = k === 'opp' ? v1 + v2 : Math.abs(v1 - v2), ms = rel * 5 / 18, D = L1 + L2;
    $('#trOut').innerHTML = `<ol class="steps"><li>Relative speed = ${k === 'opp' ? `${v1} + ${v2}` : v2 ? `${v1} − ${v2}` : v1} = ${rel} km/h = ${rel} × 5/18 = <b>${fmt(ms, 3)} m/s</b></li><li>Distance = ${L2 ? `${L1} + ${L2}` : L1} = <b>${D} m</b> ${k === 'pole' ? '(only the train\'s length)' : '(front must travel both lengths)'}</li><li class="final">Time = ${D} ÷ ${fmt(ms, 3)} = <b>${ms > 0 ? fmt(D / ms, 2) + ' s' : 'never'}</b></li></ol>`; };
  ['#trK', '#trL1', '#trV1', '#trL2', '#trV2'].forEach(s => $(s).oninput = tr); tr();
  const av = () => { const a = +$('#avA').value, b = +$('#avB').value, d = +$('#avD').value, t1 = d / a, t2 = d / b, v = 2 * d / (t1 + t2);
    $('#avOut').innerHTML = `<div class="stats-row"><div class="stat"><span>Time out</span><b>${fmt(t1, 2)} h</b></div><div class="stat"><span>Time back</span><b>${fmt(t2, 2)} h</b></div><div class="stat acc"><span>Average speed</span><b>${2 * d}/${fmt(t1 + t2, 2)} = ${fmt(v, 2)}</b></div><div class="stat a2"><span>Plain average (wrong)</span><b>${fmt((a + b) / 2, 1)}</b></div></div><p class="note">The slow leg takes longer, so it pulls the average down. Shortcut for equal distances: 2ab/(a + b) = ${fmt(v, 2)} km/h, whatever the distance.</p>`; };
  ['#avA', '#avB', '#avD'].forEach(s => $(s).oninput = av); av();
};

RD.seat = () => `
 <section class="panel"><h2>Seating arrangement: place, then test every clue</h2>
  <p class="big-idea"><b>Big idea:</b> ① draw the frame (row or circle) ② place the SURE clue first (an end, the middle, opposite) ③ add the relative clues, branching into cases ④ kill cases with the NOT clues ⑤ verify every clue. Facing the centre, <b>left = clockwise</b>; in a photo, left and right swap.</p>
  <div class="actions"><span class="lbl">Puzzle:</span>${PZ.map((p, i) => `<button class="btn small ${i === CUR.pz ? 'sel' : ''}" data-pz="${i}">${p.title}</button>`).join('')}</div>
  <div id="pzBox"></div></section>`;
AD.seat = () => {
  $$('[data-pz]').forEach(b => b.onclick = () => { CUR = {pz:+b.dataset.pz, seats:[], pick:null}; $$('[data-pz]').forEach(x => x.classList.toggle('sel', x === b)); pzRender(); });
  pzRender();
};
function pzRender(){
  const pz = PZ[CUR.pz], n = pz.names.length; cwN = n; if (CUR.seats.length !== n) CUR.seats = Array(n).fill(null);
  const P = {}; CUR.seats.forEach((nm, i) => { if (nm) P[nm] = i; });
  const placed = pz.names.filter(x => P[x] != null), free = pz.names.filter(x => P[x] == null);
  const seatBtn = (i, style = '') => `<button class="btn seat ${CUR.seats[i] ? 'sel' : ''}" data-seat="${i}" style="min-width:74px;${style}">${CUR.seats[i] || `seat ${i + 1}`}</button>`;
  let frame;
  if (pz.kind === 'line') frame = `<div class="lbl">← left · · · right →</div><div class="actions" style="flex-wrap:wrap">${pz.names.map((_, i) => seatBtn(i)).join('')}</div>`;
  else { const S = 300, c = S / 2, R = 112; frame = `<div style="position:relative;width:${S}px;height:${S}px;max-width:100%;margin:auto"><div style="position:absolute;left:${c - 60}px;top:${c - 60}px;width:120px;height:120px;border-radius:50%;border:2px dashed var(--line);display:flex;align-items:center;justify-content:center;text-align:center;font-size:12px;color:var(--muted)">table<br>↻ clockwise<br>= LEFT</div>${pz.names.map((_, i) => { const a = (-90 + i * 360 / n) * Math.PI / 180; return seatBtn(i, `position:absolute;left:${c + R * Math.cos(a) - 37}px;top:${c + R * Math.sin(a) - 18}px;padding:6px 4px`); }).join('')}</div>`; }
  const clues = pz.clues.map(([t, need, f]) => { const ready = need.every(x => P[x] != null), ok = ready ? f(P) : null; return `<li style="color:${ok === true ? 'var(--pos)' : ok === false ? 'var(--neg)' : 'inherit'}">${ok === true ? '✓' : ok === false ? '✗' : '○'} ${t}</li>`; }).join('');
  const all = placed.length === n, win = all && pz.clues.every(([, , f]) => f(P));
  $('#pzBox').innerHTML = `<p class="note">${pz.note} Tap a name, then a seat. Tap a filled seat to empty it.</p>
   <div class="actions"><span class="lbl">Names:</span>${free.map(x => `<button class="btn small ${CUR.pick === x ? 'primary' : ''}" data-nm="${x}">${x}</button>`).join('') || '<span class="note">all placed</span>'}</div>
   <div class="grid2"><div>${frame}</div><div><div class="lbl">Clues</div><ul class="clean" style="list-style:none;padding-left:0">${clues}</ul>
   ${win ? `<div class="tip"><b>Every clue is satisfied!</b> ${pz.ask}</div>` : all ? '<div class="trap">Some clue is broken (red). Swap people and watch it change.</div>' : ''}
   <div class="actions"><button class="btn small" id="pzReset">Reset</button><button class="btn small" id="pzSol">Show a solution</button></div></div></div>`;
  $$('[data-nm]').forEach(b => b.onclick = () => { CUR.pick = b.dataset.nm; pzRender(); });
  $$('[data-seat]').forEach(b => b.onclick = () => { const i = +b.dataset.seat; if (CUR.seats[i]){ CUR.seats[i] = null; } else if (CUR.pick){ CUR.seats[i] = CUR.pick; CUR.pick = pz.names.find(x => !CUR.seats.includes(x)) || null; } pzRender(); });
  $('#pzReset').onclick = () => { CUR.seats = Array(n).fill(null); CUR.pick = null; pzRender(); };
  $('#pzSol').onclick = () => { CUR.seats = pz.sol.slice(); CUR.pick = null; pzRender(); };
}

RD.which = () => `
 <section class="panel"><h2>Which tool? Recognise the question type</h2>
  <p class="lede">Half the marks are in spotting the right formula. Pick one for each situation.</p><div id="wq"></div></section>`;
AD.which = () => { WO = shuffle(WITEMS.map((_, k) => k)); WI = 0; WS = {right:0, done:0, streak:0}; wRender(); };
function wRender(){
  const box = $('#wq'); if (!box) return;
  if (WI >= WO.length){ box.innerHTML = `<div class="big-idea"><b>Done: ${WS.right}/${WS.done}.</b></div><div class="actions"><button class="btn primary" id="wAgain">Play again</button></div>`; $('#wAgain').onclick = () => AD.which(); return; }
  const [q] = WITEMS[WO[WI]];
  box.innerHTML = `<div class="actions"><span class="badge">${WI + 1} / ${WITEMS.length}</span><span class="badge ok">Correct: ${WS.right}</span><span class="badge big">Streak: ${WS.streak}</span></div><p style="font-size:18px">${q}</p><div class="actions">${WOPTS.map((o, k) => `<button class="btn wo" data-k="${k}">${o}</button>`).join('')}</div><div id="wWhy"></div>`;
  $$('.wo', box).forEach(b => b.onclick = () => { if ($('#wWhy').innerHTML) return; const [, a, why] = WITEMS[WO[WI]], k = +b.dataset.k; WS.done++;
    if (k === a){ WS.right++; WS.streak++; b.classList.add('sel'); } else { WS.streak = 0; b.style.borderColor = 'var(--neg)'; $(`.wo[data-k="${a}"]`, box).classList.add('sel'); }
    $('#wWhy').innerHTML = `<div class="${k === a ? 'tip' : 'trap'}" style="margin-top:8px"><b>${k === a ? 'Right!' : `It's "${WOPTS[a]}".`}</b> ${why}</div><div class="actions" style="margin-top:8px"><button class="btn primary" id="wNext">Next</button></div>`;
    $('#wNext').onclick = () => { WI++; wRender(); }; });
}

let EXF2 = 'all';
RD.ex = () => `
 <section class="panel"><h2>Worked examples: try first, then reveal one step at a time</h2>
  <p class="lede">${EX2.length} questions from the CBSE book. Clock times as <code>25 5/11</code>; days as <code>Friday</code>; times of day as <code>9:45 am</code>; names as <code>Kavya, Priya</code>.</p>
  <div class="filters" id="exF">${[['all', 'All'], ...Object.entries(TOPICS2)].map(([k, v]) => `<button class="btn small ${EXF2 === k ? 'sel' : ''}" data-f="${k}">${v}</button>`).join('')}</div>
  <div class="actions"><span class="lbl">New random problem:</span>${Object.entries(TOPICS2).filter(([k]) => GEN2[k]).map(([k, v]) => `<button class="btn small" data-gen="${k}">+ ${v}</button>`).join('')}</div></section>
 <div id="genBox" style="display:flex;flex-direction:column;gap:14px"></div>
 <div class="grid2">${EX2.filter(e => EXF2 === 'all' || e.topic === EXF2).map(e => exCard(buildEx(Object.assign({topicLabel:TOPICS2[e.topic]}, e)))).join('')}</div>`;
AD.ex = () => {
  $('#exF').onclick = e => { const b = e.target.closest('[data-f]'); if (b){ EXF2 = b.dataset.f; go('ex'); } };
  $$('[data-gen]').forEach(b => b.onclick = () => $('#genBox').insertAdjacentHTML('afterbegin', exCard(genEx2(b.dataset.gen), {fresh:true})));
};
RD.quiz = () => `<section class="panel"><h2>Quiz: 10 random questions</h2><p class="lede">Every answer comes with its reason. Your best score is saved in this browser.</p><div id="quiz"></div></section>`;
AD.quiz = () => quizStart();
RD.sheet = () => `
 <section class="panel"><h2>Formula sheet</h2>
  ${table(['Topic', 'Key results'], [['Clock speeds', 'hour ½°/min (30°/h) · minute 6°/min · relative 5½°/min'], ['Angle', 'θ = |30H − 11m/2|, use 360 − θ if over 180°'], ['Time for angle', 'm = (2/11)(30H ± A) minutes past H'], ['Meetings', 'every 65 5/11 min · 11 per 12 h · 22 a day · right angle 44 a day · straight line 44 a day'], ['Calendar', 'ordinary 1 odd day, leap 2 · century leap only if ÷ 400 · 100/200/300/400 yrs → 5/3/1/0'], ['Month odd days', '3, 0/1, 3, 2, 3, 2, 3, 3, 2, 3, 2, 3 · code 0 = Sun … 6 = Sat'], ['Work', 'rate = 1/n · together 1/p = Σ 1/n · two: ab/(a + b) · leak: subtract · M₁D₁H₁/W₁ = M₂D₂H₂/W₂ · wages ∝ work'], ['Speed', 'S = D/T · km/h × 5/18 = m/s · speeds x : y ⇒ times y : x · avg (equal d) 2ab/(a + b)'], ['Relative speed', 'opposite a + b · same a − b · cross: (L₁ + L₂)/relative speed · after meeting S₁ : S₂ = √t₂ : √t₁'], ['Seating', 'facing centre: left = clockwise · photo / facing you: swap left and right']], {txt:true})}</section>
 <section class="panel"><h3>Where marks are lost</h3><ul class="clean">
  <li>Treating the hour hand as fixed on H; giving the reflex angle; missing the second (±A) answer.</li><li>24 meetings a day (it is 22); 1900/2100 as leap years; counting Feb 29 when the date is before March.</li><li>Adding days instead of rates; "40% more efficient" as time × 0.6.</li><li>Averaging speeds; mixing km/h with metres; forgetting the platform length.</li><li>"Next to" means immediately; "to the left" alone can be any seat on that side.</li>
  <li>Book slips: formula box prints 1/11 (it is 2/11); Ex 2 has a second answer 18 2/11 min past 4; meeting table entries; Big Ben area is 18π ≈ 56.55 sq ft (not 42.92); Ex 8 answer is Kavya and Priya; Q14 key should be (a) 43 7/11; square-table case: D's neighbours are H and A.</li></ul></section>`;

LAB.examples = EX2;
