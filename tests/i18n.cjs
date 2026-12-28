const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const saved = new Map();
const sandbox = vm.createContext({
  URL,
  location: {href: 'http://localhost/'},
  history: {replaceState: (_, title, url) => { sandbox.location.href = String(url); }},
  localStorage: {
    getItem: key => saved.get(key),
    setItem: (key, value) => saved.set(key, value)
  },
  document: {
    documentElement: {},
    addEventListener: (_, callback) => callback()
  },
  Alpine: {data: (_, factory) => { sandbox.factory = factory; }}
});
for (const file of ['i18n.js', 'app.js']) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../public', file), 'utf8'), sandbox);
}
const i18n = vm.runInContext('demoI18n', sandbox);
assert.equal(i18n.initialLocale(), 'en');
assert.equal(sandbox.factory().locale, 'en');
sandbox.location.href = 'http://localhost/?lang=invalid';
assert.equal(i18n.initialLocale(), 'en');
sandbox.location.href = 'http://localhost/';
i18n.applyLocale('ru', 'SDK');
assert.equal(i18n.initialLocale(), 'ru');
sandbox.location.href = 'http://localhost/?lang=zh';
assert.equal(i18n.initialLocale(), 'zh');
sandbox.location.href = 'http://localhost/?lang=en';
assert.equal(i18n.initialLocale(), 'en');
i18n.applyLocale('zh', 'SDK');
assert.equal(sandbox.document.documentElement.lang, 'zh-CN');
assert.equal(sandbox.location.href, 'http://localhost/?lang=zh');

const demo = sandbox.factory();
const body = {error:{code:'ORDER_AMOUNT_CHANGED',message:'请使用建单返回的 total.payment.amount'}};
demo.last = {mock:true, op:'pay', body};
demo.tab = 'response';
demo.data = {order_id:'测试-123',pay_amount:1};
for (const [locale,preview,message] of [
  ['zh','商品预览','请使用'], ['en','Product preview','Use'], ['ru','Расчёт стоимости','Укажите']
]) {
  demo.locale = locale;
  assert.equal(demo.tr(demo.route[1]), preview);
  assert.ok(demo.note.startsWith(message));
  assert.equal(JSON.parse(demo.output).error.message, demo.note);
  assert.equal(demo.summary, 'ORDER_AMOUNT_CHANGED');
  assert.equal(demo.data.order_id, '测试-123');
  for (const [id, route] of Object.entries(demo.routes)) {
    demo.current = id;
    for (const key of [route[0],route[1],route[5],...demo.fields.map(f=>f[0])]) {
      if (key !== 'SKU') assert.notEqual(demo.tr(key),key);
    }
  }
  demo.current = 'preview';
}
demo.last.mock = false;
assert.equal(demo.note, '请使用建单返回的 total.payment.amount');
assert.deepEqual(JSON.parse(demo.output), body);
console.log('Language tests passed');
