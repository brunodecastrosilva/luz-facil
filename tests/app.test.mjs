/* O app no navegador: os caminhos que uma pessoa faz, do primeiro uso à cópia de segurança. */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { AxeBuilder } from '@axe-core/playwright';
import { readFile } from 'node:fs/promises';
import { servir } from './servidor.mjs';

let srv, nav;
before(async () => { srv = await servir(); nav = await chromium.launch(process.env.PLAYWRIGHT_CHANNEL ? { channel: process.env.PLAYWRIGHT_CHANNEL } : {}); });
after(async () => { await nav?.close(); await srv?.fechar(); });

const CASA = {
  v: 1, leituras: [], sim: { on: {}, proprias: [] },
  tarifa: { preco: 1, propria: true, bandeira: 'verde', ligacao: 'mono', cip: 0, ciclo: 30 },
  pref: { tema: 'auto', periodo: 'mes', anim: false, ordem: 'gasto' },
  aparelhos: [
    { id: 'c', base: 'chuveiro', nome: 'Chuveiro elétrico', tipo: 'chuveiro', comodo: 'Banheiro', w: 5500, min: 24, dias: 7, qtd: 1, modo: 'tempo', fator: 1 },
    { id: 'g', base: 'geladeira', nome: 'Geladeira', tipo: 'geladeira', comodo: 'Cozinha', modo: 'mensal', kwhMes: 45, qtd: 1 },
    { id: 'l', base: 'lampada-inc', nome: 'Lâmpada incandescente', tipo: 'lampada', comodo: 'Casa toda', w: 60, min: 300, dias: 7, qtd: 2, modo: 'tempo', fator: 1 },
  ],
};
async function abrir({ dados, largura = 390, altura = 844, tema = 'dark', hash = '', movimento = 'reduce' } = {}) {
  const ctx = await nav.newContext({ viewport: { width: largura, height: altura }, colorScheme: tema, reducedMotion: movimento, locale: 'pt-BR', acceptDownloads: true });
  const p = await ctx.newPage();
  p.erros = [];
  p.on('console', m => { if (m.type() === 'error' && !/sw\.js|service worker/i.test(m.text())) p.erros.push(m.text()); });
  p.on('pageerror', e => p.erros.push(String(e)));
  if (dados) await ctx.addInitScript(d => { if (!sessionStorage.getItem('posto')) { localStorage.setItem('luzfacil.dados', JSON.stringify(d)); sessionStorage.setItem('posto', '1'); } }, dados);
  await p.goto(srv.url + hash);
  await p.waitForSelector('#tela > div');
  return p;
}
const texto = (p, s) => p.locator(s).innerText();
const semErros = p => assert.deepEqual(p.erros, [], 'erros no console');
const dados = p => p.evaluate(() => JSON.parse(localStorage.getItem('luzfacil.dados')));

test('primeiro uso: a casa no escuro acende com os aparelhos marcados', async () => {
  const p = await abrir();
  assert.match(await texto(p, '#tela'), /Sua casa ainda está no escuro/i);
  await p.click('[data-acao=montar]');
  assert.equal(await p.locator('dialog .pega[aria-pressed=true]').count(), 6);
  await p.click('dialog .pega[data-id=tv]');
  assert.match(await texto(p, 'dialog [data-ok]'), /5 aparelhos/);
  await p.click('dialog [data-ok]');
  await p.waitForSelector('.ap');
  assert.equal(await p.locator('.ap').count(), 5);
  /* chuveiro 66 + geladeira 45 + 6 LED 8,1 + lavadora 6,43 + micro-ondas 6,5 = 132,03 kWh × 0,95 */
  assert.match(await texto(p, '#total'), /125,43/);
  assert.match(await p.locator('.medidor').getAttribute('aria-label'), /132,0 kWh/);
  assert.equal((await dados(p)).aparelhos.length, 5);
  semErros(p); await p.context().close();
});

