const routes = {
  preview:['采购演示','商品预览','POST','/preview','M10 18a8 8 0 1 1 0-16 8 8 0 1 1 0 16m6-2 6 6','解析 1688 商品规格，核对商品价格、国内运费和采购服务费。'],
  standard:['采购演示','标准代购','POST','','M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5m-9 5v10','使用预览返回的规格和报价建单，等待确认支付。'],
  manual:['采购演示','手动代购','POST','','M3 21l5-1L21 7l-4-4L4 16zM14 6l4 4','指定商品链接、卖家和规格，直接创建代购订单。'],
  erp:['采购演示','ERP 推单','POST','','M3 4h18v12H3zM8 21h8m-4-5v5','用商城外部单号与 SKU 编码推送订单。'],
  list:['订单管理','订单列表','GET','','M4 5h1m4 0h11M4 12h1m4 0h11M4 19h1m4 0h11','按更新时间分页查询订单，每页最多 50 笔。'],
  get:['订单管理','单号查询','GET','/','M9 3L6 21M18 3l-3 18M3 9h18M2 15h18','使用平台单号或外部单号查询 ERP 订单。'],
  detail:['订单管理','订单详情','POST','/detail','M5 3h14v18H5zM9 9h6M9 14h6','核对订单进度、费用明细和资金状态。'],
  pay:['订单管理','确认支付','POST','/pay','M2 5h20v14H2zM2 10h20M6 15h3','分步支付会冻结客户钱包余额。金额直接使用建单结果，单位为分。'],
  cancel:['订单管理','取消订单','POST','/cancel','M12 22a10 10 0 1 1 0-20 10 10 0 1 1 0 20M9 9l6 6m0-6-6 6','请检查 pending 和退款状态，已采购订单可能需要人工处理。'],
  logistics:['订单管理','物流跟踪','POST','/logistics/trace','M2 17V5h12v12H8m6-9h4l4 5v4h-2M5 20a2 2 0 1 1 0-4 2 2 0 1 1 0 4m13 0a2 2 0 1 1 0-4 2 2 0 1 1 0 4','查询国内包裹。在模拟环境中，首次查询会模拟已付款订单发货。'],
  webhook:['开发工具','Webhook 验签','POST','','M12 2l9 4v6q0 6-9 10-9-4-9-10V6zM8 12l3 3 5-6','按原始字节验证 X-Hio-Signature，保留换行和空格。']
};
const fields = {
  preview:[['采购渠道','channel'],['商品编号','lines.0.offer_id'],['SKU 编号','resolve_sku_id'],['采购数量','lines.0.quantity',1]],
  standard:[['外部单号','external_order_id'],['商品编号','lines.0.offer_id'],['规格编号','lines.0.spec_id'],['采购数量','lines.0.quantity',1],['单价（分）','lines.0.unit_price',1],['运费（分）','domestic_shipping_fee',1]],
  manual:[['外部单号','external_order_id'],['来源平台','source_platform'],['卖家','seller_name'],['商品链接','items.0.product_url'],['商品','items.0.product_name'],['规格','items.0.specification'],['数量','items.0.quantity',1],['单价（分）','items.0.unit_price',1],['运费（分）','domestic_shipping_fee',1]],
  erp:[['外部单号','externalOrderNo'],['平台','platform'],['SKU','items.0.skuCode'],['数量','items.0.qty',1],['单价（分）','items.0.unitPriceCents',1]],
  list:[['页码','page',1],['每页数量','pageSize',1]],
  get:[['平台或外部单号','orderRef']],
  pay:[['平台单号','order_id'],['冻结金额（分）','pay_amount',1]],
  cancel:[['平台单号','order_id'],['取消原因','cancel_reason']]
};
const json = obj => JSON.stringify(obj,null,2);
const clone = obj => JSON.parse(JSON.stringify(obj));
const language = 'Python';
async function api(payload) {
  const response = await fetch('api',{method:'POST',headers:{'Content-Type':'application/json','X-Demo':'1'},body:JSON.stringify(payload)});
  const result = await response.json();
  if (!response.ok) throw Error(result.error || '请检查本地服务');
  return result;
}
function snippet(op,data,key,raw){
  if(op==='webhook')return 'from sdk import verify\nimport config_local as config\n\nraw = '+JSON.stringify(raw)+'.encode()\n# signature 来自 X-Hio-Signature\nsignature = input("Signature: ")\nok = verify(raw, signature, config.WEBHOOK_SECRET)';
  const args=op==='create'?', '+JSON.stringify(key):'';
  const payload=json(data).replace(/"(?:[^"\\]|\\.)*"|\b(true|false|null)\b/g,
    (text,keyword)=>keyword?({true:'True',false:'False',null:'None'})[keyword]:text);
  return 'from sdk import HioClient\nimport config_local as config\n\nif config.LIVE is not True:\n    raise SystemExit("请先确认真实环境")\nclient = HioClient(config.APP_KEY,\n                   config.APP_SECRET, config.AUTH_TYPE)\n\ndata = '+payload+'\n\nresult = client.send("'+op+'", data'+args+')\nprint(result)';
}
document.addEventListener('alpine:init',()=>Alpine.data('demo',()=>({
  groups:['采购演示','订单管理','开发工具'],routes,
  current:'preview',ready:false,busy:false,live:false,auth:'',sample:{},data:{},draft:'',editor:false,
  state:{orders:[],balance:1000000},error:'',signature:'',key:'',logs:[],last:null,tab:language,copied:false,
  summary:'',note:'',next:'',orderId:'',due:null,quote:null,invalid:false,
  async init(){
    try {
      const info = await api({op:'info'});
      this.live = info.live;
      this.auth = info.auth;
      this.sample = await (await fetch('requests.json')).json();
      this.select('preview');
      this.ready = true;
    } catch(e){ this.error='本地服务连接失败，请按 README 启动。'+e.message; }
  },
  get route(){return routes[this.current]},
  get op(){return ['standard','manual','erp'].includes(this.current)?'create':this.current},
  get path(){return this.op==='webhook'?'/webhook':'/api/open/v1/orders'+this.route[3]+(this.op==='get'?encodeURIComponent(this.data.orderRef||''):'')},
  get fields(){return fields[this.current]||[['平台单号','order_id']]},
  get output(){
    if(this.tab==='响应') return this.last?json(this.last.body):'发送请求后查看响应';
    if(this.tab==='签名') return this.last?.debug ? json(this.last.headers)+'\n\n'+this.last.debug.canonical+'\n\n'+this.last.raw :
      '模拟环境发送订单请求后显示演示密钥的签名信息。\n真实凭证和签名不会显示。';
    if(this.invalid) return '请修正 JSON';
    if(this.tab==='请求') return this.op==='webhook'?this.draft:json(this.data);
    return snippet(this.op,this.data,this.key,this.draft);
  },
  read(path){return path.split('.').reduce((v,k)=>v?.[k],this.data)},
  update(f,v){
    const path=f[1].split('.'),leaf=path.pop();
    const obj=path.reduce((o,k)=>o?.[k],this.data);
    if(obj) obj[leaf]=f[2]?Number(v):v;
    this.tab=language;
  },
  parseDraft(value){
    if(this.op==='webhook') return;
    try {
      const data=JSON.parse(value);
      if(!data || Array.isArray(data) || typeof data!=='object') throw Error();
      this.data=data; this.invalid=false;
    } catch {this.invalid=true}
    this.tab=language;
  },
  switchEditor(){
    if(this.invalid){this.error='请修正 JSON';return}
    if(this.editor && this.fields.some(f=>this.read(f[1])==null)){this.error='自定义结构请使用 JSON 模式发送';return}
    this.error='';this.draft=json(this.data);this.editor=!this.editor;
  },
  money(cents){return '¥'+(cents/100).toFixed(2)},
  reset(){
    this.orderId='';this.due=null;this.quote=null;this.logs=[];this.state={orders:[],balance:1000000};
    this.select('preview');
  },
  select(id){
    if(!this.sample[id])return;
    this.current=id;this.restore();
    if(id==='standard' && this.quote) Object.assign(this.data,clone(this.quote));
    if(this.orderId){
      if('order_id' in this.data) this.data.order_id=this.orderId;
      if(id==='get') this.data.orderRef=this.orderId;
      if(id==='pay') this.data.pay_amount=this.due;
    }
  },
  restore(){
    this.tab=language;this.editor=false;this.last=null;this.summary=this.note=this.next=this.error=this.signature='';
    this.data=clone(this.sample[this.current]);this.invalid=false;
    this.key='';
    if(this.op==='create'){
      const ext='DEMO-'+Date.now()+'-'+crypto.randomUUID().slice(0,6);
      this.data[this.current==='erp'?'externalOrderNo':'external_order_id']=ext;
      this.key=ext;
    }
    this.draft=json(this.data);
  },
  async copy(){
    try{await navigator.clipboard.writeText(this.output);this.copied=true;setTimeout(()=>this.copied=false,1400)}
    catch{this.error='请选中代码后手动复制'}
  },
  async inbox(){
    try{this.last={body:(await api({op:'inbox'})).events,status:200,ms:'–'};this.tab='响应'}
    catch(e){this.error=e.message}
  },
  inspect(item){
    this.select(item.id);this.data=clone(item.data);this.key=item.key;this.draft=item.draft;
    this.editor=item.id!=='webhook';this.last=item;this.tab='响应';this.signature=item.signature;window.scrollTo(0,0);
  },
  async send(){
    this.error='';
    if(this.op==='preview')this.quote=null;
    if(this.invalid){this.error='请求必须为有效的 JSON 对象';return}
    const op=this.op, data=clone(this.data), key=this.key;
    if(op==='create' && !key){this.error='请填写幂等键';return}
    const write=['create','pay','cancel'].includes(op);
    if(this.live && write && !confirm('确认执行真实操作「'+this.route[1]+'」？\n'+json(data)+'\n可能影响订单和钱包余额。'))return;
    const item={id:this.current,path:this.route[2]+' '+this.path,data,key,draft:op==='webhook'?this.draft:json(data),signature:this.signature,
      time:new Date().toLocaleTimeString('zh-CN',{hour12:false})};
    this.busy=true;this.summary=this.note=this.next='';
    const start=performance.now();
    try{
      const res=await api({op,data,key,raw:item.draft,signature:this.signature,live:this.live,confirm:this.live&&write?op:''});
      if(!this.live && op!=='webhook'){
        if(!res.debug)throw Error('模式已更改，请刷新');
        Object.assign(res,simulate(this.state,op,data,key,this.sample));
      }
      if(!res.status)throw Error('模式已更改，请刷新');
      this.last={...item,...res,ms:Math.round(performance.now()-start)};
      this.logs=[this.last,...this.logs].slice(0,30);this.tab='响应';
      this.describe(res.body,op);
    }catch(e){this.error=e.message}finally{this.busy=false}
  },
  describe(b,op){
    if(b.error){this.summary=b.error.code;this.note=b.error.message;return}
    if(op==='preview'){
      const line=b.sellers?.[0]?.lines?.[0];
      this.quote=null;
      if(!line || b.sellers.length!==1 || b.sellers[0].lines.length!==1 || b.unavailable_lines?.length){
        this.summary='请检查预览结果，单商品可自动带入';return;
      }
      const {offer_id,spec_id,quantity,sku_img,title,spec_title}=line;
      this.quote={channel:b.channel,domestic_shipping_fee:b.total.shipping.amount,
        lines:[{offer_id,spec_id,quantity,sku_img,title,spec_title,unit_price:line.unit_price.amount}]};
      this.next='standard';
    }
    if(op==='create'){
      this.orderId=b.order_id;this.due=b.total.payment.amount;
      this.next=b.payment_mode==='manual'&&!b.idempotentHit?'pay':'detail';
    }
    if(b.total){
      const t=b.total;
      this.summary=(b.idempotentHit?'幂等重放 · ':!b.order_id?'预估合计 · ':b.order_id+' · ')+this.money(t.payment.amount);
      this.note='商品 '+this.money(t.merchandise.amount)+'　运费 '+this.money(t.shipping.amount)+'　服务费 '+this.money(t.procurement_fee.amount);
    }
    if(['pay','cancel'].includes(op)){
      this.summary=b.pending?'待人工处理':b.status;this.orderId=b.order_id;this.next='detail';
    }
    if(op==='detail'){
      this.summary=b.order.order_id+' · '+b.order.status;this.note='退款状态 '+b.order.refund_status;
      this.orderId=b.order.order_id;this.due=b.order.total.amount;
      this.next=b.order.status==='wait_payment'&&b.order.payment_mode==='manual'?'pay':b.order.status==='cancelled'?'':'logistics';
    }
    if(op==='webhook')this.summary=b.valid?'验签通过':'验签失败';
  }
})));
