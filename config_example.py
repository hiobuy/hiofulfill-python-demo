import os

LIVE = False
AUTH_TYPE = 'hmac'  # 或 bearer
APP_KEY = os.getenv('APP_KEY', '')
APP_SECRET = os.getenv('APP_SECRET', '')
WEBHOOK_SECRET = os.getenv('WEBHOOK_SECRET', '')
