# Study Hub — one website for every guide, cheat sheet and lab

The Study Hub is a small website made from this repository. Open one address on a phone, tablet or computer and
everything is there:

- **Read online** — every chapter of Applied Maths and Accountancy as a web page (Notes, Cheat sheet, One-glance),
  with a **Topics** menu that jumps straight to "15.7 Methods of Calculating Depreciation". Text reflows on a phone,
  and each page remembers where you stopped.
- **Labs** — all interactive labs, unchanged.
- **PDFs** — the printable books open in the built-in reader (page by page, remembers the page) or download.
- **Search** — type "disposal", "GST" or "limits" to find chapters, single topics and labs.
- **Continue where you left off**, a home-screen icon, and offline copies of everything already opened.

## Run it on this computer

```bash
py -3.10 tools/serve_site.py --add-user NAME
```

```bash
py -3.10 tools/serve_site.py
```

Then open **http://127.0.0.1:8800/** or **http://localhost:8800/** and sign in. Stop the server with Ctrl+C.
Each address keeps its own sign-in, progress and offline copy (the browser treats them as different sites), so pick one
and stick to it. Only one Study Hub can run on a port: a second one stops with "Port 8800 is already in use"
(close the other window, or start with `--port 8801`).

**Starts by itself:** a "Study Hub" shortcut in the Windows Startup folder (Win+R → `shell:startup`) runs
`tools/start_hub_hidden.vbs` at every sign-in: the Hub on port 8800, hidden, in Wi-Fi mode (log: `%TEMP%\study-hub.log`).
Delete that shortcut to stop it starting by itself. The Command Center's Start buttons still work; if the Hub is already
running, a second start just stops. Pages, labs and the Accounting Universe are read from this folder on every request,
so changes show on a refresh; only a change to `tools/serve_site.py` needs the Hub restarted.

Without `--lan` only this computer can open it (the Wi-Fi address is refused on purpose). To use it on a phone at home
(same Wi-Fi), start it with `--lan`: then 127.0.0.1, localhost and the Wi-Fi address all work. The script prints an address such as
`http://192.168.1.5:8800/` to type on the phone. Windows may ask to allow Python through the firewall — allow it on
private networks. (Offline copies and the home-screen app only work on `127.0.0.1`/`localhost` or a real `https://`
address; over the Wi-Fi address everything else works.)

## Logins

| Task | Command |
|---|---|
| Add a person (asks for the password twice) | `py -3.10 tools/serve_site.py --add-user NAME` |
| See who can sign in | `py -3.10 tools/serve_site.py --list-users` |
| Remove a person (signs them out everywhere) | `py -3.10 tools/serve_site.py --remove-user NAME` |
| Change a password | run `--add-user NAME` again |

Passwords are kept only as salted hashes in `site/users.local.json`, which is git-ignored and never leaves this
computer. A sign-in lasts 30 days on that device.

## Add new study material

1. Put the file in the repository (for example a new PDF in `CBSE-11/Accountancy/`, or a new lab HTML).
2. Add one line for it in **`site/library.json`** — under `labs`, `guides` or `more` of the right subject, or add a whole
   new subject block. New chapter PDFs and lab entries in the subjects' `labs.json` are picked up automatically.
3. Rebuild the catalogue and the reading pages:

   ```bash
   py -3.10 tools/build_site.py
   ```

4. Reload the browser. Run this step every time the PDF fragments (`src/frag/*.html`) change, so the web pages match the PDFs.

### Apps (the Accounting Universe)

Apps listed under the top-level `featured` in `library.json` (`title`, `note`, `path`, `icon`, `sec`) get a large card at the
top of the home page, under the search box (on "All" and on their own subject).

A web app that has a screen for a chapter is listed under the subject's `chapters.apps` in `library.json`:
`{"title", "path", "routes": {"<chapter>": "#/<screen>"}, "what": {"<chapter>": "screen name"}, "offline": [folders]}`.
The build then gives each of those chapters a **🌐 Practise** pill on the home page and a **🌐 Practise** button on its
reading pages, and adds every `.html/.js/.css` file in the `offline` folders to the subject's **Save for offline**.
The app itself links back with **← Study Hub**. Today: the Accounting Universe for Accountancy chapters 5, 6, 7, 8, 9, 14, 15,
17 and 18; add a route there when it gains a screen for another chapter, then rebuild.

## Check that everything works

With the server running, sign in as a test user and run:

```bash
py -3.10 tools/test_site.py NAME PASSWORD
```

It signs in, checks that every link answers, opens every reading page at phone width, tests the topic menu, the PDF
reader, offline copies and sign-out, and saves screenshots in `_preview/site/` (git-ignored).

## Files

| File | What it is |
|---|---|
| `index.html` (repo root) | the home page |
| `sw.js` (repo root) | offline support (service worker); bump `VERSION` if the app files change a lot |
| `site/library.json` | **hand-edited** list of what the hub shows |
| `site/catalog.json` | generated by `tools/build_site.py` — do not edit |
| `site/read/<subject>/*.html` | generated reading pages, one per chapter fragment, plus `index.html` contents |
| `site/read.css`, `site/reader.js` | reading-page layout (re-sizes the A4 stylesheet for screens), topic menu, resume |
| `site/app.css`, `site/app.js` | home page; colours are the same tokens as the labs (`kit.css`) |
| `site/view.html`, `site/viewer.js`, `site/vendor/pdfjs/` | PDF reader (Mozilla PDF.js 3.11.174, Apache-2.0) |
| `site/login.html` | sign-in page used by the server |
| `site/manifest.webmanifest`, `site/icons/` | home-screen app icon |
| `tools/serve_site.py` | the server with the login (Python standard library only) |
| `tools/build_site.py`, `tools/test_site.py` | build and test |

## Later: put it on the internet

Everything is plain files, so any static host works. The login above lives in `tools/serve_site.py`, so a host needs
its own equivalent: on **Cloudflare Pages** that is a small `functions/_middleware.js` using the same signed-cookie
idea, with the password hashes stored as a secret setting. Nothing in the pages has to change.
