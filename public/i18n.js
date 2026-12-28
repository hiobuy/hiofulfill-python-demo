// Each entry contains Chinese, English and Russian in that order.
const demoI18n = (() => {
  const locales = ['zh', 'en', 'ru'];
  const messages = {
    language: ["语言","Language","Язык"],
    demoTitle: ["接入演示","Integration demo","Демо интеграции"],
    procurement: ["采购演示","Purchasing","Закупки"],
    orders: ["订单管理","Orders","Заказы"],
    tools: ["开发工具","Developer tools","Инструменты"],
    preview: ["商品预览","Product preview","Расчёт стоимости"],
    standard: ["标准代购","Standard order","Стандартный заказ"],
    manual: ["手动代购","Manual sourcing","Закупка вручную"],
    erp: ["ERP 推单","ERP submission","Заказ из ERP"],
    list: ["订单列表","Order list","Список заказов"],
    get: ["单号查询","Find an order","Поиск по номеру"],
    detail: ["订单详情","Order details","Детали заказа"],
    pay: ["确认支付","Confirm payment","Подтверждение оплаты"],
    cancel: ["取消订单","Cancel order","Отмена заказа"],
    logistics: ["物流跟踪","Track shipment","Отслеживание"],
    webhook: ["Webhook 验签","Verify webhook","Проверка вебхука"],
    previewHint: ["解析 1688 商品规格，核对商品价格、国内运费和采购服务费。","Check the 1688 product variant, price, domestic shipping, and service fee.","Проверьте вариант товара на 1688, цену, доставку по Китаю и комиссию."],
    standardHint: ["使用预览返回的规格和报价建单，等待确认支付。","Create an order from the previewed variant and quote. Confirm payment separately.","Создайте заказ по предварительному расчёту. Подтвердите оплату отдельно."],
    manualHint: ["指定商品链接、卖家和规格，直接创建代购订单。","Create an order using a product link, seller, and variant.","Укажите ссылку на товар, продавца и вариант товара, чтобы создать заказ."],
    erpHint: ["用商城外部单号与 SKU 编码推送订单。","Submit an order using your store’s order number and SKU.","Передайте номер заказа и артикул SKU из вашего магазина."],
    listHint: ["按更新时间分页查询订单，每页最多 50 笔。","Browse orders by update time, up to 50 per page.","Заказы отсортированы по времени обновления. На странице до 50 заказов."],
    getHint: ["使用平台单号或外部单号查询 ERP 订单。","Look up an ERP order by platform or external order number.","Найдите заказ из ERP по номеру платформы или внешнему номеру."],
    detailHint: ["核对订单进度、费用明细和资金状态。","Review order progress, fees, and payment status.","Проверьте ход выполнения заказа, расходы и статус оплаты."],
    payHint: ["分步支付会冻结客户钱包余额。金额直接使用建单结果，单位为分。","Confirmation puts a hold on wallet funds. Use the amount in fen returned when the order was created.","Подтверждение блокирует средства в кошельке. Укажите сумму в фэнях из ответа на создание заказа."],
    cancelHint: ["请检查 pending 和退款状态，已采购订单可能需要人工处理。","Check pending and the refund status. Orders already placed with a supplier may need manual review.","Проверьте поле pending и статус возврата средств. Заказы у поставщика могут потребовать ручной проверки."],
    logisticsHint: ["查询国内包裹。在模拟环境中，首次查询会模拟已付款订单发货。","Track parcels within China. In mock mode, the first lookup simulates shipment of a paid order.","Отслеживайте посылки в Китае. В деморежиме первый запрос имитирует отправку оплаченного заказа."],
    webhookHint: ["按原始字节验证 X-Hio-Signature，保留换行和空格。","Verify X-Hio-Signature against the original bytes. Preserve spaces and line breaks.","Проверьте X-Hio-Signature по исходным байтам. Сохраните пробелы и переносы строк."],
    channel: ["采购渠道","Channel","Канал закупки"],
    productId: ["商品编号","Product ID","ID товара"],
    skuId: ["SKU 编号","SKU ID","ID варианта SKU"],
    quantity: ["采购数量","Quantity","Количество"],
    externalId: ["外部单号","External order number","Внешний номер заказа"],
    specId: ["规格编号","Variant ID","ID варианта"],
    price: ["单价（分）","Unit price (fen)","Цена за единицу (в фэнях)"],
    shippingFee: ["运费（分）","Shipping (fen)","Доставка (в фэнях)"],
    source: ["来源平台","Source platform","Площадка"],
    seller: ["卖家","Seller","Продавец"],
    productUrl: ["商品链接","Product URL","Ссылка на товар"],
    product: ["商品","Product","Товар"],
    variant: ["规格","Variant","Вариант товара"],
    qty: ["数量","Quantity","Количество"],
    platform: ["平台","Platform","Платформа"],
    page: ["页码","Page","Страница"],
    pageSize: ["每页数量","Orders per page","Заказов на странице"],
    reference: ["平台或外部单号","Platform or external order number","Номер платформы или внешний номер"],
    orderId: ["平台单号","Platform order number","Номер заказа на платформе"],
    amount: ["冻结金额（分）","Amount to hold (fen)","Сумма блокировки (в фэнях)"],
    reason: ["取消原因","Cancellation reason","Причина отмены"],
    docs: ["开放 API 文档","API documentation","Документация API"],
    live: ["真实环境","Live","Рабочий режим"],
    mock: ["模拟环境","Mock","Деморежим"],
    connecting: ["连接中","Connecting…","Подключение…"],
    settings: ["配置","Settings","Настройки"],
    reset: ["重置演示","Reset demo","Сбросить демо"],
    liveWarning: ["正在使用真实接口。创建、支付和取消会影响实际订单或钱包余额。","You are using the live API. Creating, paying for, or cancelling orders affects real orders or wallet funds.","Вы используете рабочий API. Создание, оплата и отмена заказов влияют на реальные заказы или баланс кошелька."],
    webhookBody: ["回调原文","Raw webhook body","Исходное тело вебхука"],
    parameters: ["请求参数","Request parameters","Параметры запроса"],
    form: ["表单模式","Use form","К форме"],
    editJson: ["编辑 JSON","Edit JSON","Изменить JSON"],
    raw: ["请求原文","Raw request","Тело запроса"],
    key: ["幂等键","Idempotency key","Ключ идемпотентности"],
    autoSign: ["模拟时留空可自动签名","Leave blank to generate a mock signature","Оставьте пустым для тестовой подписи"],
    wallet: ["模拟钱包","Mock wallet","Демокошелёк"],
    simulation: ["仅在本页模拟，不会产生真实交易。","Simulated on this page. No real transactions.","Имитация на этой странице. Реальных операций нет."],
    sending: ["正在请求…","Sending…","Отправка…"],
    verify: ["验证签名","Verify signature","Проверить подпись"],
    sendLive: ["发送真实请求","Send live request","Отправить рабочий запрос"],
    sendMock: ["发送模拟请求","Send mock request","Отправить тестовый запрос"],
    inbox: ["本地收件箱","Local inbox","Входящие"],
    restore: ["恢复示例","Restore example","Вернуть пример"],
    request: ["请求","Request","Запрос"],
    response: ["响应","Response","Ответ"],
    signature: ["签名","Signature","Подпись"],
    copied: ["已复制","Copied","Скопировано"],
    copy: ["复制","Copy","Копировать"],
    codeInfo: ["使用本地 SDK · 调用真实接口","Local SDK · Calls the live API","Локальный SDK · Запрос к рабочему API"],
    currentRequest: ["当前请求参数","Current parameters","Текущие параметры"],
    lastResult: ["上次发送结果","Last result","Последний результат"],
    notSent: ["尚未发送","No requests yet","Запросов пока нет"],
    next: ["下一步","Next","Далее"],
    history: ["请求记录","Request history","История запросов"],
    clear: ["清空记录","Clear history","Очистить историю"],
    emptyHistory: ["发送请求后，可在这里查看参数、响应和耗时。","Send a request to see its parameters, response, and duration here.","После отправки запроса здесь появятся его параметры, ответ и время выполнения."],
    localConfig: ["本地配置","Local settings","Локальные настройки"],
    auth: ["当前鉴权","Authentication","Аутентификация"],
    configPHP: ["复制 config.example.php 为 config.php，配置 app_key 和 app_secret。设置 live 为 true 后刷新页面。","Copy config.example.php to config.php and set app_key and app_secret. To enable live mode, set live to true and reload the page.","Скопируйте config.example.php в config.php и задайте app_key и app_secret. Для рабочего режима установите live в true и обновите страницу."],
    configPython: ["复制 config_example.py 为 config_local.py，配置 APP_KEY 和 APP_SECRET。设置 LIVE = True 后重启服务。","Copy config_example.py to config_local.py and set APP_KEY and APP_SECRET. To enable live mode, set LIVE = True and restart the server.","Скопируйте config_example.py в config_local.py и задайте APP_KEY и APP_SECRET. Для рабочего режима укажите LIVE = True и перезапустите сервер."],
    private: ["网页仅供本机使用，密钥保留在服务端。刷新会清空模拟订单及日志，不影响真实订单。","For local use only. Credentials stay on the server. Reloading clears mock orders and logs. Live orders are unaffected.","Только для локального использования. Ключи остаются на сервере. Обновление страницы очищает тестовые заказы и журнал. Реальные заказы сохраняются."],
    close: ["知道了","Close","Закрыть"],
    noResponse: ["发送请求后查看响应","Send a request to see the response.","Отправьте запрос, чтобы увидеть ответ."],
    noSignature: ["模拟环境发送订单请求后显示演示密钥的签名信息。真实凭证和签名不会显示。","Send a mock order request to inspect its signature. Live credentials and signatures stay hidden.","Отправьте тестовый запрос по заказу, чтобы увидеть подпись. Рабочие ключи и подписи скрыты."],
    checkJson: ["请修正 JSON","Correct the JSON first.","Исправьте JSON."],
    customJson: ["自定义结构请使用 JSON 模式发送","Use JSON mode to send a custom structure.","Отправьте запрос с нестандартной структурой в режиме JSON."],
    invalidJson: ["请求必须为有效的 JSON 对象","Enter a valid JSON object.","Введите корректный объект JSON."],
    missingKey: ["请填写幂等键","Enter an idempotency key.","Укажите ключ идемпотентности."],
    manualCopy: ["请选中代码后手动复制","Select the code and copy it manually.","Выделите и скопируйте код вручную."],
    confirm: ["确认执行真实操作「{action}」？","Run “{action}” on the live API?","Выполнить операцию «{action}» в рабочем режиме?"],
    impact: ["可能影响订单和钱包余额。","This may affect real orders and wallet funds.","Это может повлиять на реальные заказы и баланс кошелька."],
    refresh: ["模式已更改，请刷新","Mode changed. Reload the page.","Режим изменился. Обновите страницу."],
    oneItem: ["请检查预览结果，单商品可自动带入","Check the preview. Only a single item can be filled in automatically.","Проверьте расчёт. Автозаполнение доступно для одного товара."],
    replay: ["幂等重放","Replayed order","Повторный запрос"],
    estimate: ["预估合计","Estimated total","Предварительная сумма"],
    goods: ["货款","Merchandise","Товары"],
    shipping: ["运费","Shipping","Доставка"],
    serviceFee: ["服务费","Service fee","Комиссия"],
    pending: ["待人工处理","Pending review","На рассмотрении"],
    refund: ["退款状态","Refund status","Статус возврата"],
    valid: ["验签通过","Signature verified","Подпись верна"],
    invalid: ["验签失败","Invalid signature","Подпись неверна"],
    wait_payment: ["待支付","Awaiting payment","Ожидает оплаты"],
    wait_shipment: ["待发货","Awaiting shipment","Ожидает отправки"],
    wait_receive: ["待收货","In transit","В пути"],
    cancelled: ["已取消","Cancelled","Отменён"],
    creating: ["创建中","Creating order","Создаётся"],
    received: ["已入库","Received at warehouse","На складе"],
    completed: ["已完成","Completed","Завершён"],
    unknown: ["状态未知","Unknown","Неизвестно"],
    none: ["无退款","No refund","Возврата нет"],
    refunded: ["已退款","Refunded","Средства возвращены"],
    initError: ["本地服务连接失败，请按 README 启动。","Cannot connect to the local server. Follow the startup instructions in the README.","Нет соединения с локальным сервером. Запустите его по инструкции в README."],
    localError: ["请检查本地服务","Check the local server.","Проверьте локальный сервер."],
    localOnly: ["仅限在本机演示页面操作","Use the demo page on this computer.","Откройте демостраницу на этом компьютере."],
    badParams: ["请求参数格式有误","Check the request format.","Проверьте формат запроса."],
    confirmAgain: ["请重新确认真实操作","Confirm the live operation again.","Подтвердите операцию в рабочем режиме ещё раз."],
    configError: ["请检查请求参数、密钥和返回格式。写操作请先查单。","Check the parameters, credentials, and response format. Look up the order before retrying a write.","Проверьте параметры, ключи и формат ответа. Перед повторной записью проверьте заказ."],
    networkError: ["配置、网络或响应异常。请检查配置，写操作请先查单再重试。","Check the configuration and connection. Look up the order before retrying a write.","Проверьте настройки и соединение. Перед повторной записью проверьте заказ."],
    connectionError: ["连接或写入失败，写操作请先查单再重试。","Could not connect or save data. Check the order before retrying.","Ошибка подключения или записи. Проверьте заказ перед повторной попыткой."],
    invalidOp: ["未知接口","Unknown endpoint.","Неизвестный метод API."],
    needRef: ["请填写 orderRef","Enter orderRef.","Укажите orderRef."],
    invalidKey: ["请提供稳定的 ASCII Idempotency-Key","Use a consistent ASCII Idempotency-Key.","Используйте постоянное значение Idempotency-Key из символов ASCII."],
    checkKeys: ["请检查 APP_KEY 和 APP_SECRET","Check APP_KEY and APP_SECRET.","Проверьте APP_KEY и APP_SECRET."],
    invalidAuth: ["未知鉴权类型","Unknown authentication method.","Неизвестный способ аутентификации."],
    mockLimit: ["本示例仅模拟单商品、分步支付","The demo supports one item and a separate payment step.","Демо поддерживает одну товарную позицию и отдельное подтверждение оплаты."],
    badPrice: ["请检查数量、单价和运费","Check the quantity, unit price, and shipping cost.","Проверьте количество, цену за единицу и стоимость доставки."],
    needKey: ["请提供外部单号和幂等键","Enter the external order number and idempotency key.","Укажите внешний номер заказа и ключ идемпотентности."],
    conflict: ["同一幂等键或外部单号的参数不同","Request parameters differ for the same idempotency key or order number.","Параметры запроса изменились при том же ключе идемпотентности или номере заказа."],
    notFound: ["请先创建一笔模拟订单，或检查单号","Create a mock order first or check the order number.","Создайте тестовый заказ или проверьте его номер."],
    closed: ["该订单已取消","This order has been cancelled.","Этот заказ отменён."],
    wrongAmount: ["请使用建单返回的 total.payment.amount","Use total.payment.amount from the create response.","Укажите total.payment.amount из ответа на создание заказа."],
    funds: ["模拟钱包余额不足，请重置演示或减少采购量","Insufficient mock funds. Reset the demo or reduce the quantity.","В демокошельке недостаточно средств. Сбросьте демо или уменьшите количество."],
    carrier: ["模拟快递","Demo courier","Тестовая доставка"],
    transit: ["运输中","In transit","В пути"],
    shipped: ["已发货","Shipped","Отправлено"],
    collected: ["包裹已揽收","The courier has collected the parcel.","Курьер забрал посылку."],
    enableLive: ["请先确认真实环境","Enable live mode first","Сначала включите рабочий режим"],
    signatureFrom: ["签名来自 X-Hio-Signature","Signature from X-Hio-Signature","Подпись из X-Hio-Signature"],
  };
  // Server errors and mock payloads use the original Chinese strings.
  const sourceKeys = new Map(Object.entries(messages).map(([key, values]) => [values[0], key]));
  const storageKey = 'hiofulfill.demo.locale';

  function initialLocale() {
    const param = new URL(location.href).searchParams.get('lang');
    if (locales.includes(param)) return param;
    try {
      const stored = localStorage.getItem(storageKey);
      if (locales.includes(stored)) return stored;
    } catch { /* Storage is optional. */ }
    return 'zh';
  }

  function applyLocale(locale, sdk) {
    document.documentElement.lang = locale === 'zh' ? 'zh-CN' : locale;
    document.title = 'HIOFULFILL · ' + sdk + ' SDK · ' + translate(locale, 'demoTitle');
    try { localStorage.setItem(storageKey, locale); } catch { /* Private browsing */ }
    const url = new URL(location.href);
    if (url.searchParams.has('lang') && url.searchParams.get('lang') !== locale) {
      url.searchParams.set('lang', locale);
      history.replaceState(history.state, '', url);
    }
  }

  function translate(locale, key) {
    return Object.hasOwn(messages, key) ? messages[key][locales.indexOf(locale)] : key;
  }

  function localMessage(locale, message) {
    return translate(locale, sourceKeys.get(message) || 'localError');
  }

  // Localize mock labels only. Never translate API payloads or user-provided fields.
  function mockBody(locale, body) {
    if (body.error) {
      return {...body, error: {...body.error, message: localMessage(locale, body.error.message)}};
    }
    if (!body.tracking) return body;
    const packages = body.tracking.packages.map(parcel => ({
      ...parcel,
      carrier: {...parcel.carrier, name: translate(locale, 'carrier')},
      status_label: translate(locale, 'transit'),
      steps: parcel.steps.map(step => ({
        ...step, status_label: translate(locale, 'shipped'), remark: translate(locale, 'collected')
      }))
    }));
    return {...body, tracking: {...body.tracking, packages}};
  }

  return {initialLocale, applyLocale, translate, localMessage, mockBody};
})();
