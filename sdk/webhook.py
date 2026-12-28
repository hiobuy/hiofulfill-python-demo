import hashlib
import hmac
import json
import os
from pathlib import Path
import tempfile


def verify(raw: bytes, signature: str, secret: str) -> bool:
    expected = hmac.new(secret.encode(), raw, 'sha256').hexdigest()
    return bool(secret) and signature.isascii() and hmac.compare_digest(expected, signature.lower())


def receive(raw: bytes, signature: str, secret: str, directory: Path) -> bool:
    """验签后原子写入本地收件箱。重复事件返回 False。"""
    if not verify(raw, signature, secret):
        raise ValueError('Webhook 验签失败')
    event = json.loads(raw)
    event_id = event.get('id') if isinstance(event, dict) else None
    if not isinstance(event_id, str) or not event_id:
        raise ValueError('缺少事件 ID')
    directory.mkdir(mode=0o700, parents=True, exist_ok=True)
    target = directory / (hashlib.sha256(event_id.encode()).hexdigest() + '.json')
    with tempfile.NamedTemporaryFile(dir=directory, delete=False) as tmp:
        tmp.write(raw)
    try:
        os.link(tmp.name, target)
        return True
    except FileExistsError:
        return False
    finally:
        os.unlink(tmp.name)
