/* Usuário sem juízo: toca em tudo, escreve qualquer coisa, e o app não pode quebrar nem mostrar NaN.
   uso: node tools/macaco.mjs [passos] [semente] [largura] */
import { chromium } from 'playwright';
import { servir } from '../tests/servidor.mjs';
const [, , PASSOS = 400, SEMENTE = 1, L = 390] = process.argv;
let s = +SEMENTE; const sorte = () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296;
const um = l => l[Math.floor(sorte() * l.length)];
const srv = await servir();
const b = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || 'chrome' });
const ctx = await b.newContext({ viewport: { width: +L, height: 844 }, locale: 'pt-BR', reducedMotion: sorte() < .5 ? 'reduce' : 'no-preference' });
const p = await ctx.newPage();
const erros = []; p.on('console', m => m.type() === 'error' && !/sw\.js|service worker/i.test(m.text()) && erros.push(m.text())); p.on('pageerror', e => erros.push('PAGEERROR ' + e.message));
p.on('dialog', d => d.dismiss().catch(() => {}));
p.on('download', d => d.cancel().catch(() => {}));
await p.goto(srv.url); await p.waitForSelector('#tela > *');
const TEXTOS = ['0', '1', '7', '12,5', '99999', '0,01', '-3', 'abc', '', '1.234,56', '5.500', '<b>x</b>', '999999999', '0,0', '  '];
const ruins = [];
for (let i = 0; i < +PASSOS; i++) {
  const acao = sorte();
  try {
    if (acao < .08) { await p.goBack({ timeout: 800 }).catch(() => {}); if (!p.url().startsWith(srv.url)) await p.goto(srv.url); }
    else if (acao < .14) await p.goto(srv.url + um(['#casa', '#leituras', '#simular', '#mais', '#nada']));
    else if (acao < .34) {
      const campos = await p.$$('dialog[open] input:not([type=file]):not([type=range]):not([type=date]), dialog[open] input[type=range]');
      if (campos.length) { const c = um(campos); const t = await c.getAttribute('type'); if (t === 'range') await c.evaluate((e, v) => { e.value = e.min * 1 + (e.max - e.min) * v; e.dispatchEvent(new Event('input', { bubbles: true })); }, sorte()); else await c.fill(um(TEXTOS), { timeout: 500 }); }
    } else {
      const raiz = (await p.$('dialog[open]')) ? 'dialog[open] ' : '';
      const alvos = await p.$$(`${raiz}button:visible, ${raiz}a[href^="#"]:visible, ${raiz}[role=switch]:visible`);
      if (alvos.length) await um(alvos).click({ timeout: 500, force: sorte() < .2 });
    }
  } catch { /* alvo sumiu ou está coberto: segue */ }
  if (i % 5 === 0) {
    const t = await p.evaluate(() => document.body.innerText);
    const m = t.match(/.{0,40}(NaN|undefined|Infinity|\[object|null kWh|R\$\s-).{0,30}/);
    if (m) ruins.push(`passo ${i}: ${m[0].replace(/\n/g, ' | ')}`);
    const larg = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if (larg > 1) ruins.push(`passo ${i}: rolagem de lado de ${larg}px em ${location.hash}`);
  }
}
const dados = await p.evaluate(() => localStorage.getItem('luzfacil.dados'));
try { const d = JSON.parse(dados || '{}'); for (const a of d.aparelhos || []) for (const k of ['w', 'min', 'dias', 'qtd']) if (a.modo !== 'mensal' && !(Number.isFinite(a[k]) && a[k] >= 0)) ruins.push(`dado ruim: ${a.nome}.${k}=${a[k]}`); if (!(d.meta >= 0)) ruins.push('meta ruim: ' + d.meta); } catch { ruins.push('dados ilegíveis'); }
try { const d = JSON.parse(dados || '{}'); console.log(`  fim: ${(d.aparelhos || []).length} aparelhos, ${(d.leituras || []).length} leituras, meta ${d.meta}, preço ${d.tarifa?.preco}, testes ${d.sim?.proprias?.length}`); } catch { /* já anotado */ }
console.log(`semente ${SEMENTE}, ${PASSOS} passos, largura ${L}:`, erros.length || ruins.length ? 'PROBLEMAS' : 'sem problemas');
for (const e of [...new Set(erros)].slice(0, 10)) console.log('  erro:', e.slice(0, 300));
for (const r of [...new Set(ruins)].slice(0, 15)) console.log('  ', r);
await b.close(); await srv.fechar();
process.exit(erros.length || ruins.length ? 1 : 0);
