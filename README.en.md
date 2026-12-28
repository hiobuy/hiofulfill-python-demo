# HIOFULFILL Python Open API Demo

[中文](README.md) · **English** · [Русский](README.ru.md)

Explore the order API with the [Python SDK](sdk/), [command-line examples](examples/), and an offline web demo. The SDK supports Bearer tokens and HMAC-SHA256 signatures.

[API documentation](https://hub.hiobuy.com/portal/docs?lang=en) · [OpenAPI JSON](https://hub.hiobuy.com/openapi.json?lang=en) · [PHP demo](https://github.com/hiobuy/hiofulfill-php-demo/blob/main/README.en.md)

## Run locally

Use Python 3.10 or later. The demo uses only the standard library. All web assets are included. You can try the demo without npm, a database, or an API key.

```sh
git clone https://github.com/hiobuy/hiofulfill-python-demo.git
cd hiofulfill-python-demo
python server.py
```

Open [http://127.0.0.1:8081/?lang=en](http://127.0.0.1:8081/?lang=en). Keep the development server on your local machine. Do not expose it to the public internet.

### Try an order

The demo defaults to English. Use the language menu at the top to switch between Chinese, English, and Russian. Switching preserves the current form, mock orders, and request history. The browser remembers your choice. A link with `?lang=zh`, `?lang=en`, or `?lang=ru` overrides the saved language.

1. In **Product preview**, send the default request. Two items at ¥45.00 each, ¥8.00 shipping, and a simulated ¥4.50 service fee bring the total to **¥102.50**.
2. Select **Next**, check the variant, unit price, and shipping, then create the order. Send the same request again and check `idempotentHit`.
3. To confirm payment, use the integer value of `total.payment.amount` in fen (100 fen = ¥1). Try entering `10249` instead of `10250` to trigger HTTP 409, then restore the correct amount.
4. Cancel the paid order and check the order details to confirm that the hold was released. Alternatively, look up tracking to simulate shipment. After shipment, `pending: true` means the cancellation is under review. A refund has yet to be confirmed.
5. **Manual sourcing** and **ERP submission** skip the preview. You can edit JSON, copy code, and inspect the last 30 requests.

In mock mode, the local SDK prepares requests with demo credentials. The browser simulates single-item orders with a separate payment step. The wallet starts at ¥10,000 and the service fee is 5% of the merchandise value. Reloading or resetting the page clears the simulation. Live prices, validation rules, response fields, and statuses may differ.

## Command-line examples

Run these commands from the project root. By default, they print the request prepared with demo credentials. The webhook example verifies a signature locally.

```sh
python -m examples.preview
python -m examples.standard
python -m examples.webhook
```

| Example | Endpoint under `/api/open/v1` | Required scope |
|---|---|---|
| preview | POST /orders/preview | orders:write |
| standard / manual / erp | POST /orders | orders:write |
| pay / cancel | POST /orders/pay or POST /orders/cancel | orders:write |
| detail | POST /orders/detail | orders:read |
| list / get | GET /orders or GET /orders/{orderRef} | orders:read |
| logistics | POST /orders/logistics/trace | logistics:read |
| webhook | Local verification of X-Hio-Signature | Separate webhook secret |

## Use the live API

**The production endpoint is https://hub.hiobuy.com. Creating, paying for, or cancelling an order changes real data and can place or release a hold on funds.** Replace the sample products, order numbers, amounts, and images before testing.

1. Create a key in the [Developer Center](https://hub.hiobuy.com/portal/developer) with only the scopes you need. Copy `config_example.py` to `config_local.py`. Set the server environment variables `APP_KEY` and `APP_SECRET`. Set `WEBHOOK_SECRET` if you use webhooks. Keep credentials out of browser code, logs, and version control.
2. Set `LIVE = True` in the local configuration, choose `hmac` or `bearer`, and restart the server. Start with the read-only command `python -m examples.list --live`. The web demo asks for confirmation before a live write.
3. CLI writes also require your own UTF-8 JSON file and `--confirm-write`. **Running `python -m examples.standard ../my-order.json --live --confirm-write` creates a real order.** Put only one request body in the file, using the matching object in [requests.json](public/requests.json) as a guide. Store live request files outside the repository.
4. The examples use `payment_mode=manual` and the external order number as the idempotency key. Omitting the payment mode makes the API attempt to reserve funds automatically. After a timeout, look up the order first. For a retry, keep the parameters, order number, and idempotency key unchanged. The SDK generates a fresh nonce. Replaying a create request returns the original snapshot. Fetch the order details for its current status.

## Use the SDK in your project

Copy the entire `sdk/` directory and set up the local configuration described above. The example below reads the live order list. **The SDK sends real network requests.** Only the demo application simulates responses. Handle connection failures and non-JSON responses before deciding whether to retry.

```python
import config_local as config
from sdk import HioClient, HioError

if config.LIVE is not True:
    raise SystemExit('Enable live mode first')
client = HioClient(config.APP_KEY, config.APP_SECRET, config.AUTH_TYPE)
try:
    print(client.list(pageSize=5))
except HioError as exc:
    print(exc.status, exc.response.get('error', {}).get('code'))
```

To sign a request, join the uppercase HTTP method, URL path without the query string, Unix timestamp in seconds, nonce, and SHA-256 hex digest of the raw body with newline characters. Compute HMAC-SHA256 over the result. Use an empty body for GET. In mock mode, **Signature** shows the signing steps. Live mode keeps authentication headers on the server.

## Webhooks

**Verify webhook** uses the original JSON bytes. In mock mode, leave the signature blank to generate one. Change one character in the payload and paste the original signature to test rejection. The receiver checks `X-Hio-Signature` before parsing the body.

To test delivery, create the local configuration, set `WEBHOOK_SECRET`, and send a signed POST to `/webhook` on the local server. The receiver deduplicates events by `id` and saves raw payloads in `var/`, which Git ignores. The inbox shows the ten most recent events. External services cannot reach your loopback address. Deploy a separate production receiver and commit business changes and deduplication records in the same transaction.

## Tests

```sh
python -m unittest discover -s tests
# Optional browser simulation tests with Node.js 22+
node tests/mock.cjs
node tests/i18n.cjs
```

The interface uses Alpine.js 3.17.6 and Tailwind CSS 4.3.5. See [THIRD_PARTY.txt](THIRD_PARTY.txt) for third-party notices. To rebuild the stylesheet, install `tailwindcss@4.3.5` and `@tailwindcss/cli@4.3.5` locally, then run `npx @tailwindcss/cli -i style.css -o public/app.css --minify`.
