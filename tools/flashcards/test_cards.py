"""Browser test for the formula flashcards (Playwright, headless Chromium, file:// so no server is needed).

    py -3.10 tools/flashcards/test_cards.py --deck CBSE-11/<Subject>/Flashcards [--shots] [--only NN]

--only NN tests one chapter's deck on its own (a temporary page _only_chNN.html that loads just deck/chNN.js, removed afterwards),
so a deck can be checked before it is listed in index.html and while other chapters are being written.

Checks: every card of every deck renders front and back at 1280 px and 390 px with nothing wider than the screen;
flip / I knew it / Not yet / Skip / Back; "Not yet" brings the card back 4 cards later; a round of only 3 chosen topics
draws only from those topics; "Only cards I missed"; progress and the round survive a reload; #ch=N ticks one chapter;
every "Read" link points at an existing page and anchor and every lab link at an existing file; no script errors.
--shots saves screenshots in <deck>/tests/shots/ (git-ignored). Prints "all checks passed" or the problems."""
import json, os, re, sys
from urllib.parse import unquote, urlparse
from playwright.sync_api import sync_playwright


ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))


def deck_arg():
    """--deck DIR = a subject's Flashcards folder (from the repo root); its flashcards.json says where its Notes are"""
    if '--deck' not in sys.argv:
        sys.exit('usage: --deck CBSE-11/<Subject>/Flashcards  (a folder with flashcards.json, index.html, src/chNN.py)')
    d = sys.argv[sys.argv.index('--deck') + 1]
    d = d if os.path.isabs(d) else os.path.join(ROOT, d)
    return os.path.abspath(d), json.load(open(os.path.join(d, 'flashcards.json'), encoding='utf-8'))

DIR, CFG = deck_arg()
HERE = os.path.join(DIR, 'tests')
PAGE = os.path.join(DIR, 'index.html')
ONLY = int(sys.argv[sys.argv.index('--only') + 1]) if '--only' in sys.argv else None
if ONLY is not None:
    src = open(PAGE, encoding='utf-8').read()
    src = re.sub(r'(<!-- decks -->\n).*?(<!-- /decks -->)', lambda m: m.group(1) + f'<script src="deck/ch{ONLY:02d}.js"></script>\n' + m.group(2), src, flags=re.S)
    PAGE = os.path.join(os.path.dirname(PAGE), f'_only_ch{ONLY:02d}.html')
    open(PAGE, 'w', encoding='utf-8', newline='\n').write(src)
URL = 'file:///' + PAGE.replace(os.sep, '/')
SHOTS = os.path.join(HERE, 'shots' if ONLY is None else f'shots_ch{ONLY:02d}') if '--shots' in sys.argv else None
CH = ONLY if ONLY is not None else int(re.search(r'deck/ch(\d\d)\.js', open(PAGE, encoding='utf-8').read()).group(1))   # the chapter the #ch=N check opens
bad = []


def check(cond, msg):
    if not cond:
        bad.append(msg)


def exists(href):
    """a file:// link (with #anchor) points at a real file and, if given, a real id in it"""
    u = urlparse(href)
    path = unquote(u.path).lstrip('/')
    if not os.path.isfile(path):
        return False
    return not u.fragment or f'id="{u.fragment}"' in open(path, encoding='utf-8').read()


