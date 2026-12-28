const routes = {
  preview:['procurement','preview','POST','/preview','M10 18a8 8 0 1 1 0-16 8 8 0 1 1 0 16m6-2 6 6','previewHint'],
  standard:['procurement','standard','POST','','M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5m-9 5v10','standardHint'],
  manual:['procurement','manual','POST','','M3 21l5-1L21 7l-4-4L4 16zM14 6l4 4','manualHint'],
  erp:['procurement','erp','POST','','M3 4h18v12H3zM8 21h8m-4-5v5','erpHint'],
  list:['orders','list','GET','','M4 5h1m4 0h11M4 12h1m4 0h11M4 19h1m4 0h11','listHint'],
  get:['orders','get','GET','/','M9 3L6 21M18 3l-3 18M3 9h18M2 15h18','getHint'],
  detail:['orders','detail','POST','/detail','M5 3h14v18H5zM9 9h6M9 14h6','detailHint'],
  pay:['orders','pay','POST','/pay','M2 5h20v14H2zM2 10h20M6 15h3','payHint'],
  cancel:['orders','cancel','POST','/cancel','M12 22a10 10 0 1 1 0-20 10 10 0 1 1 0 20M9 9l6 6m0-6-6 6','cancelHint'],
  logistics:['orders','logistics','POST','/logistics/trace','M2 17V5h12v12H8m6-9h4l4 5v4h-2M5 20a2 2 0 1 1 0-4 2 2 0 1 1 0 4m13 0a2 2 0 1 1 0-4 2 2 0 1 1 0 4','logisticsHint'],
  webhook:['tools','webhook','POST','','M12 2l9 4v6q0 6-9 10-9-4-9-10V6zM8 12l3 3 5-6','webhookHint']
};
const fields = {
  preview:[['channel','channel'],['productId','lines.0.offer_id'],['skuId','resolve_sku_id'],['quantity','lines.0.quantity',1]],
  standard:[['externalId','external_order_id'],['productId','lines.0.offer_id'],['specId','lines.0.spec_id'],['quantity','lines.0.quantity',1],['price','lines.0.unit_price',1],['shippingFee','domestic_shipping_fee',1]],
  manual:[['externalId','external_order_id'],['source','source_platform'],['seller','seller_name'],['productUrl','items.0.product_url'],['product','items.0.product_name'],['variant','items.0.specification'],['qty','items.0.quantity',1],['price','items.0.unit_price',1],['shippingFee','domestic_shipping_fee',1]],
  erp:[['externalId','externalOrderNo'],['platform','platform'],['SKU','items.0.skuCode'],['qty','items.0.qty',1],['price','items.0.unitPriceCents',1]],
  list:[['page','page',1],['pageSize','pageSize',1]],
  get:[['reference','orderRef']],
  pay:[['orderId','order_id'],['amount','pay_amount',1]],
  cancel:[['orderId','order_id'],['reason','cancel_reason']]
};
const json = obj => JSON.stringify(obj,null,2);
const clone = obj => JSON.parse(JSON.stringify(obj));
const language = 'Python';
async function api(payload) {
  const response = await fetch('api',{method:'POST',headers:{'Content-Type':'application/json','X-Demo':'1'},body:JSON.stringify(payload)});
  const result = await response.json();
  if (!response.ok) throw Error(result.error || 'localError');
  return result;
}
function snippet(op,data,key,raw,locale){
  const tr = key => demoI18n.translate(locale,key);
  if(op==='webhook')return 'from sdk import verify\nimport config_local as config\n\nraw = '+JSON.stringify(raw)+'.encode()\n# ' +tr('signatureFrom')+ '\nsignature = input("Signature: ")\nok = verify(raw, signature, config.WEBHOOK_SECRET)';
  const args=op==='create'?', '+JSON.stringify(key):'';
  const payload=json(data).replace(/"(?:[^"\\]|\\.)*"|\b(true|false|null)\b/g,
    (text,keyword)=>keyword?({true:'True',false:'False',null:'None'})[keyword]:text);
  return 'from sdk import HioClient\nimport config_local as config\n\nif config.LIVE is not True:\n    raise SystemExit("'+tr("enableLive")+'")\nclient = HioClient(config.APP_KEY,\n                   config.APP_SECRET, config.AUTH_TYPE)\n\ndata = '+payload+'\n\nresult = client.send("'+op+'", data'+args+')\nprint(result)';
}
document.addEventListener('alpine:init',()=>Alpine.data('demo',()=>({
  groups:['procurement','orders','tools'],routes,
  current:'preview',ready:false,busy:false,live:false,auth:'',sample:{},data:{},draft:'',editor:false,
  state:{orders:[],balance:1000000},error:'',signature:'',key:'',logs:[],last:null,tab:language,copied:false,
  next:'',orderId:'',due:null,quote:null,invalid:false,
  locale:demoI18n.initialLocale(),
  tr(key){return demoI18n.translate(this.locale,key)},
  get errorText(){
    if(!this.error)return '';
    if(typeof this.error==='object')return demoI18n.localMessage(this.locale,this.error.message);
    return this.tr(this.error);
  },
  async init(){
    demoI18n.applyLocale(this.locale,language);
    this.$watch('locale',locale=>demoI18n.applyLocale(locale,language));
    try {
      const info = await api({op:'info'});
      this.live = info.live;
      this.auth = info.auth;
      this.sample = await (await fetch('requests.json')).json();
      this.select('preview');
      this.ready = true;
    } catch(e){ this.error='initError'; }
  },
  get route(){return routes[this.current]},
  get op(){return ['standard','manual','erp'].includes(this.current)?'create':this.current},
  get path(){return this.op==='webhook'?'/webhook':'/api/open/v1/orders'+this.route[3]+(this.op==='get'?encodeURIComponent(this.data.orderRef||''):'')},
  get fields(){return fields[this.current]||[['orderId','order_id']]},
  get output(){
    if(this.tab==='response') return this.last?json(this.responseBody):this.tr('noResponse');
    if(this.tab==='signature') return this.last?.debug ? json(this.last.headers)+'\n\n'+this.last.debug.canonical+'\n\n'+this.last.raw :
      this.tr('noSignature');
    if(this.invalid) return this.tr('checkJson');
    if(this.tab==='request') return this.op==='webhook'?this.draft:json(this.data);
    return snippet(this.op,this.data,this.key,this.draft,this.locale);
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
    if(this.invalid){this.error='checkJson';return}
    if(this.editor && this.fields.some(f=>this.read(f[1])==null)){this.error='customJson';return}
    this.error='';this.draft=json(this.data);this.editor=!this.editor;
  },
  money(cents){return (cents/100).toLocaleString(this.locale,{style:'currency',currency:'CNY',currencyDisplay:'narrowSymbol'})},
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
    this.tab=language;this.editor=false;this.last=null;this.next=this.error=this.signature='';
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
    catch{this.error='manualCopy'}
  },
  async inbox(){
    try{this.last={body:(await api({op:'inbox'})).events,status:200,ms:'–'};this.tab='response'}
    catch(e){this.error=e.message==='refresh'?'refresh':{message:e.message}}
  },
  inspect(item){
    this.select(item.id);this.data=clone(item.data);this.key=item.key;this.draft=item.draft;
    this.editor=item.id!=='webhook';this.last=item;this.tab='response';this.signature=item.signature;window.scrollTo(0,0);
  },
  async send(){
    this.error='';
    if(this.op==='preview')this.quote=null;
    if(this.invalid){this.error='invalidJson';return}
    const op=this.op, data=clone(this.data), key=this.key;
    if(op==='create' && !key){this.error='missingKey';return}
    const write=['create','pay','cancel'].includes(op);
    if(this.live && write && !confirm(this.tr('confirm').replace('{action}',this.tr(this.route[1]))+'\n'+json(data)+'\n'+this.tr('impact')))return;
    const item={id:this.current,path:this.route[2]+' '+this.path,data,key,draft:op==='webhook'?this.draft:json(data),signature:this.signature,
      time:new Date().toLocaleTimeString(this.locale,{hour12:false})};
    this.busy=true;this.next='';this.last=null;
    const start=performance.now();
    try{
      const res=await api({op,data,key,raw:item.draft,signature:this.signature,live:this.live,confirm:this.live&&write?op:''});
      if(!this.live && op!=='webhook'){
        if(!res.debug)throw Error('refresh');
        Object.assign(res,simulate(this.state,op,data,key,this.sample));
      }
      if(!res.status)throw Error('refresh');
      this.last={...item,...res,mock:!this.live,op,ms:Math.round(performance.now()-start)};
      this.logs=[this.last,...this.logs].slice(0,30);this.tab='response';
      this.describe(res.body,op);
    }catch(e){this.error=e.message==='refresh'?'refresh':{message:e.message}}finally{this.busy=false}
  },
  get responseBody(){
    return this.last?.mock ? demoI18n.mockBody(this.locale,this.last.body) : this.last?.body;
  },
  // Derive labels from the last result so switching language never replays an action.
  get summary(){
    const b=this.responseBody, op=this.last?.op;
    if(!b || !op)return '';
    if(b.error)return b.error.code;
    if(op==='preview' && !this.quote)return this.tr('oneItem');
    if(b.total){
      const label=b.idempotentHit?this.tr('replay'):b.order_id||this.tr('estimate');
      return label+' · '+this.money(b.total.payment.amount);
    }
    if(op==='pay'||op==='cancel')return this.tr(b.pending?'pending':b.status);
    if(op==='detail')return b.order.order_id+' · '+this.tr(b.order.status);
    if(op==='webhook')return this.tr(b.valid?'valid':'invalid');
    return '';
  },
  get note(){
    const b=this.responseBody;
    if(!b)return '';
    if(b.error)return b.error.message;
    if(b.total){
      const t=b.total;
      return [this.tr('goods')+' '+this.money(t.merchandise.amount),
        this.tr('shipping')+' '+this.money(t.shipping.amount),
        this.tr('serviceFee')+' '+this.money(t.procurement_fee.amount)].join(' · ');
    }
    if(this.last.op==='detail')return this.tr('refund')+' · '+this.tr(b.order.refund_status);
    return '';
  },
  describe(b,op){
    if(b.error)return;
    if(op==='preview'){
      const line=b.sellers?.[0]?.lines?.[0];
      this.quote=null;
      if(!line || b.sellers.length!==1 || b.sellers[0].lines.length!==1 || b.unavailable_lines?.length)return;
      const {offer_id,spec_id,quantity,sku_img,title,spec_title}=line;
      this.quote={channel:b.channel,domestic_shipping_fee:b.total.shipping.amount,
        lines:[{offer_id,spec_id,quantity,sku_img,title,spec_title,unit_price:line.unit_price.amount}]};
      this.next='standard';
    }
    if(op==='create'){
      this.orderId=b.order_id;this.due=b.total.payment.amount;
      this.next=b.payment_mode==='manual'&&!b.idempotentHit?'pay':'detail';
    }
    if(op==='pay'||op==='cancel'){
      this.orderId=b.order_id;this.next='detail';
    }
    if(op==='detail'){
      this.orderId=b.order.order_id;this.due=b.order.total.amount;
      this.next=b.order.status==='wait_payment'&&b.order.payment_mode==='manual'?'pay':b.order.status==='cancelled'?'':'logistics';
    }
  }
})));
