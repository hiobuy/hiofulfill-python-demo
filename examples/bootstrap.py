import argparse
import json
from pathlib import Path

from sdk import HioClient

ROOT = Path(__file__).resolve().parents[1]


def show(value):
    print(json.dumps(value, indent=2, ensure_ascii=False))


def example(name):
    parser = argparse.ArgumentParser()
    parser.add_argument('file', type=Path, nargs='?')
    parser.add_argument('--live', action='store_true')
    parser.add_argument('--confirm-write', action='store_true')
    args = parser.parse_args()
    op = 'create' if name in ('standard', 'manual', 'erp') else name
    if args.live and op in ('create', 'pay', 'cancel') and not (args.file and args.confirm_write):
        parser.error('真实写操作需要自备 JSON 文件及 --live --confirm-write')
    if args.file:
        data = json.loads(args.file.read_text(encoding='utf-8'))
    else:
        data = json.loads((ROOT / 'public/requests.json').read_text(encoding='utf-8'))[name]
    key = None
    if op == 'create':
        if data.get('payment_mode') != 'manual':
            parser.error('本示例要求 payment_mode=manual')
        key = data.get('external_order_id') or data.get('externalOrderNo')
    if not args.live:
        req = HioClient('demo', 'demo-secret').prepare(op, data, key)
        show({**req, 'raw': req['raw'].decode()})
        raise SystemExit
    if not (ROOT / 'config_local.py').exists():
        parser.error('请先创建 config_local.py')
    import config_local as config
    if config.LIVE is not True:
        parser.error('请在 config_local.py 中明确启用 LIVE')
    return HioClient(config.APP_KEY, config.APP_SECRET, config.AUTH_TYPE), data, key
