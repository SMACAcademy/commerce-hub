"""Serve the Study Hub (the whole repo) on this computer, with a simple name + password login.

  py -3.10 tools/serve_site.py --add-user NAME          add a person (asks for the password twice)
  py -3.10 tools/serve_site.py                           start → http://127.0.0.1:8800
  py -3.10 tools/serve_site.py --lan                     also reachable from a phone on the same Wi-Fi
  py -3.10 tools/serve_site.py --list-users | --remove-user NAME | --no-login | --port 9000

Passwords are stored only as salted PBKDF2 hashes in site/users.local.json (git-ignored, never committed).
Signing in sets a signed cookie valid for 30 days. Removing a user signs them out everywhere.
Only Python's standard library is used.
"""
import argparse, base64, getpass, hashlib, hmac, http.server, json, os, secrets, socket, sys, time, urllib.parse

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
USERS_DEFAULT = os.path.join(ROOT, 'site', 'users.local.json')
LOGIN_HTML = os.path.join(ROOT, 'site', 'login.html')
COOKIE = 'hub_session'
DAYS = 30
ITER = 200_000
PUBLIC = ('/login', '/site/icons/', '/site/manifest.webmanifest', '/favicon.ico')


# ---------- users ----------
def load_users(path):
    if os.path.isfile(path):
        with open(path, encoding='utf-8') as f:
            return json.load(f)
    return {'secret': secrets.token_hex(32), 'users': {}}


def save_users(path, data):
    with open(path, 'w', encoding='utf-8', newline='\n') as f:
        json.dump(data, f, indent=1)


def pw_hash(pw, salt):
    return hashlib.pbkdf2_hmac('sha256', pw.encode('utf-8'), bytes.fromhex(salt), ITER).hex()


def add_user(path, name, pw):
    data = load_users(path)
    salt = secrets.token_hex(16)
    data['users'][name.strip().lower()] = {'display': name.strip(), 'salt': salt, 'hash': pw_hash(pw, salt), 'iter': ITER, 'added': time.strftime('%Y-%m-%d')}
    save_users(path, data)


def check_user(data, name, pw):
    u = data['users'].get((name or '').strip().lower())
    if not u:
        pw_hash(pw or '', secrets.token_hex(16))  # same cost either way
        return None
    h = hashlib.pbkdf2_hmac('sha256', (pw or '').encode('utf-8'), bytes.fromhex(u['salt']), u.get('iter', ITER)).hex()
    return u if hmac.compare_digest(h, u['hash']) else None


# ---------- signed cookie: base64(name).expiry.signature ----------
def sign(secret, name, exp):
    msg = f'{name}.{exp}'.encode()
    return hmac.new(bytes.fromhex(secret), msg, hashlib.sha256).hexdigest()


def make_cookie(secret, key):
    exp = int(time.time()) + DAYS * 86400
    n = base64.urlsafe_b64encode(key.encode()).decode().rstrip('=')
    return f'{n}.{exp}.{sign(secret, n, exp)}', exp


def read_cookie(data, header):
    if not header:
        return None
    for part in header.split(';'):
        k, _, v = part.strip().partition('=')
        if k != COOKIE:
            continue
        try:
            n, exp, sig = v.split('.')
            if int(exp) < time.time() or not hmac.compare_digest(sig, sign(data['secret'], n, int(exp))):
                return None
            key = base64.urlsafe_b64decode(n + '=' * (-len(n) % 4)).decode()
            return data['users'].get(key)
        except Exception:
            return None
    return None


