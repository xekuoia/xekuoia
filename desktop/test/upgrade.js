/* installing over a previous version keeps what the app saved on its own.
   node test/upgrade.js <executable> put   (with the old version)     node test/upgrade.js <executable> get   (with the new one) */
const { _electron } = require('playwright-core');
const assert = require('node:assert');
const [exe, what] = process.argv.slice(2), wait = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const app = await _electron.launch({ executablePath: exe }), page = await app.firstWindow(); await wait(4000);
  const version = await app.evaluate(({ app }) => app.getVersion());
  if (what === 'put') { await page.evaluate(async () => { localStorage.setItem('xekuoia-prueba', 'sigue'); document.querySelector('#projNameIn').value = 'Antes de actualizar'; document.querySelector('#projNameIn').dispatchEvent(new Event('input')); }); await wait(7000); }
  else {
    const got = await page.evaluate(() => ({ kept: localStorage.getItem('xekuoia-prueba'), offered: document.querySelector('#rescue').classList.contains('open') }));
    console.log(got); assert.deepEqual(got, { kept: 'sigue', offered: true }, 'the update lost what was saved');
  }
  console.log(what, version); await app.evaluate(({ app }) => app.exit(0)).catch(() => {}); process.exit(0);
})().catch(e => { console.error(String(e).slice(0, 1500)); process.exit(1); });