test('editar um aparelho muda o total, guarda e sobrevive a recarregar', async () => {
  const p = await abrir({ dados: CASA });
  assert.match(await texto(p, '#total'), /129,00/); // 66 + 45 + 18
  await p.click('.ap[data-id=c]');
  assert.match(await texto(p, '#v-custo'), /66,00/);
  assert.equal(await texto(p, '#o-banhos'), '3'); assert.equal(await texto(p, '#o-minb'), '8');
  for (let i = 0; i < 4; i++) await p.click('dialog [data-minb="-1"]'); // 3 banhos de 4 min = 12 min
  assert.match(await texto(p, '#v-custo'), /33,00/);
  await p.fill('#f-w', '4.400');
  assert.match(await texto(p, '#v-custo'), /26,40/);
  await p.click('dialog [data-qtd="1"]');
  assert.match(await texto(p, '#v-custo'), /52,80/);
  await p.click('dialog [data-ok]');
  await p.waitForSelector('dialog', { state: 'detached' });
  assert.match(await texto(p, '#total'), /115,80/);
  await p.reload(); await p.waitForSelector('.ap');
  assert.match(await texto(p, '#total'), /115,80/);
  const c = (await dados(p)).aparelhos.find(a => a.id === 'c');
  assert.deepEqual([c.w, c.min, c.qtd, c.banhos, c.minBanho], [4400, 12, 2, 3, 4]);
  assert.match(await texto(p, '.ap[data-id=c]'), /3 banhos de 4 min/);
  /* os outros aparelhos usam a régua de tempo */
  await p.click('.ap[data-id=l]'); await p.locator('#f-min').fill('19'); // 2 h 30
  assert.match(await texto(p, '#o-min'), /2 h 30/); assert.match(await texto(p, '#v-custo'), /9,00/);
  await p.click('dialog [data-fechar]'); await p.waitForSelector('dialog', { state: 'detached' });
  semErros(p); await p.context().close();
});

test('excluir tem desfazer; adicionar pelo catálogo entra na casa', async () => {
  const p = await abrir({ dados: CASA });
  await p.click('.ap[data-id=g]'); await p.click('dialog [data-excluir]');
  await p.waitForSelector('dialog', { state: 'detached' });
  assert.equal(await p.locator('.ap').count(), 2);
  await p.click('#aviso button');
  assert.equal(await p.locator('.ap').count(), 3);
  await p.click('.nav-mais'); await p.fill('#busca', 'ar');
  assert.match(await p.locator('dialog .pega').first().innerText(), /Ar-condicionado/);
  await p.click('dialog .pega[data-id=ar-9]');
  await p.waitForSelector('#v-custo');
  assert.match(await texto(p, '#v-custo'), /137,76/); // 820 W × 8 h × 30 × 0,7
  await p.click('dialog [data-ok]');
  await p.waitForSelector('dialog', { state: 'detached' });
  assert.equal(await p.locator('.ap').count(), 4);
  assert.match(await p.locator('.ap').first().innerText(), /Ar-condicionado/);
  semErros(p); await p.context().close();
});

test('minha conta de luz: o preço sai da conta e vale na casa', async () => {
  const p = await abrir({ dados: { ...CASA, tarifa: { ...CASA.tarifa, preco: 0.95, propria: false } } });
  assert.match(await texto(p, '[data-acao=tarifa]'), /usar o preço da minha conta/);
  await p.click('[data-acao=tarifa]');
  await p.fill('#c-total', '289,90'); await p.fill('#c-kwh', '262'); await p.fill('#t-cip', '18,40');
  assert.match(await texto(p, '#c-preco'), /1,036/);
  await p.click('#c-usar'); await p.click('dialog [data-ok]');
  await p.waitForSelector('dialog', { state: 'detached' });
  const d = await dados(p);
  assert.equal(d.tarifa.propria, true); assert.equal(d.tarifa.preco, 1.036); assert.equal(d.tarifa.cip, 18.4);
  assert.match(await texto(p, '#total'), /152,04/); // 129 × 1,036 + 18,40
  assert.match(await texto(p, '.feita'), /Energia\s*R\$\s133,64[\s\S]*Iluminação\s*R\$\s18,40/);
  semErros(p); await p.context().close();
});

test('meta da conta: mostra se a casa cabe e leva às ideias quando passa', async () => {
  const p = await abrir({ dados: CASA });
  await p.click('[data-acao=meta]');
  await p.fill('#m-valor', '100');
  await p.click('dialog [data-ok]');
  assert.match(await texto(p, '.meta.passou'), /Meta de R\$\s100,00[\s\S]*passa R\$\s29,00/);
  assert.equal((await dados(p)).meta, 100);
  await p.click('.meta-dica');
  assert.match(await texto(p, '.meta-frase.passou'), /Hoje a conta passa R\$\s29,00 da meta/);
  await p.goto(srv.url + '#casa');
  await p.click('[data-acao=meta]');
  await p.fill('#m-valor', '150');
  await p.click('dialog [data-ok]');
  assert.match(await texto(p, '.meta.cabe'), /sobram R\$\s21,00/);
  await p.click('[data-acao=meta]');
  await p.click('dialog [data-tirar]');
  assert.equal((await dados(p)).meta, 0);
  assert.equal(await p.locator('.meta-nova').count(), 1);
  semErros(p);
});

