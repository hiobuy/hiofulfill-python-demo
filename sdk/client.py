"""HIOFULFILL Open API 客户端，仅依赖 Python 标准库。"""
import hashlib
import hmac
import json
import secrets
import time
from urllib.error import HTTPError
from urllib.parse import quote, urlencode
from urllib.request import HTTPRedirectHandler, Request, build_opener

ORIGIN = 'https://hub.hiobuy.com'
ROUTES = {
    'preview': '/preview', 'create': '', 'list': '', 'get': '',
    'detail': '/detail', 'pay': '/pay', 'cancel': '/cancel',
    'logistics': '/logistics/trace',
}


def sign(method: str, path: str, raw: bytes, secret: str, timestamp: str, nonce: str) -> dict:
    digest = hashlib.sha256(raw).hexdigest()
    canonical = '\n'.join((method.upper(), path, timestamp, nonce, digest))
    signature = hmac.new(secret.encode(), canonical.encode(), 'sha256').hexdigest()
    return {'bodyHash': digest, 'canonical': canonical, 'signature': signature}


class HioError(Exception):
    def __init__(self, status: int, response: dict):
        self.status = status
        self.response = response
        super().__init__(response.get('error', {}).get('message', f'HTTP {status}'))


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


class HioClient:
    def __init__(self, app_key: str, app_secret: str, auth_type: str = 'hmac'):
        if not app_key or not app_secret or any(c in app_key + app_secret for c in '\r\n'):
            raise ValueError('请检查 APP_KEY 和 APP_SECRET')
        if auth_type not in ('bearer', 'hmac'):
            raise ValueError('未知鉴权类型')
        self.app_key = app_key
        self._secret = app_secret
        self.auth_type = auth_type
        self.status = 0

    def prepare(self, action: str, data: dict, key: str | None = None) -> dict:
        """生成请求。返回值含认证信息，请勿直接输出。"""
        if action not in ROUTES:
            raise ValueError('未知接口')
        path = '/api/open/v1/orders' + ROUTES[action]
        method = 'GET' if action in ('get', 'list') else 'POST'
        if action == 'get':
            ref = data.get('orderRef')
            if not isinstance(ref, str) or ref in ('', '.', '..'):
                raise ValueError('请填写 orderRef')
            path += '/' + quote(ref, safe='')
        url = ORIGIN + path
        if action == 'list' and data:
            url += '?' + urlencode(data, quote_via=quote)
        raw = b'' if method == 'GET' else json.dumps(
            data, ensure_ascii=False, allow_nan=False, separators=(',', ':')
        ).encode()
        headers = {'Content-Type': 'application/json', 'X-Request-Id': secrets.token_hex(16)}
        if action == 'create':
            if not key or len(key) > 200 or not all('!' <= c <= '~' for c in key):
                raise ValueError('请提供稳定的 ASCII Idempotency-Key')
            headers['Idempotency-Key'] = key
        debug = None
        if self.auth_type == 'bearer':
            headers['Authorization'] = f'Bearer {self.app_key}:{self._secret}'
        else:
            timestamp = str(int(time.time()))
            nonce = secrets.token_hex(16)
            debug = sign(method, path, raw, self._secret, timestamp, nonce)
            headers.update({'X-Hio-AppKey': self.app_key, 'X-Hio-Timestamp': timestamp,
                            'X-Hio-Nonce': nonce, 'X-Hio-Signature': debug['signature']})
        return dict(method=method, url=url, raw=raw, headers=headers, debug=debug)

    def send(self, action: str, data: dict, key: str | None = None) -> dict:
        req = self.prepare(action, data, key)
        request = Request(req['url'], data=req['raw'] or None,
                          headers=req['headers'], method=req['method'])
        self.status = 0
        try:
            with build_opener(NoRedirect).open(request, timeout=30) as response:
                self.status = response.status
                body = json.load(response)
        except HTTPError as exc:
            self.status = exc.code
            with exc:
                raise HioError(exc.code, json.load(exc)) from exc
        if not isinstance(body, dict):
            raise ValueError('接口未返回 JSON 对象')
        return body

    def preview(self, data: dict) -> dict:
        return self.send('preview', data)

    def create(self, data: dict, idempotency_key: str) -> dict:
        return self.send('create', data, idempotency_key)

    def list(self, **query) -> dict:
        return self.send('list', query)

    def get(self, order_ref: str) -> dict:
        return self.send('get', {'orderRef': order_ref})

    def detail(self, order_id: str) -> dict:
        return self.send('detail', {'order_id': order_id})

    def pay(self, order_id: str, amount: int) -> dict:
        return self.send('pay', {'order_id': order_id, 'pay_amount': amount})

    def cancel(self, order_id: str, reason: str = 'buyer_request') -> dict:
        return self.send('cancel', {'order_id': order_id, 'cancel_reason': reason})

    def logistics(self, order_id: str) -> dict:
        return self.send('logistics', {'order_id': order_id})
