// Run with Node 22+ and Chrome: node tests/ui-smoke.mjs
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

const profile = await mkdtemp(join(tmpdir(), 'room-ui-'));
const chrome = spawn(process.env.CHROME_BIN || 'google-chrome', [
  '--headless', '--no-first-run', '--disable-gpu', '--remote-debugging-port=0',
  `--user-data-dir=${profile}`, 'about:blank'
], { stdio: 'ignore' });
const exited = once(chrome, 'exit');
let ws;
try {
  const portFile = join(profile, 'DevToolsActivePort');
  let port;
  for (let i = 0; i < 100 && !port; i++) {
    port = await readFile(portFile, 'utf8').then(text => text.split('\n')[0], () => null);
    if (!port) await delay(50);
  }
  assert.ok(port, 'Chrome did not open a debugging port');
  const [tab] = await fetch(`http://127.0.0.1:${port}/json/list`).then(r => r.json());
  ws = new WebSocket(tab.webSocketDebuggerUrl);
  await once(ws, 'open');
  let id = 0;
  const call = (method, params = {}) => new Promise((resolve, reject) => {
    const requestId = ++id;
    const listener = ({ data }) => {
      const result = JSON.parse(data);
      if (result.id !== requestId) return;
      ws.removeEventListener('message', listener);
      result.error ? reject(new Error(result.error.message)) : resolve(result.result);
    };
    ws.addEventListener('message', listener);
    ws.send(JSON.stringify({ id: requestId, method, params }));
  });
  const run = async expression => {
    const result = await call('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    assert.ok(!result.exceptionDetails, result.exceptionDetails?.exception?.description);
    return result.result.value;
  };
  const waitFor = async expression => {
    for (let i = 0; i < 150; i++) {
      if (await run(expression)) return;
      await delay(100);
    }
    assert.fail(`Browser condition not met: ${expression}`);
  };
  const resize = (width, height) => call('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });

  await resize(375, 640);
  await call('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'dark' }] });
  await call('Page.navigate', { url: new URL('../index.html', import.meta.url).href });
  await waitFor("document.querySelectorAll('article').length === 8 && getComputedStyle(document.querySelector('header > div')).display === 'grid'");
  await run(`
    window.$ = selector => document.querySelector(selector);
    window.click = text => [...document.querySelectorAll('button')].find(node => node.textContent.trim() === text).click();
    window.change = (selector, value) => {
      const field = $(selector);
      const proto = field.tagName === 'SELECT' ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
      Object.getOwnPropertyDescriptor(proto, 'value').set.call(field, value);
      field.dispatchEvent(new Event(field.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
    };
  `);
  for (const width of [320, 375, 768, 1024, 1440]) {
    await resize(width, 800);
    assert.deepEqual(await run(`[document.documentElement.scrollWidth, document.documentElement.clientWidth, [...document.querySelectorAll('body *')].filter(x => x.getBoundingClientRect().right > innerWidth).map(x => x.tagName + ':' + x.className).slice(0, 5)]`), await run('[document.documentElement.clientWidth, document.documentElement.clientWidth, []]'), `Overflow at ${width}px`);
  }
  await run(`change('input[type=search]', 'หอสมุด')`);
  await waitFor(`[...document.querySelectorAll('article')].length === 3 && !document.body.innerText.includes('Smart Brainstorm 702')`);
  await run(`$('summary').click(); change('details label:nth-child(2) select', '1-2')`);
  await waitFor(`document.querySelectorAll('article').length === 2 && $('article h3').textContent === 'Silent Study Pod A-1'`);
  await run(`$('fieldset label:nth-child(2) input').click()`);
  await waitFor(`document.querySelectorAll('article').length === 0`);
  await run(`$('fieldset label:nth-child(2) input').click()`);
  await waitFor(`document.querySelectorAll('article').length === 2`);
  await run(`click('ผังชั้น')`);
  await waitFor(`$('section[aria-label="ผังชั้นจำลอง"] select').value === 'library' && $('section[aria-label="ผังชั้นจำลอง"] button').textContent.includes('Silent Study Pod A-1')`);
  await run(`$('section[aria-label="ผังชั้นจำลอง"] button').focus()`);
  await call('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', text: '\r', windowsVirtualKeyCode: 13 });
  await call('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
  await waitFor(`$('section[aria-label="ผังชั้นจำลอง"] button').getAttribute('aria-pressed') === 'true' && $('article h3')?.textContent === 'Silent Study Pod A-1'`);
  await resize(375, 520);
  await run(`$('article button').focus(); click('จองทันที')`);
  await waitFor(`$('dialog[open]')?.innerText.includes('จอง Silent Study Pod A-1')`);
  await call('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
  await call('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
  await waitFor(`!$('dialog') && document.activeElement === $('article button')`);
  await run(`click('จองทันที')`);
  await waitFor(`Boolean($('dialog[open]'))`);
  await run(`change('dialog select', '14:00 - 15:00'); change('dialog label:nth-child(2) select', '2')`);
  await run(`click('ยืนยันการจอง')`);
  await waitFor(`$('dialog[open]')?.innerText.includes('14:00 - 15:00 น. · 2 คน')`);
  assert.ok(await run(`$('dialog').getBoundingClientRect().bottom <= innerHeight`));
  await run(`click('จำลองเช็คอิน')`);
  await waitFor(`$('dialog [role=status]').textContent.trim() === 'เช็คอินแล้ว'`);
  await run(`click('ยกเลิกการจอง')`);
  await waitFor(`!$('dialog') && $('article button').textContent.trim() === 'จองทันที'`);
  await run(`$('nav button:nth-child(2)').click()`);
  await waitFor(`document.body.innerText.includes('รายการจองของฉัน') && document.body.innerText.includes('ยกเลิกแล้ว')`);
  const checkTheme = async dark => {
    await waitFor(`$('meta[name="theme-color"]').content === '${dark ? '#202F40' : '#F5EEEB'}' && getComputedStyle(document.body).backgroundColor === '${dark ? 'rgb(32, 47, 64)' : 'rgb(245, 238, 235)'}'`);
    assert.ok(await run(`document.documentElement.classList.contains('dark') === ${dark}`));
    const ratio = await run(`(() => {
      const style = getComputedStyle($('main button'));
      const luminance = color => color.match(/\\d+/g).slice(0, 3).map(Number).map(n => n / 255)
        .map(n => n <= .04045 ? n / 12.92 : ((n + .055) / 1.055) ** 2.4)
        .reduce((sum, n, i) => sum + n * [.2126, .7152, .0722][i], 0);
      const colors = [luminance(style.color), luminance(style.backgroundColor)];
      return (Math.max(...colors) + .05) / (Math.min(...colors) + .05);
    })()`);
    assert.ok(ratio >= 4.5, `Primary button contrast in ${dark ? 'dark' : 'light'} mode: ${ratio}`);
  };
  await checkTheme(false);
  await run(`$('button[aria-label="ใช้ธีมมืด"]').click()`);
  await checkTheme(true);
  await run(`$('nav button:nth-child(3)').click()`);
  await waitFor(`document.body.innerText.includes('C - CS Student')`);
  console.log('Passed: 5 viewport widths, search, filters, keyboard map selection and dialog, booking, check-in, cancellation, navigation, and primary button contrast in both themes.');
} finally {
  ws?.close();
  chrome.kill();
  await exited;
  await rm(profile, { recursive: true, force: true, maxRetries: 3 });
}