test('leituras: com duas leituras o app diz para onde a conta caminha', async () => {
  const p = await abrir({ dados: CASA, hash: '#leituras' });
  assert.match(await texto(p, '#tela'), /Duas leituras bastam/i);
  const dia = n => p.evaluate(n => { const d = new Date(); d.setDate(d.getDate() - n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }, n);
  await p.click('[data-acao=leitura][data-conta]');
  await p.fill('#l-kwh', '12345'); await p.fill('#l-data', await dia(10)); await p.click('dialog [data-ok]');
  await p.waitForSelector('dialog', { state: 'detached' });
  assert.match(await texto(p, '#tela'), /Falta uma leitura/i);
  await p.click('#anotar'); await p.fill('#l-kwh', '12445'); await p.click('dialog [data-ok]');
  await p.waitForSelector('dialog', { state: 'detached' });
  const t = await texto(p, '#tela');
  assert.match(t, /A conta caminha para/i); assert.match(t, /300,00/); assert.match(t, /300 kWh até/); assert.match(t, /10,0 kWh/);
  /* leitura menor pede confirmação antes de aceitar */
  await p.click('#anotar'); await p.fill('#l-kwh', '100'); await p.click('dialog [data-ok]');
  assert.match(await texto(p, '#l-ajuda'), /menor que a leitura/);
  await p.click('dialog [data-fechar]');
  semErros(p); await p.context().close();
});

test('simular: ligar uma ideia mostra a economia e aplicar muda a casa', async () => {
  const p = await abrir({ dados: CASA, hash: '#simular' });
  assert.equal(await p.locator('[data-acao=ideia]').count(), 3); // banho, LED e 1 hora a menos de lâmpada
  await p.click('[data-acao=ideia][data-id="c:banho"]');
  assert.match(await texto(p, '.economia'), /16,50 por mês/); assert.match(await texto(p, '.economia'), /198,00 em um ano/);
  await p.click('[data-acao=ideia][data-id="l:led"]');
  assert.match(await texto(p, '.economia'), /31,80 por mês/);
  await p.click('[data-acao=aplicar-sim]'); await p.click('dialog [data-ok]');
  await p.waitForSelector('.ap'); await p.waitForTimeout(400);
  assert.match(p.url(), /#casa$/, 'continua na Casa depois de a janela fechar');
  assert.match(await texto(p, '#total'), /97,20/);
  const d = await dados(p);
  assert.equal(d.aparelhos.find(a => a.id === 'c').min, 18); assert.equal(d.aparelhos.find(a => a.id === 'l').w, 9);
  semErros(p); await p.context().close();
});

test('simular do seu jeito: o teste fica guardado sem mexer na casa', async () => {
  const p = await abrir({ dados: CASA, hash: '#simular' });
  await p.click('[data-acao=testar]'); await p.click('dialog .li[data-id=c]');
  await p.waitForSelector('#f-w'); await p.fill('#f-w', '4400'); await p.click('dialog [data-ok]');
  await p.waitForSelector('dialog', { state: 'detached' });
  assert.match(await texto(p, '#tela'), /5\.500 W → 4\.400 W/);
  assert.match(await texto(p, '.economia'), /13,20 por mês/);
  assert.equal((await dados(p)).aparelhos.find(a => a.id === 'c').w, 5500);
  semErros(p); await p.context().close();
});

test('testar a geladeira compara só os kWh da etiqueta', async () => {
  const p = await abrir({ dados: CASA, hash: '#simular' });
  await p.click('[data-acao=testar]'); await p.click('dialog .li[data-id=g]');
  await p.waitForSelector('#f-kwh'); await p.fill('#f-kwh', '30'); await p.click('dialog [data-ok]');
  await p.waitForSelector('dialog', { state: 'detached' });
  const t = await texto(p, '#tela');
  assert.match(t, /45 → 30 kWh por mês/);
  assert.doesNotMatch(t, /undefined|NaN|dias por semana/);
  assert.match(await texto(p, '.economia'), /15,00 por mês/);
  semErros(p); await p.context().close();
});

test('cópia de segurança: baixa, apaga tudo e restaura igual', async () => {
  const p = await abrir({ dados: CASA, hash: '#mais' });
  const [baixado] = await Promise.all([p.waitForEvent('download'), p.click('[data-acao=baixar]')]);
  const caminho = await baixado.path(), copia = JSON.parse(await readFile(caminho, 'utf8'));
  assert.equal(copia.app, 'luz-facil'); assert.equal(copia.dados.aparelhos.length, 3);
  await p.click('[data-acao=apagar]'); await p.click('dialog [data-ok]');
  await p.waitForSelector('[data-acao=montar]');
  assert.equal(await p.evaluate(() => localStorage.getItem('luzfacil.dados')), null);
  await p.goto(srv.url + '#mais'); await p.waitForSelector('#arq', { state: 'attached' });
  await p.setInputFiles('#arq', caminho); await p.click('dialog [data-ok]');
  await p.waitForFunction(() => JSON.parse(localStorage.getItem('luzfacil.dados') || '{}').aparelhos?.length === 3);
  /* arquivo que não é do app é recusado com explicação */
  await p.setInputFiles('#arq', { name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{"oi":1}') });
  await p.waitForSelector('#aviso.on'); assert.match(await texto(p, '#aviso'), /não é uma cópia do Luz Fácil/);
  semErros(p); await p.context().close();
});

test('o Voltar do aparelho fecha a janela e não sai da tela', async () => {
  const p = await abrir({ dados: CASA });
  await p.click('.ap[data-id=c]'); await p.waitForSelector('dialog[open]');
  await p.goBack(); await p.waitForSelector('dialog', { state: 'detached' });
  assert.equal(await p.locator('.ap').count(), 3);
  semErros(p); await p.context().close();
});

test('texto de fora não vira HTML', async () => {
  const mau = structuredClone(CASA); mau.aparelhos[0].nome = '<img src=x onerror="window.furo=1">';
  const p = await abrir({ dados: mau });
  assert.equal(await p.evaluate(() => window.furo), undefined);
  assert.equal(await p.locator('#tela img').count(), 0);
  await p.context().close();
});

for (const [largura, altura] of [[320, 568], [390, 844], [768, 1024], [1280, 800]]) {
  test(`sem rolagem lateral em ${largura} px`, async () => {
    for (const hash of ['', '#leituras', '#simular', '#mais']) {
      const p = await abrir({ dados: CASA, largura, altura, hash });
      const sobra = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      assert.ok(sobra <= 0, `${hash || 'casa'} passa ${sobra}px da largura`);
      await p.context().close();
    }
  });
}

for (const tema of ['dark', 'light']) {
  test(`acessibilidade (axe, WCAG 2.2 AA) no tema ${tema === 'dark' ? 'escuro' : 'claro'}`, async () => {
    const hoje = new Date(), iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const cheio = { ...CASA, leituras: [{ id: '1', data: iso(new Date(hoje - 10 * 864e5)), kwh: 100, conta: true }, { id: '2', data: iso(hoje), kwh: 200 }], sim: { on: { 'c:banho': true }, proprias: [] } };
    const conferir = async (p, onde) => {
      const r = await new AxeBuilder({ page: p }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
      assert.deepEqual(r.violations.map(v => `${onde}: ${v.id} (${v.nodes.length}) ${v.nodes[0].target}`), []);
    };
    for (const hash of ['', '#leituras', '#simular', '#mais']) { const p = await abrir({ dados: cheio, tema, hash }); await conferir(p, hash || 'casa'); await p.context().close(); }
    const v = await abrir({ tema }); await conferir(v, 'vazio'); await v.click('[data-acao=montar]'); await v.waitForSelector('dialog[open]'); await conferir(v, 'montar'); await v.context().close();
    const p = await abrir({ dados: cheio, tema });
    await p.click('.ap[data-id=c]'); await p.waitForSelector('dialog[open]'); await conferir(p, 'editar'); await p.click('dialog [data-fechar]'); await p.waitForSelector('dialog', { state: 'detached' });
    await p.click('[data-acao=tarifa]'); await p.waitForSelector('dialog[open]'); await conferir(p, 'tarifa');
    await p.context().close();
  });
}
