/* uso: node tools/ver.mjs <saida.png> [largura] [altura] [tema] [hash] [script-js-a-rodar] */
import { chromium } from 'playwright';
import { servir } from '../tests/servidor.mjs';
const [, , saida = '/tmp/ver.png', L = 390, A = 844, tema = 'dark', hash = '', js = ''] = process.argv;
const s = await servir();
const b = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || 'chrome' });
const p = await b.newPage({ viewport: { width: +L, height: +A }, deviceScaleFactor: 2, colorScheme: tema });
const erros = []; p.on('console', m => m.type() === 'error' && erros.push(m.text())); p.on('pageerror', e => erros.push('PAGEERROR ' + e.message));
await p.goto(s.url + hash); await p.waitForTimeout(600);
if (js) { const r = await p.evaluate(js); if (r !== undefined) console.log('=>', JSON.stringify(r)); await p.waitForTimeout(1600); }
await p.screenshot({ path: saida, fullPage: process.env.CHEIA === '1' });
if (erros.length) console.log('ERROS:\n' + erros.join('\n'));
await b.close(); await s.fechar();