with sync_playwright() as p:
    br = p.chromium.launch()
    for W in (1280, 390):
        ctx = br.new_context(viewport={'width': W, 'height': 860})
        ctx.route(re.compile(r'^https?://'), lambda r: r.abort())
        pg = ctx.new_page()
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
        pg.goto(URL); pg.wait_for_selector('.fc-panel')
        cards = pg.evaluate('Object.keys(FC._cards())')
        topics = pg.evaluate('Object.values(FC._cards()).map(x => x.deck.ch + "|" + x.card.t)')
        check(len(cards) > 0, 'no cards loaded')
        check(pg.evaluate('FC._state().sel.length') == len(set(topics)), 'a first visit should tick every topic')

        # 1. every card, in book order, all of them: front and back fit the screen; links are real
        pg.click('input[name=mode][value=order]', force=True); pg.click('input[name=len][value="0"]', force=True)
        pg.click('[data-act=start]')
        seen, links = [], set()
        for k in range(len(cards)):
            cid = pg.evaluate('FC._state().sess.ids[FC._state().sess.i]')
            seen.append(cid)
            is_trap = pg.evaluate(f'FC._cards()["{cid}"].card.kind') == 'trap'
            check(pg.locator('#card .fc-work' if is_trap else '#card .fc-q').count() == 1, f'{cid}: no question on the front')
            check(pg.evaluate('document.documentElement.scrollWidth') <= W, f'{W}px {cid} front: page wider than the screen')
            pg.click('[data-act=flip]'); pg.wait_for_selector('#card.back')
            for sel in (('.fc-work', '.fc-slip', '.fc-fix') if is_trap else ('.fc-a', '.fc-ex', '.fc-steps li', '.fc-ans')):
                check(pg.locator('#card ' + sel).count() > 0, f'{cid}: back has no {sel}')
            check(pg.evaluate('document.documentElement.scrollWidth') <= W, f'{W}px {cid} back: page wider than the screen')
            wide = pg.evaluate('''[...document.querySelectorAll('#card .fc-a, #card .fc-fig, #card .fc-steps li, #card .fc-exq, #card .fc-ans, #card .fc-work, #card .fc-fix')]
                                   .filter(e => e.scrollWidth > e.clientWidth + 2).map(e => e.className || e.tagName)''')
            check(not wide, f'{W}px {cid}: content scrolls sideways in {wide}')
            for a in pg.eval_on_selector_all('#card .fc-links a', 'as => as.map(a => a.href)'):
                links.add(a)
            if SHOTS and (k in (0, 5, 12, 40) or (ONLY is not None and k % 4 == 0) or (is_trap and k % 3 == 0)):
                os.makedirs(SHOTS, exist_ok=True); pg.locator('#card').screenshot(path=os.path.join(SHOTS, f'{W}_{k:02d}_{cid}.png'))
            pg.click('[data-act=ok]') if k % 2 == 0 else pg.keyboard.press('ArrowRight')
        check(sorted(seen) == sorted(cards), 'the full round in book order should show every card once')
        check(pg.locator('.fc-done').count() == 1, 'no end-of-round screen')
        for a in links:
            check(exists(a.split('?')[0]), f'broken link {a}')

        # 2. "Not yet" brings the card back 4 cards later; Back and Skip
        pg.click('[data-act=new]'); pg.wait_for_selector('#card')
        first = pg.evaluate('FC._state().sess.ids[0]')
        pg.click('[data-act=flip]'); pg.click('[data-act=no]')
        ids = pg.evaluate('FC._state().sess.ids')
        check(ids[4] == first, '"Not yet" should bring the card back 4 cards later')
        check(pg.evaluate(f'FC._state().k["{first}"].b') == 0, '"Not yet" should put the card in box 0')
        pg.click('[data-act=skip]'); pg.click('[data-act=prev]')
        check(pg.evaluate('FC._state().sess.i') == 1, 'Back should return to the previous card')

        # 3. the round survives a reload
        pg.reload(); pg.wait_for_selector('.fc-resume')
        pg.click('[data-act=resume]'); check(pg.evaluate('FC._state().sess.i') == 1, 'Continue should return to the same card')
        pg.click('[data-act=topics]')

        # 4. only 3 chosen topics, random
        pg.click('[data-act=none]')
        chosen = []
        for ch in sorted({t.split('|')[0] for t in topics}, key=int)[:2]:
            pg.click(f'[data-open="{ch}"]')
        boxes = pg.locator('input[data-topic]')
        for i in (0, 2, boxes.count() - 1):
            chosen.append(boxes.nth(i).get_attribute('data-topic')); boxes.nth(i).check()
        pg.click('input[name=mode][value=random]', force=True); pg.click('input[name=len][value="0"]', force=True)
        pg.click('[data-act=start]')
        q = pg.evaluate('FC._state().sess.ids')
        tmap = pg.evaluate('Object.fromEntries(Object.entries(FC._cards()).map(([k, x]) => [k, x.deck.ch + "|" + x.card.t]))')
        check(q and all(tmap[c] in chosen for c in q), f'a round of 3 topics drew cards from other topics: {chosen}')
        check(len(q) == sum(1 for c in cards if tmap[c] in chosen), 'the round should hold every card of the 3 topics')
        due = pg.evaluate('FC._state().sess.ids.map(id => { const r = FC._state().k[id]; return !r || r.b === 0 || r.d <= Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000); })')
        check(due == sorted(due, reverse=True), 'random rounds should put new, missed and due cards before the known ones')
        pg.click('[data-act=topics]')

        # 5. only the missed cards
        pg.click('[data-act=all]'); pg.click('input[name=mode][value=missed]', force=True)
        pg.click('[data-act=start]')
        q = pg.evaluate('FC._state().sess.ids')
        check(q == [first], f'"Only cards I missed" should hold just the missed card, got {q}')
        pg.click('[data-act=flip]'); pg.click('[data-act=ok]')
        check(pg.locator('.fc-done').count() == 1, 'the round of missed cards should end')

        # 5a. "Spot the mistake": only the trap cards of the ticked topics
        traps = pg.evaluate('Object.keys(FC._cards()).filter(id => FC._cards()[id].card.kind === "trap")')
        if traps:
            pg.click('[data-act=topics]'); pg.click('[data-act=all]')
            pg.click('input[name=mode][value=trap]', force=True); pg.click('input[name=len][value="0"]', force=True)
            pg.click('[data-act=start]'); pg.wait_for_selector('#card .fc-work')
            check(sorted(pg.evaluate('FC._state().sess.ids')) == sorted(traps), '"Spot the mistake" should hold exactly the trap cards')
            pg.click('[data-act=topics]'); pg.click('[data-act=drop]')

        # 5a2. "Fill the gap": every card with a gap shows its answer with exactly that piece boxed, and the piece marked on the back
        gaps = pg.evaluate('Object.fromEntries(Object.entries(FC._cards()).filter(([k, x]) => x.card.gap).map(([k, x]) => [k, x.card.gap]))')
        if gaps:
            if pg.locator('[data-act=topics]').count():
                pg.click('[data-act=topics]')
            if pg.locator('[data-act=drop]').count():
                pg.click('[data-act=drop]')
            pg.click('[data-act=all]')
            pg.click('input[name=mode][value=gap]', force=True); pg.click('input[name=len][value="0"]', force=True)
            pg.click('[data-act=start]'); pg.wait_for_selector('#card .fc-gap')
            check(sorted(pg.evaluate('FC._state().sess.ids')) == sorted(gaps), '"Fill the gap" should hold exactly the cards with a gap')
            for k in range(len(gaps)):
                cid = pg.evaluate('FC._state().sess.ids[FC._state().sess.i]')
                check(pg.locator('#card .fc-gap').count() == 1, f'{cid}: the gap card should show one box')
                shown = pg.evaluate('document.querySelector("#card .fc-gapq").innerHTML')
                check(gaps[cid] not in shown, f'{cid}: the hidden piece is still visible on the front')
                check(pg.evaluate('document.documentElement.scrollWidth') <= W, f'{W}px {cid} gap front: page wider than the screen')
                if SHOTS and k < 2:
                    pg.locator('#card').screenshot(path=os.path.join(SHOTS, f'{W}_gap_{k}_q.png'))
                pg.click('[data-act=flip]'); pg.wait_for_selector('#card.back')
                check(pg.locator('#card mark.fc-gapf').count() == 1, f'{cid}: the back should mark the missing piece')
                if SHOTS and k < 2:
                    pg.locator('#card').screenshot(path=os.path.join(SHOTS, f'{W}_gap_{k}_a.png'))
                pg.click('[data-act=ok]')
            check(pg.locator('.fc-done').count() == 1, 'the fill-the-gap round should end')

        # 5b. "Which formula?" quick-fire: every question in the ticked chapters, right options, feedback, requeue, keys, resume
        wq = pg.evaluate('Object.values(FC._which())')
        deck_chs = {int(t.split('|')[0]) for t in topics}
        mine = [x for x in wq if x['ch'] in deck_chs]
        if mine:
            if pg.locator('[data-act=topics]').count():
                pg.click('[data-act=topics]')
            pg.click('[data-act=all]')
            pg.click('input[name=mode][value=which]', force=True); pg.click('input[name=len][value="0"]', force=True)
            pg.click('[data-act=start]'); pg.wait_for_selector('.fc-wopts')
            q = pg.evaluate('FC._state().sess.ids')
            check(sorted(q) == sorted(x['id'] for x in mine), f'quick-fire should hold every question of the ticked chapters ({len(q)} vs {len(mine)})')
            byid = {x['id']: x for x in wq}
            seen, wrong_done, k = [], None, 0
            while pg.locator('.fc-wopts').count() and k < 3 * len(mine):
                cid = pg.evaluate('FC._state().sess.ids[FC._state().sess.i]'); x = byid[cid]; seen.append(cid)
                opts = [int(v) for v in pg.eval_on_selector_all('[data-pick]', 'bs => bs.map(b => b.dataset.pick)')]
                check(x['a'] in opts and len(opts) == min(4, len(x['opts'])) and len(set(opts)) == len(opts), f'{cid}: options {opts} for answer {x["a"]}')
                check(pg.evaluate('document.documentElement.scrollWidth') <= W, f'{W}px {cid} quick-fire: page wider than the screen')
                if SHOTS and k in (0, 1):
                    pg.locator('#card').screenshot(path=os.path.join(SHOTS, f'{W}_which_{k}_q.png'))
                go_wrong = wrong_done is None and k == 2
                if go_wrong:
                    pg.click(f'[data-pick="{[o for o in opts if o != x["a"]][0]}"]'); wrong_done = cid
                    check(pg.locator('.fc-wo.wrong').count() == 1 and pg.locator('.fc-why.no').count() == 1, f'{cid}: a wrong pick should show ✗ and the reason')
                    ids = pg.evaluate('FC._state().sess.ids'); i = pg.evaluate('FC._state().sess.i')
                    check(ids[min(i + 4, len(ids) - 1)] == cid, 'a wrong quick-fire answer should come back 4 questions later')
                    check(pg.evaluate('FC._state().sess.streak') == 0, 'a wrong answer should reset the streak')
                elif k % 3 == 1:   # keyboard: the option's number, then Enter
                    pg.keyboard.press(str(opts.index(x['a']) + 1))
                    check(pg.locator('.fc-wo.right').count() == 1 and pg.locator('.fc-why.ok').count() == 1, f'{cid}: the number key should pick the option')
                else:
                    pg.click(f'[data-pick="{x["a"]}"]')
                    check(pg.locator('.fc-why.ok').count() == 1, f'{cid}: a right pick should say so')
                if SHOTS and k in (1, 2):
                    pg.locator('#card').screenshot(path=os.path.join(SHOTS, f'{W}_which_{k}_a.png'))
                if k == 5:     # the round survives a reload, on the answered question
                    pg.reload(); pg.wait_for_selector('.fc-resume'); pg.click('[data-act=resume]')
                    check(pg.locator('.fc-why').count() == 1, 'Continue should return to the answered quick-fire question')
                pg.keyboard.press('Enter') if k % 3 == 1 else pg.click('[data-act=next]')
                k += 1
            check(sorted(set(seen)) == sorted(x['id'] for x in mine) and seen.count(wrong_done) == 2, 'quick-fire should show each question once, the missed one twice')
            check(pg.locator('.fc-done').count() == 1 and 'Quick-fire finished' in pg.inner_text('.fc-done'), 'no quick-fire end screen')
            check(pg.evaluate(f'FC._state().k["{wrong_done}"].b') == 1, 'a question missed then got right should sit in box 1')
            if SHOTS:
                pg.screenshot(path=os.path.join(SHOTS, f'{W}_which_done.png'), full_page=True)
            # one chapter ticked → only its questions
            one = sorted({x['ch'] for x in mine})[0]
            pg.click('[data-act=topics]'); pg.click('[data-act=none]'); pg.check(f'input[data-ch="{one}"]')
            pg.click('[data-act=start]')
            check(all(byid[i]['ch'] == one for i in pg.evaluate('FC._state().sess.ids')), f'quick-fire with Ch {one} ticked drew other chapters')
            pg.click('[data-act=topics]'); pg.click('[data-act=drop]')
            pg.click('input[name=mode][value=random]', force=True)

        # 5c. the 10-minute sprint: cards (missed first) mixed with quick-fire, a clock, no Back, ends after the item on screen when time is up
        if pg.locator('[data-act=topics]').count():
            pg.click('[data-act=topics]')
        if pg.locator('[data-act=drop]').count():
            pg.click('[data-act=drop]')
        pg.click('[data-act=all]'); pg.click('input[name=mode][value=sprint]', force=True)
        pg.click('[data-act=start]'); pg.wait_for_selector('#timer')
        sq = pg.evaluate('FC._state().sess.ids')
        wset = set(pg.evaluate('Object.keys(FC._which())'))
        check(pg.evaluate('FC._state().sess.kind') == 'sprint' and len(set(sq)) == len(sq), 'the sprint round should list each item once')
        check(set(sq) == set(cards) | ({i for i in wset if byid[i]['ch'] in deck_chs} if mine else set()), 'the sprint should hold every card and quick-fire question of the ticked topics')
        if mine:
            nw = sum(1 for i in sq if i in wset)
            span = 3 * min(10, nw, (len(sq) - nw) // 2)   # the pattern holds while both kinds last
            check(all((i in wset) == (k % 3 == 2) for k, i in enumerate(sq[:span])), 'the sprint should go two cards, one quick-fire question')
        miss = [i for i in sq if pg.evaluate(f'(r => !!r && r.b === 0 && r.n > 0)(FC._state().k["{i}"])')]
        check(sq[:len(miss)] == miss or not miss, 'the sprint should start with the missed items')
        check(pg.locator('[data-act=prev]').count() == 0, 'the sprint has no Back button')
        t0 = pg.inner_text('#timer'); pg.wait_for_timeout(1300)
        check(t0.startswith('⏱ 10:00') or t0.startswith('⏱ 9:5'), f'the sprint clock should start at 10:00, shows {t0!r}')
        check(pg.inner_text('#timer') != t0, 'the sprint clock should count down')
        pg.click('[data-act=flip]'); pg.click('[data-act=ok]')
        if SHOTS:
            pg.screenshot(path=os.path.join(SHOTS, f'{W}_sprint.png'))
        pg.evaluate('FC._state().sess.left = 600'); pg.wait_for_timeout(1200)
        check("Time's up" in pg.inner_text('#timer') and pg.locator('.fc-done').count() == 0, 'when time is up the item on screen should stay')
        if pg.locator('.fc-wopts').count():
            pg.click('[data-pick]'); pg.click('[data-act=next]')
        else:
            pg.click('[data-act=flip]'); pg.click('[data-act=no]')
        check(pg.locator('.fc-done').count() == 1 and "Time's up" in pg.inner_text('.fc-done h2'), 'the sprint should end after the item on screen')
        if SHOTS:
            pg.screenshot(path=os.path.join(SHOTS, f'{W}_sprint_done.png'), full_page=True)
        pg.click('[data-act=topics]'); pg.click('input[name=mode][value=random]', force=True)

        # 6. #ch=7 ticks one chapter
        pg.goto('about:blank'); pg.goto(URL + f'#ch={CH}'); pg.wait_for_selector('.fc-panel')
        sel = pg.evaluate('FC._state().sel')
        check(sel and all(s.startswith(f'{CH}|') for s in sel), f'#ch={CH} should tick only Ch {CH}, got {sel[:3]}')
        check(pg.evaluate('document.documentElement.scrollWidth') <= W, f'{W}px setup: page wider than the screen')
        if ONLY is None:
            for a in pg.eval_on_selector_all('.fc-print a', 'as => as.map(a => a.href)'):
                check(exists(a), f'printable cards missing: {a} (run src/print_cards.py)')
        if SHOTS:
            pg.screenshot(path=os.path.join(SHOTS, f'{W}_setup.png'), full_page=True)
        check(not errs, f'{W}px script errors: {errs[:3]}')
        ctx.close()
    br.close()
if ONLY is not None:
    os.remove(PAGE)
print('\n'.join(bad) if bad else 'all checks passed')
sys.exit(1 if bad else 0)
