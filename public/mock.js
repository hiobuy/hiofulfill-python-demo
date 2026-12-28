// 仅模拟单商品、分步支付。订单状态只保留在本页内存中。
function simulate(state, op, data, key, sample) {
  const request_id = crypto.randomUUID();
  const ok = (body, status = 200) => ({status, body: {...body, request_id}});
  const fail = (status, code, message) => ({
    status, body: {error: {code, message, requestId: request_id}}
  });
  const money = amount => ({amount, currency: 'CNY'});
  const valid = n => Number.isSafeInteger(n) && n >= 0 && n <= 1e9;
  const orders = state.orders;
  const byRef = ref => orders.find(o => o.order_id === ref || o.external_order_id === ref);
  const dto = o => ({orderId: o.order_id, clientOrderNo: o.external_order_id, status: o.raw,
    paymentMode: 'manual', createdAt: o.created, updatedAt: o.updated, items: o.items});
  if (op === 'list') {
    const page = Number(data.page || 1), pageSize = Number(data.pageSize || 20);
    const rows = orders.filter(o => (!data.status || data.status === o.raw) &&
      (!data.externalOrderNos || data.externalOrderNos.split(',').includes(o.external_order_id)))
      .sort((a,b) => b.updated.localeCompare(a.updated));
    return {status:200,body:{items:rows.slice((page-1)*pageSize,page*pageSize).map(dto),
      page,pageSize,requestId:request_id}};
  }
  if (op === 'preview' || op === 'create') {
    const preview = op === 'preview';
    const lines = data.lines || data.items;
    if (!Array.isArray(lines) || lines.length !== 1 || !lines[0] ||
        (!preview && data.payment_mode !== 'manual')) {
      return fail(400, 'VALIDATION_FAILED', '本示例仅模拟单商品、分步支付');
    }
    const row = lines[0], sku = sample.standard.lines[0];
    const quantity = row.quantity ?? row.qty;
    const price = preview ? sku.unit_price : row.unit_price ?? row.unitPriceCents;
    const shipping = preview ? 800 : data.domestic_shipping_fee ?? 0;
    if (!valid(quantity) || quantity < 1 || quantity > 9999 || !valid(price) || !valid(shipping))
      return fail(400, 'VALIDATION_FAILED', '请检查数量、单价和运费');
    const goods = price * quantity, fee = Math.round(goods * 0.05);
    const total = {merchandise: money(goods), shipping: money(shipping),
      procurement_fee: money(fee), payment: money(goods+shipping+fee)};
    const channel = data.channel || data.platform;
    const amounts = {total,channel,currency:'CNY',monetary_unit:'CNY_minor'};
    const line = {offer_id:row.offer_id || row.skuCode, spec_id:row.spec_id || sku.spec_id,
      title:row.title || row.product_name || sku.title, spec_title:row.spec_title || row.specification || row.spec || sku.spec_title,
      quantity, unit_price:money(price), line_total:money(goods)};
    if (preview) return ok({...amounts, success:true, quote_source:'estimate', unavailable_lines:[],
      sellers:[{seller_id:null,seller_name:'Demo Store',shipping_fee:total.shipping,order_fee:total.payment,lines:[line]}]});
    const ext = data.external_order_id || data.externalOrderNo;
    if (!ext || !key) return fail(400,'VALIDATION_FAILED','请提供外部单号和幂等键');
    const prev = orders.find(o => o.key === key || o.external_order_id === ext);
    if (prev) {
      if (prev.input !== JSON.stringify(data)) return fail(409,'IDEMPOTENCY_CONFLICT','同一幂等键或外部单号的参数不同');
      return ok({...prev.initial,idempotentHit:true,requestId:request_id});
    }
    const order_id = 'PO' + Date.now(), createdAt = new Date().toISOString();
    const ref = {channel,order_id,order_sn:data.order_sn || order_id};
    const initial = {...ref,...amounts,orderId:order_id,clientOrderNo:ext,createdAt,
      external_order_id:ext,idempotentHit:false,payment_mode:'manual',success:true,
      status:'wait_payment',requestId:request_id};
    line.sub_order_id = order_id + '-1';
    if (data.channel) initial.order_list = [{order_id,lines:[line],shipping:total.shipping,order_total:total.payment}];
    orders.unshift({...ref,ref,initial,key,input:JSON.stringify(data),external_order_id:ext,
      created:createdAt,updated:createdAt,total,lines:[line],items:[{skuCode:row.skuCode || line.spec_id,
      title:line.title,spec:line.spec_title,qty:quantity,unitPriceCents:price}],
      status:'wait_payment',raw:'pending_payment_confirmation',paid:false});
    return ok(initial,201);
  }
  const o = byRef(data.orderRef || data.order_id || data.external_order_id);
  if (!o) return fail(404,'ORDER_NOT_FOUND','请先创建一笔模拟订单，或检查单号');
  if (op === 'get') return {status:200,body:{order:dto(o),requestId:request_id}};
  const total = o.total, due = total.payment.amount;
  if (op === 'pay') {
    if (o.status === 'cancelled') return fail(409,'ORDER_NOT_PAYABLE','该订单已取消');
    if (data.pay_amount !== due) return fail(409,'ORDER_AMOUNT_CHANGED','请使用建单返回的 total.payment.amount');
    if (!o.paid) {
      if (state.balance < due) return fail(402,'INSUFFICIENT_BALANCE','模拟钱包余额不足，请重置演示或减少采购量');
      state.balance -= due;
      Object.assign(o,{status:'wait_shipment',raw:'pending_purchase',paid:true,updated:new Date().toISOString()});
    }
    return ok({...o.ref,pending:false,success:true,status:o.status,order_status:o.status,payment_status:'success'});
  }
  if (op === 'cancel') {
    if (o.shipped) return ok({...o.ref,success:true,pending:true,status:o.status});
    if (o.status !== 'cancelled' && o.paid) state.balance += due;
    Object.assign(o,{status:'cancelled',raw:'closed',updated:new Date().toISOString()});
    return ok({...o.ref,success:true,pending:false,status:o.status});
  }
  if (op === 'logistics') {
    // 模拟卖家发货，真实查询不会推进订单状态。
    if (o.status === 'wait_shipment') {
      const now = new Date().toISOString();
      Object.assign(o,{status:'wait_receive',raw:'domestic_transit',updated:now,shipped:now});
    }
    const packages = o.shipped ? [{tracking_number:'DEMO'+o.order_id,logistics_id:'P001',
      carrier:{name:'模拟快递'},status:'in_transit',status_label:'运输中',
      steps:[{time:o.shipped,status:'shipped',status_label:'已发货',remark:'包裹已揽收'}]}] : [];
    return ok({tracking:{channel:o.channel,order_id:o.order_id,packages}});
  }
  return ok({monetary_unit:'CNY_minor',order:{...o.ref,external_order_id:o.external_order_id,
    payment_mode:'manual',status:o.status,status_raw:o.raw,payment_status:o.paid?'success':'unpaid',
    refund_status:o.paid && o.status==='cancelled'?'refunded':'none',total:total.payment,
    shipping_fee:total.shipping,merchandise_amount:total.merchandise,procurement_fee:total.procurement_fee,
    line_items:o.lines,lines:o.lines,domestic_parcels:o.shipped?[{tracking_number:'DEMO'+o.order_id}]:[]}});
}
if (typeof module !== 'undefined') module.exports = simulate;
