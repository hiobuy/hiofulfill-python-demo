"""仅供本机调试的 Web Demo。"""
import json
import hmac
import re
import sys
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

from sdk import HioClient, HioError, receive, verify

ROOT = Path(__file__).resolve().parent
if (ROOT / 'config_local.py').exists():
    import config_local as config
else:
    import config_example as config

STATIC = {
    '/': ('index.html', 'text/html; charset=utf-8'),
    '/requests.json': ('requests.json', 'application/json'),
    '/i18n.js': ('i18n.js', 'text/javascript'),
    '/mock.js': ('mock.js', 'text/javascript'),
    '/app.js': ('app.js', 'text/javascript'),
    '/alpine.min.js': ('alpine.min.js', 'text/javascript'),
    '/app.css': ('app.css', 'text/css'),
    '/logo.svg': ('logo.svg', 'image/svg+xml'),
}
INBOX = ROOT / 'var'


def dispatch(payload: dict) -> dict:
    op = payload['op']
    data = payload.get('data', {})
    key = payload.get('key')
    live = config.LIVE is True
    if op == 'info':
        return {'language': 'Python', 'live': live, 'auth': config.AUTH_TYPE if live else 'hmac'}
    if op == 'inbox':
        files = sorted(INBOX.glob('*.json'), key=lambda f: f.stat().st_mtime, reverse=True)
        return {'events': [f.read_bytes().decode() for f in files[:10]]}
    if op == 'webhook':
        raw = payload['raw'].encode()
        signature = payload.get('signature', '')
        secret = config.WEBHOOK_SECRET if live else 'demo-webhook'
        if not live and not signature:
            signature = hmac.new(secret.encode(), raw, 'sha256').hexdigest()
        valid = verify(raw, signature, secret)
        return {'status': 200 if valid else 401, 'body': {'valid': valid, 'signature': signature}}
    if not isinstance(data, dict):
        raise ValueError('请求参数格式有误')
    if not live:
        req = HioClient('demo', 'demo-secret').prepare(op, data, key)
        return {'debug': req['debug'], 'headers': req['headers'], 'raw': req['raw'].decode()}
    if payload.get('live') is not True or (
        op in ('create', 'pay', 'cancel') and payload.get('confirm') != op
    ):
        raise ValueError('请重新确认真实操作')
    client = HioClient(config.APP_KEY, config.APP_SECRET, config.AUTH_TYPE)
    try:
        body = client.send(op, data, key)
        return {'status': client.status, 'body': body}
    except HioError as exc:
        return {'status': exc.status, 'body': exc.response}


class DemoHandler(BaseHTTPRequestHandler):
    def respond(self, status, body, mime='application/json'):
        if not isinstance(body, bytes):
            body = json.dumps(body, ensure_ascii=False).encode()
        self.send_response(status)
        self.send_header('Content-Type', mime)
        self.send_header('Content-Length', str(len(body)))
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        resource = STATIC.get(urlsplit(self.path).path)
        if not resource:
            return self.respond(404, {})
        name, mime = resource
        self.respond(200, (ROOT / 'public' / name).read_bytes(), mime)

    def do_POST(self):
        try:
            size = int(self.headers.get('Content-Length', '0'))
            if size < 0 or size > 262144:
                return self.respond(413, {})
            raw = self.rfile.read(size)
            if self.path == '/webhook':
                fresh = receive(raw, self.headers.get('X-Hio-Signature', ''),
                                config.WEBHOOK_SECRET, INBOX)
                return self.respond(200, {'received': True, 'duplicate': not fresh})
            host = self.headers.get('Host', '')
            if (self.path != '/api' or not re.fullmatch(r'(127\.0\.0\.1|localhost)(:\d+)?', host)
                    or self.headers.get('Origin') != 'http://' + host
                    or self.headers.get('X-Demo') != '1'):
                return self.respond(403, {'error': '仅限在本机演示页面操作'})
            self.respond(200, dispatch(json.loads(raw)))
        except (ValueError, TypeError, KeyError, AttributeError):
            self.respond(400, {'error': '请检查请求参数、密钥和返回格式。写操作请先查单。'})
        except OSError:
            self.respond(502, {'error': '连接或写入失败，写操作请先查单再重试。'})


if __name__ == '__main__':
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8081
    with ThreadingHTTPServer(('127.0.0.1', port), DemoHandler) as server:
        print(f'http://127.0.0.1:{port}', flush=True)
        server.serve_forever()
