/* Abre o app, corta a rede e recarrega: tem de abrir igual. node tools/semrede.mjs */
import { chromium } from 'playwright';
import { servir } from '../tests/servidor.mjs';
const s = await servir();
const b = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || 'chrome' });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'pt-BR' });
const p = await ctx.newPage();
await p.goto(s.url); await p.waitForSelector('#tela > *');
const pronto = await p.evaluate(() => navigator.serviceWorker ? navigator.serviceWorker.ready.then(r => !!r.active) : false);
await p.waitForTimeout(1500); await p.reload(); await p.waitForSelector('#tela > *'); await p.waitForTimeout(800);
await ctx.setOffline(true);
let ok = true, msg = '';
try { await p.reload({ timeout: 8000 }); await p.waitForSelector('#tela > *', { timeout: 5000 }); msg = (await p.locator('#tela').innerText()).slice(0, 60).replace(/\n/g, ' '); } catch (e) { ok = false; msg = String(e).slice(0, 200); }
const fontes = await p.evaluate(() => document.fonts.check('16px "Barlow Condensed"') + '/' + document.fonts.check('16px "Atkinson Hyperlegible Next"')).catch(() => '?');
console.log('service worker ativo:', pronto, '| sem rede:', ok ? 'abre' : 'NÃO ABRE', '|', msg, '| fontes:', fontes);
await b.close(); await s.fechar(); process.exit(ok ? 0 : 1);
