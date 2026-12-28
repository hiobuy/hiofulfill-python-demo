import hmac
import json
from sdk import verify
from .bootstrap import ROOT

if __name__ == '__main__':
    event = json.loads((ROOT / 'public/requests.json').read_text(encoding='utf-8'))['webhook']
    raw = json.dumps(event, separators=(',', ':')).encode()
    signature = hmac.new(b'demo-webhook', raw, 'sha256').hexdigest()
    print(verify(raw, signature, 'demo-webhook'))
