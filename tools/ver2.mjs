/* uso: node tools/ver2.mjs saida.png L A tema preparo.js acoes.js  — roda preparo (recarrega), espera, roda ações e fotografa */
import { chromium } from 'playwright';
import { servir } from '../tests/servidor.mjs';
import { readFileSync } from 'node:fs';
const [, , saida, L = 390, A = 844, tema = 'dark', prep = '', acoes = ''] = process.argv;
const s = await servir(); const b = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || 'chrome' });
const p = await b.newPage({ viewport: { width: +L, height: +A }, deviceScaleFactor: 1, colorScheme: tema, locale: 'pt-BR' });
const erros = []; p.on('console', m => m.type() === 'error' && erros.push(m.text())); p.on('pageerror', e => erros.push('PAGEERROR ' + e.message));
await p.goto(s.url); await p.waitForTimeout(400);
if (prep) { await p.evaluate(readFileSync(prep, 'utf8')).catch(() => {}); await p.waitForTimeout(1200); }
if (acoes) { const r = await p.evaluate(readFileSync(acoes, 'utf8')); if (r !== undefined) console.log('=>', JSON.stringify(r)); await p.waitForTimeout(2500); }
await p.screenshot({ path: saida, fullPage: process.env.CHEIA === '1' });
if (erros.length) console.log('ERROS:\n' + [...new Set(erros)].join('\n'));
await b.close(); await s.fechar();