# ---------- server ----------
class Handler(http.server.SimpleHTTPRequestHandler):
    users_path = USERS_DEFAULT
    login_on = True
    extensions_map = dict(http.server.SimpleHTTPRequestHandler.extensions_map,
                          **{'.webmanifest': 'application/manifest+json', '.mjs': 'text/javascript', '.js': 'text/javascript',
                             '.svg': 'image/svg+xml', '.json': 'application/json', '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})

    def __init__(self, *a, **k):
        super().__init__(*a, directory=ROOT, **k)

    # Accountancy Learning App is built (cd Accountancy-Master && AM_EXPORT=1 AM_BASE_PATH=/commerce-hub/accountancy npm run build)
    # into Accountancy-Master/out; the website serves it at accountancy/ and the app asks for /commerce-hub/accountancy/...
    APP_DIRS = {'/commerce-hub/accountancy': 'Accountancy-Master/out', '/accountancy': 'Accountancy-Master/out'}

    def translate_path(self, path):
        p = urllib.parse.urlsplit(path).path
        for pre, d in self.APP_DIRS.items():
            if p == pre or p.startswith(pre + '/'):
                rest = [x for x in urllib.parse.unquote(p[len(pre):]).split('/') if x and x != '..']
                fp = os.path.join(ROOT, *d.split('/'), *rest)
                if not os.path.isfile(fp) and os.path.isfile(fp + '.html'):   # a clean URL (start → start.html), as GitHub Pages does
                    fp += '.html'
                elif os.path.isdir(fp):
                    fp = os.path.join(fp, 'index.html')
                return fp
        return super().translate_path(path)

    # quieter log: only problems
    def log_message(self, fmt, *args):
        if len(args) >= 2 and str(args[1])[:1] in '45':
            sys.stderr.write('%s  %s\n' % (self.log_date_time_string(), fmt % args))

    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache')
        self.send_header('X-Content-Type-Options', 'nosniff')
        super().end_headers()

    def blocked(self, path):
        p = urllib.parse.unquote(path).replace('\\', '/')
        parts = [s for s in p.split('/') if s]
        return any(s.startswith('.') for s in parts) or p.endswith('users.local.json') or (parts and parts[0] == 'tools') or '..' in parts

    def user(self):
        if not self.login_on:
            return {'display': None}
        return read_cookie(load_users(self.users_path), self.headers.get('Cookie'))

    def send_html(self, code, html, headers=()):
        body = html.encode('utf-8')
        self.send_response(code)
        self.send_header('Content-Type', 'text/html; charset=utf-8')
        self.send_header('Content-Length', str(len(body)))
        for k, v in headers:
            self.send_header(k, v)
        self.end_headers()
        if self.command != 'HEAD':
            self.wfile.write(body)

    def redirect(self, to, headers=()):
        self.send_response(303)
        self.send_header('Location', to)
        for k, v in headers:
            self.send_header(k, v)
        self.send_header('Content-Length', '0')
        self.end_headers()

    def login_page(self, nxt='/', error=''):
        try:
            title = json.load(open(os.path.join(ROOT, 'site', 'catalog.json'), encoding='utf-8')).get('title', 'Study Hub')
        except Exception:
            title = 'Study Hub'
        html = open(LOGIN_HTML, encoding='utf-8').read()
        esc = lambda s: s.replace('&', '&amp;').replace('<', '&lt;').replace('"', '&quot;')
        html = html.replace('{{TITLE}}', esc(title)).replace('{{NEXT}}', esc(nxt)).replace('{{ERROR}}', f'<div class="err">{esc(error)}</div>' if error else '')
        self.send_html(200, html)

    def safe_next(self, nxt):
        return nxt if nxt and nxt.startswith('/') and not nxt.startswith('//') and not nxt.startswith('/login') else '/'

    def route(self):
        url = urllib.parse.urlsplit(self.path)
        path = url.path
        if self.blocked(path):
            return self.send_error(404)
        if path == '/login' and self.command in ('GET', 'HEAD'):
            nxt = urllib.parse.parse_qs(url.query).get('next', ['/'])[0]
            if self.user():
                return self.redirect(self.safe_next(nxt))
            return self.login_page(self.safe_next(nxt))
        if path == '/logout':
            return self.redirect('/login', [('Set-Cookie', f'{COOKIE}=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax')])
        u = self.user()
        if u is None and not path.startswith(PUBLIC):
            accept = self.headers.get('Accept', '')
            if path == '/' or path.endswith('.html') or 'text/html' in accept:
                return self.redirect('/login?next=' + urllib.parse.quote(self.path, safe=''))
            return self.send_error(401, 'Sign in first')
        if path == '/api/me':
            body = json.dumps({'name': u.get('display') if u else None}).encode()
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.send_header('Content-Length', str(len(body)))
            self.end_headers()
            if self.command != 'HEAD':
                self.wfile.write(body)
            return
        return super().do_GET() if self.command == 'GET' else super().do_HEAD()

    def do_GET(self):
        self.route()

    def do_HEAD(self):
        self.route()

    def do_POST(self):
        if urllib.parse.urlsplit(self.path).path != '/login':
            return self.send_error(405)
        n = min(int(self.headers.get('Content-Length') or 0), 10_000)
        form = urllib.parse.parse_qs(self.rfile.read(n).decode('utf-8', 'replace'))
        name, pw = form.get('name', [''])[0], form.get('password', [''])[0]
        nxt = self.safe_next(form.get('next', ['/'])[0])
        data = load_users(self.users_path)
        u = check_user(data, name, pw)
        if not u:
            time.sleep(0.6)
            return self.login_page(nxt, 'That name or password is not right. Try again.')
        val, _ = make_cookie(data['secret'], name.strip().lower())
        self.redirect(nxt, [('Set-Cookie', f'{COOKIE}={val}; Path=/; Max-Age={DAYS * 86400}; HttpOnly; SameSite=Lax')])

    def list_directory(self, path):
        self.send_error(404)
        return None


def lan_ips():
    ips = set()
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(('10.255.255.255', 1))
        ips.add(s.getsockname()[0])
        s.close()
    except Exception:
        pass
    try:
        for ip in socket.gethostbyname_ex(socket.gethostname())[2]:
            if not ip.startswith('127.'):
                ips.add(ip)
    except Exception:
        pass
    return sorted(ips)


class Server(http.server.ThreadingHTTPServer):
    """One server per port. Python's default lets a second server bind the same port on Windows; the two then split the
    requests at random (one may have other users or older files). Claim the port exclusively instead."""
    allow_reuse_address = os.name != 'nt'
    daemon_threads = True
    # Python's default waiting queue is 5 connections. A browser opening a page (scripts, styles, offline-cache fetches)
    # easily goes past that, and Windows then drops the extra connections, so a page stalls at random. Allow a real queue.
    request_queue_size = 128

    def server_bind(self):
        if hasattr(socket, 'SO_EXCLUSIVEADDRUSE'):
            self.socket.setsockopt(socket.SOL_SOCKET, socket.SO_EXCLUSIVEADDRUSE, 1)
        if self.address_family == socket.AF_INET6 and self.server_address[0] == '::':
            self.socket.setsockopt(socket.IPPROTO_IPV6, socket.IPV6_V6ONLY, 0)   # '::' also answers IPv4 (dual stack)
        super().server_bind()


class Server6(Server):
    address_family = socket.AF_INET6


def port_busy(e):
    return getattr(e, 'winerror', None) in (10048, 10013) or e.errno in (98, 48)


def make_servers(lan, port, handler):
    """Where the Hub listens. "localhost" means ::1 (IPv6) first on Windows, then 127.0.0.1 — so listen on both loopback
    addresses, and localhost always reaches the Hub (not whatever else might hold [::1]:port). With --lan, one dual-stack
    socket on '::' answers on every address: 127.0.0.1, localhost and the computer's Wi-Fi/LAN address."""
    if lan:
        try:
            return [Server6(('::', port), handler)]
        except OSError as e:
            if port_busy(e):
                raise
            return [Server(('0.0.0.0', port), handler)]        # no IPv6 on this computer
    servers = [Server(('127.0.0.1', port), handler)]
    try:
        servers.append(Server6(('::1', port), handler))
    except OSError as e:
        if port_busy(e):
            for x in servers:
                x.server_close()
            raise
        # no IPv6 loopback on this computer: localhost then falls back to 127.0.0.1 by itself
    return servers


def main():
    ap = argparse.ArgumentParser(description='Serve the Study Hub with a simple login.')
    ap.add_argument('--port', type=int, default=8800)
    ap.add_argument('--lan', action='store_true', help='listen on the Wi-Fi network too (for testing on a phone)')
    ap.add_argument('--no-login', action='store_true', help='open access (no sign-in)')
    ap.add_argument('--users', default=USERS_DEFAULT, help=argparse.SUPPRESS)
    ap.add_argument('--add-user', metavar='NAME')
    ap.add_argument('--password', help=argparse.SUPPRESS)
    ap.add_argument('--remove-user', metavar='NAME')
    ap.add_argument('--list-users', action='store_true')
    a = ap.parse_args()

    if a.add_user:
        pw = a.password
        if pw is None:
            pw = getpass.getpass(f'Password for {a.add_user}: ')
            if pw != getpass.getpass('Type it again: '):
                sys.exit('The two passwords did not match. Nothing was changed.')
        if len(pw) < 4:
            sys.exit('Use at least 4 characters.')
        add_user(a.users, a.add_user, pw)
        print(f'Added {a.add_user}. They can now sign in.')
        return
    if a.remove_user:
        data = load_users(a.users)
        if data['users'].pop(a.remove_user.strip().lower(), None) is None:
            sys.exit(f'No user called {a.remove_user}.')
        save_users(a.users, data)
        print(f'Removed {a.remove_user}; they are signed out everywhere.')
        return
    if a.list_users:
        data = load_users(a.users)
        print('\n'.join(f"{u['display']}  (added {u.get('added', '?')})" for u in data['users'].values()) or 'No users yet.')
        return

    Handler.users_path, Handler.login_on = a.users, not a.no_login
    if Handler.login_on:
        data = load_users(a.users)
        if not data['users']:
            sys.exit('No one can sign in yet. First add a person, for example:\n  py -3.10 tools/serve_site.py --add-user NAME')
        if not os.path.isfile(a.users):
            save_users(a.users, data)
    try:
        servers = make_servers(a.lan, a.port, Handler)
    except OSError:
        sys.exit(f'Port {a.port} is already in use — is another Study Hub (or another program) already running on it? Close it first '
                 f'(or start this one on another port: --port {a.port + 1}).')
    print(f'Study Hub is running → http://127.0.0.1:{a.port}/  or  http://localhost:{a.port}/   ({"login on" if Handler.login_on else "NO login"})')
    if a.lan:
        for ip in lan_ips():
            print(f'  on a phone (same Wi-Fi): http://{ip}:{a.port}/')
        print('  If the phone cannot connect, allow Python through Windows Firewall (private networks).')
    else:
        print('  Only this computer can open it. For a phone or another computer on the same Wi-Fi, start it with --lan.')
    print('Press Ctrl+C to stop.')
    import threading
    for x in servers[1:]:
        threading.Thread(target=x.serve_forever, daemon=True).start()
    try:
        servers[0].serve_forever()
    except KeyboardInterrupt:
        print('\nStopped.')


if __name__ == '__main__':
    main()
