// Ejecutar: node tests/app.test.js  (requiere el paquete playwright)
const assert = require('assert/strict');
const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');
const { chromium } = require('playwright');

const APP = pathToFileURL(path.join(__dirname, '..', 'index.html')).href;
const tests = [];
const test = (name, fn) => tests.push({ name, fn });
const stored = p => p.evaluate(() => JSON.parse(localStorage.getItem('mentis.v1')));
const nav = (p, key) => p.click(`#nav [data-key=${key}]`);
const byTitle = async (p, t) => (await stored(p)).items.find(i => i.title === t);
async function add(p, title) {
  await nav(p, 'biblioteca');
  await p.click('[data-act=new]');
  await p.fill('#itemForm [name=title]', title);
  await p.click('#itemForm .primary');
}

test('carga sin errores y muestra el inicio', async p => {
  assert.equal(await p.textContent('h1'), 'Ahora aprendiendo');
  assert.equal(await p.locator('#nav button').count(), 4);
});
test('crea, persiste, edita y elimina', async p => {
  await add(p, 'Nuevo libro');
  await p.reload();
  let item = await byTitle(p, 'Nuevo libro');
  assert.ok(item);
  await nav(p, 'biblioteca');
  await p.click(`[data-id=${item.id}]`);
  await p.fill('#itemForm [name=title]', 'Editado');
  await p.click('#itemForm .primary');
  assert.ok(await byTitle(p, 'Editado'));
  await p.click(`[data-id=${item.id}]`);
  await p.click('[data-act=delete]');
  assert.equal(await byTitle(p, 'Editado'), undefined);
});
test('conecta elementos y limpia al eliminar', async p => {
  await nav(p, 'biblioteca');
  await p.click('[data-act=new]');
  await p.fill('#itemForm [name=title]', 'Con enlace');
  await p.click('#itemForm summary');
  await p.check('#itemForm [name=link][value=s3]');
  await p.click('#itemForm .primary');
  const item = await byTitle(p, 'Con enlace');
  assert.deepEqual(item.links, ['s3']);
  await p.click(`[data-id=${item.id}]`);
  await p.uncheck('#itemForm [name=link][value=s3]');
  await p.click('#itemForm .primary');
  assert.deepEqual((await byTitle(p, 'Con enlace')).links, []);
});
test('los indicadores cuentan lo que está en proceso', async p => {
  const books = () => p.textContent('.kpis [data-type=libro] b');
  assert.equal(await books(), '1');
  await add(p, 'Otro');
  await nav(p, 'inicio');
  assert.equal(await books(), '1');
});
test('desactivar un módulo lo oculta sin borrar', async p => {
  await nav(p, 'ajustes');
  await p.uncheck('#mod-investigacion');
  await nav(p, 'biblioteca');
  assert.equal(await p.locator('[data-key=investigacion]').count(), 0);
  assert.ok((await stored(p)).items.some(i => i.type === 'investigacion'));
});
test('el texto del usuario no se interpreta como HTML', async p => {
  await add(p, '<img src=x onerror="window.pwned=1">');
  assert.equal(await p.locator('#view img').count(), 0);
  assert.equal(await p.evaluate(() => window.pwned), undefined);
});
test('descarga y restaura un respaldo', async p => {
  await add(p, 'En respaldo');
  await nav(p, 'ajustes');
  const [dl] = await Promise.all([p.waitForEvent('download'), p.click('[data-act=export]')]);
  const file = await dl.path();
  assert.ok(JSON.parse(fs.readFileSync(file, 'utf8')).items.some(i => i.title === 'En respaldo'));
  await p.click('[data-act=reset]');
  assert.equal(await byTitle(p, 'En respaldo'), undefined);
  await p.setInputFiles('#restore', { name: 'r.json', mimeType: 'application/json', buffer: fs.readFileSync(file) });
  await p.waitForSelector('#toast:has-text("restaurado")');
  assert.ok(await byTitle(p, 'En respaldo'));
});
test('rechaza un respaldo inválido', async p => {
  await nav(p, 'ajustes');
  await p.setInputFiles('#restore', { name: 'r.json', mimeType: 'application/json', buffer: Buffer.from('{"a":1}') });
  await p.waitForSelector('#toast:has-text("No se pudo")');
});
test('no sobrescribe datos que no puede leer', async p => {
  await p.evaluate(() => localStorage.setItem('mentis.v1', 'roto'));
  await p.reload();
  await p.click('#themeBtn');
  assert.equal(await p.evaluate(() => localStorage.getItem('mentis.v1')), 'roto');
});
test('adjunta y descarga un documento', async p => {
  await nav(p, 'biblioteca');
  await p.click('[data-key=documentacion]');
  await p.click('[data-id=s8]');
  await p.setInputFiles('#itemForm [name=file]', { name: 'nota.txt', mimeType: 'text/plain', buffer: Buffer.from('hola') });
  await p.click('#itemForm .primary');
  await p.click('[data-id=s8]');
  const [dl] = await Promise.all([p.waitForEvent('download'), p.click('[data-act=download]')]);
  assert.equal(fs.readFileSync(await dl.path(), 'utf8'), 'hola');
});
test('busca con Ctrl+K', async p => {
  await p.keyboard.press('Control+k');
  await p.fill('#find', 'aurora');
  assert.equal(await p.locator('#found .row').count(), 1);
});
test('plan: horario, calendario, objetivos y competencias', async p => {
  await nav(p, 'plan');
  assert.equal(await p.locator('.week .card').count(), 7);
  await p.click('[data-key=calendario]');
  assert.ok(await p.locator('.month .day').count() >= 28);
  for (const k of ['objetivo', 'competencia']) {
    await p.click(`[data-key=${k}]`);
    assert.ok(await p.locator('.grid .card').count() > 0);
  }
});
test('la red filtra, acerca y abre elementos', async p => {
  await nav(p, 'ajustes');
  await p.click('[data-act=net]');
  const before = await p.getAttribute('#graph', 'viewBox');
  await p.click('[data-act=zoom][data-f="0.8"]');
  assert.notEqual(await p.getAttribute('#graph', 'viewBox'), before);
  await p.selectOption('#netType', 'caso');
  await p.click('#graph g[data-id=s6] circle');
  assert.ok(await p.isVisible('#itemForm'));
});

(async () => {
  const browser = await chromium.launch();
  let failed = 0;
  for (const { name, fn } of tests) {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('dialog', d => d.accept());
    page.setDefaultTimeout(5000);
    try {
      await page.goto(APP);
      await fn(page);
      assert.deepEqual(errors, []);
      console.log('ok   ', name);
    } catch (e) {
      failed++;
      console.log('FALLA', name, '\n     ', e.message);
    }
    await context.close();
  }
  await browser.close();
  console.log(`${tests.length - failed}/${tests.length} pruebas correctas`);
  process.exit(failed ? 1 : 0);
})();
