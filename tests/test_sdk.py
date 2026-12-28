import hmac
from pathlib import Path
import tempfile
import unittest

from sdk import HioClient, receive, sign, verify


class ClientTest(unittest.TestCase):
    def test_signing(self):
        client = HioClient('test', 'test-secret')
        req = client.prepare('detail', {'order_id': '测试/123'})
        result = sign('POST', '/api/open/v1/orders/detail', req['raw'], 'test-secret', '1700000000', 'abc')
        self.assertEqual(result['signature'], '7a1f32daa777076f4ffbf64b30b7539fd46b5bedcf4dcf5a580d7f74c1ab1a15')
        query = client.prepare('list', {'pageSize': 2})
        self.assertEqual(query['raw'], b'')
        self.assertNotIn('?', query['debug']['canonical'])
        self.assertTrue(client.prepare('get', {'orderRef': 'A B'})['url'].endswith('/A%20B'))
        bearer = HioClient('test', 'secret', 'bearer')
        self.assertEqual(bearer.prepare('list', {})['headers']['Authorization'], 'Bearer test:secret')

    def test_retry(self):
        client = HioClient('test', 'test-secret')
        a, b = [client.prepare('create', {'channel': 'manual'}, 'test')['headers'] for _ in range(2)]
        self.assertEqual(a['Idempotency-Key'], b['Idempotency-Key'])
        self.assertNotEqual(a['X-Hio-Nonce'], b['X-Hio-Nonce'])

    def test_webhook(self):
        raw = b'{"id":"WHK-1"}'
        sig = hmac.new(b'test', raw, 'sha256').hexdigest()
        self.assertFalse(verify(raw + b' ', sig, 'test'))
        with tempfile.TemporaryDirectory() as folder:
            self.assertTrue(receive(raw, sig, 'test', Path(folder)))
            self.assertFalse(receive(raw, sig, 'test', Path(folder)))
