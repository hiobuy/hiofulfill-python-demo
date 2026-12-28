# HIOFULFILL Python Open API Demo

[English](README.md) · **中文** · [Русский](README.ru.md)

Python 接入示例，含可单独使用的 [SDK](sdk/)、[命令行示例](examples/) 和离线 Web Demo。支持 Bearer 和 HMAC-SHA256。

[中文接口文档](https://hub.hiobuy.com/portal/docs?lang=zh) · [OpenAPI JSON](https://hub.hiobuy.com/openapi.json?lang=zh) · [PHP 示例](https://github.com/hiobuy/hiofulfill-php-demo/blob/main/README.zh.md)

## 本地启动

需要 Python 3.10+，仅使用标准库。页面资源已包含在仓库中，无需 npm、数据库或 API Key。

```sh
git clone https://github.com/hiobuy/hiofulfill-python-demo.git
cd hiofulfill-python-demo
python server.py
```

打开 [http://127.0.0.1:8081/?lang=zh](http://127.0.0.1:8081/?lang=zh)。仅供本机开发，请勿将演示服务直接暴露到公网。

首次访问默认使用英文。顶部可切换中文、English 和 Русский，浏览器会记住选择。切换语言不会清空表单、模拟订单和请求记录。链接中的 `?lang=zh`、`?lang=en` 或 `?lang=ru` 优先于上次选择。

1. 在「商品预览」发送默认样例，2 件 × ¥45.00 + ¥8.00 运费 + ¥4.50 模拟服务费 = ¥102.50。
2. 点击「下一步」核对带入的规格、单价和运费，创建订单。再次发送相同请求，观察 `idempotentHit`。
3. 确认支付时使用 `total.payment.amount` 的整数分。试着少填 1 分，观察 409 错误，再恢复正确金额。
4. 支付后可取消并查详情确认解冻，或查询物流模拟卖家发货。发货后取消返回 `pending: true`，不代表已退款。
5. 切换到「手动代购」或「ERP 推单」可以跳过商品预览。可编辑 JSON、复制代码、查看最近 30 条请求记录。

模拟模式用本地 SDK 和演示密钥准备请求，浏览器模拟单商品、分步支付的响应。初始钱包 ¥10,000，服务费按商品金额的 5% 模拟。刷新或重置清空模拟数据。价格、校验规则、响应字段及状态以真实接口为准。

## 命令行示例

从项目根目录运行。默认仅输出用演示密钥构造的请求，Webhook 示例执行本地验签。

```sh
python -m examples.preview
python -m examples.standard
python -m examples.webhook
```

| 示例名 | 接口（前缀 `/api/open/v1`） | 权限 |
|---|---|---|
| preview | POST /orders/preview | orders:write |
| standard / manual / erp | POST /orders | orders:write |
| pay / cancel | POST /orders/pay 或 /orders/cancel | orders:write |
| detail | POST /orders/detail | orders:read |
| list / get | GET /orders 或 /orders/{orderRef} | orders:read |
| logistics | POST /orders/logistics/trace | logistics:read |
| webhook | 本地校验 X-Hio-Signature | 独立回调密钥 |

## 真实接口

**真实地址为 https://hub.hiobuy.com。建单、支付、取消会改变业务数据或冻结资金。** 真实联调前替换样例商品、单号、金额和图片。

1. 在[开发者中心](https://hub.hiobuy.com/portal/developer)创建最小权限的密钥。复制 `config_example.py` 为 `config_local.py`，设置服务端环境变量 `APP_KEY`、`APP_SECRET`。可选 `WEBHOOK_SECRET`。不要将密钥写入网页、日志或版本库。
2. 在本地配置中设置 `LIVE = True`，可选 `hmac` 或 `bearer`，重启服务。先用 `python -m examples.list --live` 只读验证。网页真实写入会弹窗确认。
3. CLI 真实写操作还需自备 UTF-8 JSON 文件和 `--confirm-write`。例如 `python -m examples.standard my-order.json --live --confirm-write` 会创建真实订单。文件只放单次请求体，参见 [requests.json](public/requests.json) 内对应对象。请将真实请求文件保存在仓库外。
4. 示例建单使用 `payment_mode=manual`，外部单号作幂等键。真实接口省略支付模式会尝试自动冻结。超时先查单，重试保持原参数、单号和幂等键，SDK 会生成新随机数。建单重放返回初始快照，最新状态看详情。

## 单独使用 SDK

复制整个 `sdk/` 到项目中。以下示例读取真实订单列表。**SDK 本身直接发起真实网络请求**，模拟逻辑仅在演示应用中。调用方应处理连接失败和非 JSON 响应，避免盲目重试。

```python
import config_local as config
from sdk import HioClient, HioError

if config.LIVE is not True:
    raise SystemExit('请先确认环境')
client = HioClient(config.APP_KEY, config.APP_SECRET, config.AUTH_TYPE)
try:
    print(client.list(pageSize=5))
except HioError as exc:
    print(exc.status, exc.response.get('error', {}).get('code'))
```

签名时使用大写 HTTP 方法、URL 路径（不含查询）、Unix 秒时间戳、随机数和原始正文 SHA-256，按换行连接后做 HMAC-SHA256。GET 使用空正文。模拟环境的「签名」页可查看过程，真实模式不会回传鉴权头。

## Webhook

「Webhook 验签」使用原始 JSON 字节。模拟模式留空可生成演示签名，修改一个字符后使用原签名即可验证失败场景。真实回调在解析前校验 `X-Hio-Signature`。

本地 POST 到 `/webhook` 可测试接收逻辑，需先创建本地配置并设置 `WEBHOOK_SECRET`。事件按 `id` 去重，原文保存在已忽略的 `var/`，收件箱显示最近 10 条。外部平台无法直接访问本机地址，生产接收端需独立部署并将业务处理和去重记录纳入事务。

## 验证

```sh
python -m unittest discover -s tests
# 可选，使用 Node.js 22+ 测试浏览器订单模拟逻辑
node tests/mock.cjs
node tests/i18n.cjs
```

前端使用 Alpine.js 3.17.6 与 Tailwind CSS 4.3.5。依赖声明见 [THIRD_PARTY.txt](THIRD_PARTY.txt)。修改样式后可在本地安装 `tailwindcss@4.3.5` 和 `@tailwindcss/cli@4.3.5`，执行 `npx @tailwindcss/cli -i style.css -o public/app.css --minify`。
