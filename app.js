/* Luz Fácil · o aplicativo. Os dados ficam só neste aparelho (localStorage, prefixo luzfacil.). */
import * as C from './conta.js';
import { CATALOGO, COMECO, COMODOS, icone } from './dados.js';

export const VERSAO = '0.4.0';
const CHAVE = 'luzfacil.dados';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const novoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const { reais, numero, minutos } = C;

/* ---------- estado ---------- */
const PADRAO = () => ({
  v: 1, aparelhos: [], leituras: [], meta: 0,
  tarifa: { preco: C.PRECO_PADRAO, propria: false, bandeira: 'verde', ligacao: 'mono', cip: 0, ciclo: 30 },
  sim: { on: {}, proprias: [] },
  pref: { tema: 'auto', periodo: 'mes', anim: true, ordem: 'gasto', simAba: 'mudar', tensao: 220 },
});
function carregar() {
  try {
    const d = JSON.parse(localStorage.getItem(CHAVE));
    if (d && d.v === 1) { const p = PADRAO(); return { ...p, ...d, tarifa: { ...p.tarifa, ...d.tarifa }, sim: { ...p.sim, ...d.sim }, pref: { ...p.pref, ...d.pref } }; }
  } catch { /* dado ilegível: começa do zero sem apagar o que há */ }
  return PADRAO();
}
let S = carregar();
function salvar() { try { localStorage.setItem(CHAVE, JSON.stringify(S)); } catch { avisar('Não deu para guardar neste aparelho: o armazenamento está cheio ou bloqueado.'); } }

/* ---------- ícones da moldura ---------- */
const ic = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IC = {
  casa: ic('<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6h-6v6H5a1 1 0 0 1-1-1z"/>'),
  relogio: ic('<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M7 10v4M10.500 10v4M14 10v4M17.500 10v4"/>'),
  simular: ic('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'),
  mais: ic('<circle cx="5" cy="12" r="1.300"/><circle cx="12" cy="12" r="1.300"/><circle cx="19" cy="12" r="1.300"/>'),
  soma: ic('<path d="M12 5v14M5 12h14"/>'),
  x: ic('<path d="M6 6l12 12M18 6L6 18"/>'),
  seta: '<svg class="seta" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>',
  vai: ic('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  conta: ic('<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>'),
  info: ic('<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.500v.01"/>'),
  tema: ic('<path d="M20 14.500A8 8 0 0 1 9.500 4 8 8 0 1 0 20 14.500z"/>'),
  copia: ic('<path d="M12 4v11M7.500 10.500L12 15l4.500-4.500M5 19h14"/>'),
  lixo: ic('<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>'),
  raio: ic('<path d="M13 3L5 13.500h6L10 21l8-10.500h-6z"/>'),
  parte: ic('<path d="M12 15V4M8 8l4-4 4 4M5 13v6h14v-6"/>'),
  lapis: ic('<path d="M4 20l1-4L16.500 4.500l3 3L8 19z"/>'),
};

/* ---------- utilidades de tela ---------- */
function aplicarCss(raiz = document) {
  for (const el of $$('[data-css]', raiz)) {
    for (const par of el.dataset.css.split(';')) { const i = par.indexOf(':'); if (i > 0) el.style.setProperty(par.slice(0, i).trim(), par.slice(i + 1).trim()); }
    el.removeAttribute('data-css');
  }
}
const toque = () => { try { S.pref.anim && navigator.vibrate && navigator.vibrate(8); } catch { /* sem vibração */ } };
const semMovimento = () => !S.pref.anim || matchMedia('(prefers-reduced-motion: reduce)').matches;

let avisoT;
function avisar(texto, acao) {
  const el = $('dialog[open]:last-of-type .aviso') || $('#aviso');
  el.innerHTML = `<div class="aviso-in"><span>${esc(texto)}</span>${acao ? `<button type="button">${esc(acao.rotulo)}</button>` : ''}</div>`;
  if (acao) $('button', el).onclick = () => { el.classList.remove('on'); acao.run(); };
  requestAnimationFrame(() => el.classList.add('on'));
  clearTimeout(avisoT); avisoT = setTimeout(() => el.classList.remove('on'), acao ? 7000 : 3600);
}

/* número que corre até o valor novo */
function correr(el, para, fmt) {
  const de = Number(el.dataset.v ?? para); el.dataset.v = para;
  if (semMovimento() || de === para) { el.innerHTML = fmt(para); return; }
  const t0 = performance.now(), dur = 700;
  (function quadro(t) {
    const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
    el.innerHTML = fmt(de + (para - de) * e);
    if (k < 1 && el.isConnected && Number(el.dataset.v) === para) requestAnimationFrame(quadro);
  })(t0);
}
const valorHTML = v => { const [i, c] = Math.abs(v).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).split(','); return `<small>R$</small>${i}<span class="cent">,${c}</span>`; };

/* ---------- janelas ---------- */
let empurrado = false;
const abertas = () => $$('dialog.janela[open]:not(.sai)');
function janela({ titulo, sub = '', corpo = '', pe = '', aoMontar, aoFechar, classe = '' }) {
  const d = document.createElement('dialog');
  d.className = 'janela ' + classe;
  d.setAttribute('aria-labelledby', 'j-t');
  d.innerHTML = `<div class="j-cab"><div><h2 id="j-t">${esc(titulo)}</h2>${sub ? `<p>${esc(sub)}</p>` : ''}</div><button type="button" class="ic-btn" data-fechar aria-label="Fechar">${IC.x}</button></div>
    <div class="j-corpo">${corpo}</div>${pe ? `<div class="j-pe">${pe}</div>` : ''}<div class="aviso" role="status" aria-live="polite"></div>`;
  document.body.append(d);
  aplicarCss(d);
  const fechar = (porVoltar = false) => {
    if (d.classList.contains('sai')) return;
    d.classList.add('sai');
    const fim = () => { d.close(); d.remove(); aoFechar && aoFechar(); };
    semMovimento() ? fim() : setTimeout(fim, 250);
    if (!porVoltar) setTimeout(() => { if (empurrado && !abertas().length) { empurrado = false; history.back(); } }, 0);
  };
  d.fechar = fechar;
  d.addEventListener('cancel', e => { e.preventDefault(); fechar(); });
  d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-fechar]')) fechar(); });
  d.showModal();
  $('.j-corpo', d).scrollTop = 0;
  if (!empurrado) { try { history.pushState({ janela: 1 }, ''); empurrado = true; } catch { /* sem histórico (página embutida): o Voltar não fecha a janela */ } }
  aoMontar && aoMontar(d, fechar);
  return { el: d, fechar };
}
addEventListener('popstate', () => { if (empurrado) { empurrado = false; for (const d of abertas()) d.fechar(true); } });

function confirmar({ titulo, texto, ok, perigo = false, aoConfirmar }) {
  janela({
    titulo, corpo: `<p>${esc(texto)}</p>`,
    pe: `<button type="button" class="btn" data-fechar>Cancelar</button><button type="button" class="btn cheio ${perigo ? 'perigo' : ''}" data-ok>${esc(ok)}</button>`,
    aoMontar: (d, fechar) => { $('[data-ok]', d).onclick = () => { fechar(); aoConfirmar(); }; },
  });
}

/* ---------- o relógio de luz ---------- */
function medidorHTML() {
  const fita = '<div class="fita">' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<span>${n}</span>`).join('') + '</div>';
  return `<div class="medidor" role="img" aria-label="Relógio de luz">
    <div class="med-caixa"><div class="med-placa">
      <div class="med-topo"><span>Luz Fácil</span><b>kWh</b></div>
      <div class="med-reg" aria-hidden="true">${[0, 1, 2, 3, 4].map(() => `<div class="tambor">${fita}</div>`).join('')}<div class="tambor dec">${fita}</div></div>
      <div class="med-leg"><span>por mês</span><span>décimos</span></div>
      <div class="med-fenda" aria-hidden="true"><div class="med-disco"><i class="med-marca"></i></div></div>
      <div class="med-rodape">Kd 3,6 Wh/volta · 60 Hz</div>
    </div></div>
    <div class="med-bornes" aria-hidden="true"><i></i><span>para a casa</span><i></i></div>
  </div>`;
}
/* põe o disco de uma fenda na velocidade certa para uma potência em W */
function girar(raiz, watts) {
  const liga = watts > 0 && !semMovimento();
  raiz.classList.toggle('gira', liga);
  if (!liga) return;
  const volta = Math.min(120, Math.max(.7, C.segundosPorVolta(watts)));
  for (const a of raiz.getAnimations({ subtree: true })) {
    if (a.animationName === 'marca') a.playbackRate = 10 / volta;
    if (a.animationName === 'serrilha') a.playbackRate = 2.4 / Math.max(.22, volta / 40);
  }
}
function medidorPor(el, kwh, watts) {
  const v = Math.min(999999, Math.round(Math.max(0, kwh) * 10));
  const dig = String(v).padStart(6, '0').split('');
  $$('.fita', el).forEach((f, i) => { f.style.transform = `translateY(-${dig[i] * 10}%)`; });
  el.setAttribute('aria-label', `Relógio de luz marcando ${numero(kwh, 1)} kWh por mês`);
  requestAnimationFrame(() => girar(el, watts));
}

/* ---------- navegação ---------- */
const ROTAS = { casa: telaCasa, leituras: telaLeituras, simular: telaSimular, mais: telaMais };
const rota = () => { const r = location.hash.replace(/^#\/?/, '').split('/')[0]; return ROTAS[r] ? r : 'casa'; };
function navHTML() {
  const r = rota(), it = (id, rot, i) => `<a class="nav-it" href="#${id}" ${r === id ? 'aria-current="page"' : ''}>${i}<span>${rot}</span></a>`;
  return `<div class="nav-in">${it('casa', 'Casa', IC.casa)}${it('leituras', 'Leituras', IC.relogio)}
    <button type="button" class="nav-mais" data-acao="novo" aria-label="Adicionar aparelho">${IC.soma}</button>
    ${it('simular', 'Simular', IC.simular)}${it('mais', 'Mais', IC.mais)}</div>`;
}
function desenhar({ entrada = true } = {}) {
  const tela = $('#tela');
  document.documentElement.dataset.tema = S.pref.tema === 'auto' ? '' : S.pref.tema;
  if (S.pref.tema === 'auto') delete document.documentElement.dataset.tema;
  document.documentElement.dataset.anim = S.pref.anim ? 'sim' : 'nao';
  $('#nav').innerHTML = navHTML();
  tela.innerHTML = `<div class="${entrada ? 'entra' : ''}">${ROTAS[rota()]()}</div>`;
  aplicarCss(tela);
  aposDesenhar();
  const claro = getComputedStyle(document.documentElement).colorScheme === 'light';
  $('meta[name="theme-color"]').content = claro ? '#FBF4E4' : '#1A1640';
}
addEventListener('hashchange', () => { desenhar(); scrollTo(0, 0); $('#tela').focus({ preventScroll: true }); });
/* troca de tela por código. Se há uma janela aberta, a entrada dela no histórico vira a tela nova:
   assim o history.back() que fecha a janela não desfaz a troca. */
function ir(id) {
  if (rota() === id) return desenhar({ entrada: false });
  if (empurrado) { empurrado = false; try { history.replaceState(null, '', '#' + id); } catch { location.hash = '#' + id; return; } desenhar(); scrollTo(0, 0); }
  else location.hash = '#' + id;
}
$('#pular').addEventListener('click', e => { e.preventDefault(); $('#tela').focus(); });

/* ---------- Casa ---------- */
const PERIODOS = { dia: ['por dia', 1 / 30], mes: ['por mês', 1], ano: ['por ano', 12] };
let recemChegados = new Set();

const banhosDe = a => a.tipo === 'chuveiro' && a.modo !== 'mensal' && a.banhos > 0 && a.banhos * a.minBanho === a.min;
function detalhe(a) {
  const q = a.qtd > 1 ? `${a.qtd} × ` : '';
  const onde = S.aparelhos.filter(x => x.nome === a.nome).length > 1 ? `${a.comodo} · ` : '';
  return onde + detalheSem(a, q);
}
function detalheSem(a, q) {
  if (a.modo === 'mensal') return `${q}${numero(a.kwhMes, a.kwhMes % 1 ? 1 : 0)} kWh por mês (etiqueta)`;
  const d = a.dias < 7 ? ` · ${a.dias} ${a.dias === 1 ? 'dia' : 'dias'}/sem` : '';
  if (banhosDe(a)) return `${q}${a.banhos} ${a.banhos === 1 ? 'banho' : 'banhos'} de ${a.minBanho} min${d} · ${numero(a.w)} W`;
  return `${q}${numero(a.w)} W · ${minutos(a.min)}${a.dias < 7 ? '' : '/dia'}${d}`;
}
function linhaAp(l, max, i) {
  const { a } = l, parte = Math.round(l.parte * 100);
  const g = (2 + 6 * (max ? l.kwh / max : 0)).toFixed(1), t = (2.6 - 2 * (max ? l.kwh / max : 0)).toFixed(2);
  return `<li class="fio ${recemChegados.has(a.id) ? 'nova' : ''}" data-css="--p:${(l.parte * 100).toFixed(1)}%;--g:${g}px;--t:${t}s;animation-delay:${Math.min(i, 8) * 70}ms">
    <button type="button" class="ap" data-acao="editar" data-id="${esc(a.id)}" aria-label="${esc(a.nome)}, ${reais(l.custo)} por mês, ${parte}% do consumo. Editar">
      <span class="ap-ic">${icone(a.tipo)}</span><span class="ap-nome">${esc(a.nome)}</span><span class="ap-valor">${reais(l.custo)}</span>
      <span class="ap-det">${esc(detalhe(a))}</span><span class="ap-parte">${parte < 1 && l.kwh > 0 ? 'menos de 1' : parte}%</span>
    </button></li>`;
}
/* a casa em corte: cada cômodo acende conforme pesa na conta */
const PLANTA = { 'Quarto': [34, 92, 91, 68], 'Banheiro': [125, 92, 90, 68], 'Escritório': [215, 92, 91, 68], 'Sala': [34, 160, 91, 68], 'Cozinha': [125, 160, 90, 68], 'Área de serviço': [215, 160, 91, 68] };
function mapaCasa(grupos, total) {
  const max = Math.max(...grupos.map(g => g.custo), 0.01), por = Object.fromEntries(grupos.map(g => [g.nome, g]));
  const mistura = (a, b, k) => `rgb(${a.map((x, i) => Math.round(x + (b[i] - x) * k)).join(',')})`;
  const cor = t => t < .55 ? mistura([44, 38, 92], [168, 98, 52], t / .55) : mistura([168, 98, 52], [255, 212, 144], (t - .55) / .45);
  const peca = (nome, forma, cx, cy, curto) => {
    const g = por[nome], t = g ? .12 + .88 * Math.sqrt(g.custo / max) : 0, claro = t > .74;
    const rot = `${nome}: ${g ? reais(g.custo) + ' por mês, ' + Math.round(g.custo / total * 100) + '% da energia' : 'nenhum aparelho'}`;
    return `<g class="comodo ${g ? 'tem' : ''} ${claro ? 'claro' : ''}" ${g ? `role="button" tabindex="0" data-acao="ir-comodo" data-v="${esc(nome)}"` : ''} aria-label="${esc(rot)}">
      ${forma.replace('/>', ` fill="${g ? cor(t) : '#17152F'}"/>`)}
      <text x="${cx}" y="${cy - (g ? 5 : -3)}" class="c-nome">${esc(curto || nome)}</text>${g ? `<text x="${cx}" y="${cy + 13}" class="c-valor">${reais(g.custo, 0)}</text>` : ''}</g>`;
  };
  const quartos = Object.entries(PLANTA).map(([n, [x, y, w, h]]) => peca(n, `<rect x="${x + 2}" y="${y + 2}" width="${w - 4}" height="${h - 4}" rx="5"/>`, x + w / 2, y + h / 2 + 2, n === 'Área de serviço' ? 'Serviço' : '')).join('');
  return `<svg class="mapa" viewBox="0 0 340 280" role="group" aria-label="A casa por cômodo">
    <circle cx="292" cy="34" r="13" class="lua"/><circle cx="286" cy="30" r="11" class="lua-sombra"/>
    <circle cx="40" cy="30" r="1.400" class="estrela"/><circle cx="84" cy="52" r="1" class="estrela"/><circle cx="248" cy="62" r="1.200" class="estrela"/><circle cx="18" cy="70" r="1" class="estrela"/>
    <rect x="236" y="40" width="20" height="34" rx="2" class="parede"/>
    <path d="M12 96 L170 16 L328 96 Z" class="telhado"/>
    <rect x="30" y="88" width="280" height="144" rx="6" class="parede"/>
    ${peca('Casa toda', '<path d="M100 84 L170 48 L240 84 Z"/>', 170, 74)}
    ${quartos}
    ${peca('Quintal', '<rect x="4" y="238" width="332" height="40" rx="8"/>', 170, 258)}
  </svg>`;
}
function listaCasa(r) {
  const max = r.linhas[0]?.kwh || 0;
  if (S.pref.ordem !== 'comodo') return `<ul class="fios">${r.linhas.map((l, i) => linhaAp(l, max, i)).join('')}</ul>`;
  const grupos = new Map();
  for (const l of r.linhas) { if (!grupos.has(l.a.comodo)) grupos.set(l.a.comodo, []); grupos.get(l.a.comodo).push(l); }
  const ord = [...grupos].map(([nome, ls]) => ({ nome, ls, custo: ls.reduce((s, l) => s + l.custo, 0) })).sort((a, b) => b.custo - a.custo);
  let i = 0;
  return `<div class="mapa-caixa">${mapaCasa(ord, r.linhas.reduce((t, l) => t + l.custo, 0) || 1)}</div><ul class="fios">${ord.map(g => `<li class="grupo" data-comodo="${esc(g.nome)}"><span>${esc(g.nome)}</span><span>${reais(g.custo)}</span></li>${g.ls.map(l => linhaAp(l, max, i++)).join('')}`).join('')}</ul>`;
}
const seloTarifa = p => S.tarifa.propria ? `${reais(p)} o kWh, pela sua conta` : `${reais(p)} o kWh · usar o preço da minha conta`;
function telaCasa() {
  if (!S.aparelhos.length) {
    return `<section class="palco apagada">${medidorHTML()}
      <div class="escuro-msg"><h1>Sua casa ainda está no escuro</h1>
      <p>Diga o que você tem em casa e veja para onde vai a conta de luz.</p>
      <button type="button" class="btn cheio largo" data-acao="montar">${IC.raio}Acender a casa</button></div></section>`;
  }
  const r = C.resumo(S.aparelhos, S.tarifa), [, mult] = PERIODOS[S.pref.periodo];
  const seg = Object.entries(PERIODOS).map(([k, [rot]]) => `<button type="button" data-acao="periodo" data-v="${k}" aria-pressed="${S.pref.periodo === k}">${rot.replace('por ', '')}</button>`).join('');
  const notas = [];
  if (r.conta.noMinimo) notas.push(`<p class="nota">O consumo fica abaixo do mínimo da ligação: a distribuidora cobra <b>${r.conta.minimo} kWh</b> mesmo assim.</p>`);
  return `<div class="casa-2"><i class="cabo cabo-d" aria-hidden="true"></i><section class="palco" aria-label="Total da casa"><i class="cabo cabo-h" aria-hidden="true"></i><i class="cabo cabo-v" aria-hidden="true"></i>${medidorHTML()}
      <div class="leitura-casa">
        <div class="rot">Sua casa gasta</div>
        <div class="valor-g" id="total" aria-live="polite">${valorHTML(r.conta.total * mult)}</div>
        <div class="sob-valor"><div class="seg pq" role="group" aria-label="Período">${seg}</div><span id="sob-kwh">${numero(r.kwh * mult, r.kwh * mult < 100 ? 1 : 0)} kWh</span>
</div>
        <button type="button" class="selo ${S.tarifa.propria ? '' : 'chama'}" data-acao="tarifa">${seloTarifa(r.preco)}</button>
        ${notas.join('')}
        <div id="feita">${feitaHTML(r.conta)}</div>
        <div id="meta">${metaHTML(r.conta.total)}</div>
      </div></section>
    <section aria-label="Aparelhos">
      <div class="secao" id="cab-lista"><span>Para onde vai</span>
        <div class="seg pq" role="group" aria-label="Ordem"><button type="button" data-acao="ordem" data-v="gasto" aria-pressed="${S.pref.ordem !== 'comodo'}">Gasto</button><button type="button" data-acao="ordem" data-v="comodo" aria-pressed="${S.pref.ordem === 'comodo'}">Cômodo</button></div></div>
      <div id="lista">${listaCasa(r)}</div>
      <button type="button" class="btn largo" data-acao="novo">${IC.soma}Adicionar aparelho</button>
    </section></div>`;
}
/* o cabo sai do borne esquerdo do relógio, vai até a margem e desce até a lista */
function passarCabo() {
  const p = $('.palco'), b = $('.med-bornes'), h = $('.cabo-h');
  if (!p || !b || !h) return;
  const rp = p.getBoundingClientRect(), rb = b.getBoundingClientRect();
  p.style.setProperty('--cy', (rb.top + rb.height / 2 - rp.top) + 'px');
  p.style.setProperty('--cx', (rb.left - rp.left + 4) + 'px');
  const f = $('.fios'); if (!f) return;
  const rf = f.getBoundingClientRect();
  f.style.setProperty('--sobe', Math.max(0, rf.top - rp.bottom) + 'px');
  /* em tela larga o relógio fica ao lado da lista: o cabo sai do borne direito e encontra o tronco */
  const d = $('.cabo-d'), c2 = $('.casa-2');
  if (d && c2) { const rc = c2.getBoundingClientRect(); d.style.left = (rb.right - 4 - rc.left) + 'px'; d.style.width = Math.max(0, rf.left + 9 - rb.right + 4) + 'px'; d.style.top = (rb.top + rb.height / 2 - 2.5 - rc.top) + 'px'; f.style.setProperty('--desce', Math.max(0, rb.top + rb.height / 2 - rf.top) + 'px'); }
}
addEventListener('resize', passarCabo);
function brilho() {
  const w = C.resumo(S.aparelhos, S.tarifa).watts;
  document.documentElement.style.setProperty('--brilho', Math.min(1, w / 500).toFixed(2));
  return w;
}
function aposDesenhar() {
  const w = brilho(), r = rota();
  if (r === 'casa') {
    const m = $('.medidor'), tot = C.resumo(S.aparelhos, S.tarifa);
    /* os tambores saem do zero na primeira vez, para a pessoa ver o relógio rodar */
    requestAnimationFrame(() => medidorPor(m, tot.kwh, w));
    passarCabo();
    const t = $('#total'), alvo = tot.conta.total * PERIODOS[S.pref.periodo][1];
    if (t) { if (recemChegados.size) { t.dataset.v = 0; correr(t, alvo, valorHTML); } else t.dataset.v = alvo; }
    if (recemChegados.size) setTimeout(() => recemChegados.clear(), 1500);
  }
  if (r === 'simular') { girarSim(); if ($('#taxi')) vivoComeca(); }
  if (r === 'leituras') aplicarCss();
}
/* muda os dados da casa sem redesenhar o relógio: os tambores rolam e o número corre */
function atualizarCasa() {
  salvar();
  if (rota() !== 'casa' || !$('#lista') || !S.aparelhos.length) return desenhar({ entrada: false });
  const r = C.resumo(S.aparelhos, S.tarifa), mult = PERIODOS[S.pref.periodo][1];
  const antes = new Map($$('#lista .ap').map(b => [b.dataset.id, b.getBoundingClientRect().top]));
  $('#lista').innerHTML = listaCasa(r); aplicarCss($('#lista')); passarCabo();
  if (!semMovimento()) for (const b of $$('#lista .ap')) {
    const y0 = antes.get(b.dataset.id); if (y0 == null) continue;
    const dy = y0 - b.getBoundingClientRect().top;
    if (Math.abs(dy) > 2) b.parentElement.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.3,.7,.2,1)' });
  }
  correr($('#total'), r.conta.total * mult, valorHTML);
  $('#sob-kwh').textContent = `${numero(r.kwh * mult, r.kwh * mult < 100 ? 1 : 0)} kWh`;
  medidorPor($('.medidor'), r.kwh, brilho());
  const selo = $('[data-acao="tarifa"]');
  selo.textContent = seloTarifa(r.preco);
  selo.classList.toggle('chama', !S.tarifa.propria);
  $('#meta').innerHTML = metaHTML(r.conta.total); aplicarCss($('#meta'));
  $('#feita').innerHTML = feitaHTML(r.conta); aplicarCss($('#feita'));
  setTimeout(() => recemChegados.clear(), 1500);
}

/* ---------- de que é feita a conta do mês: energia, bandeira e iluminação pública (só aparece quando há mais que energia) ---------- */
function feitaHTML(conta) {
  const extra = (C.BANDEIRAS[S.tarifa.bandeira] || C.BANDEIRAS.verde).extra, band = conta.cobrado * extra, cip = conta.kwh > 0 ? conta.cip : 0, en = conta.energia - band;
  if (!(conta.total > 0) || (band < 0.005 && cip < 0.005)) return '';
  const partes = [['e', 'Energia', en], ['b', 'Bandeira', band], ['c', 'Iluminação', cip]].filter(x => x[2] >= 0.005);
  return `<div class="feita"><span class="feita-t">Na conta do mês</span>
    <div class="feita-b" aria-hidden="true">${partes.map(([k, , v]) => `<i class="${k}" data-css="flex-grow:${(v / conta.total * 100).toFixed(2)}"></i>`).join('')}</div>
    <ul>${partes.map(([k, n, v]) => `<li class="${k}"><span>${n}</span><b>${reais(v)}</b></li>`).join('')}</ul></div>`;
}

/* ---------- meta da conta: um teto por mês, sempre comparado com a conta do mês ---------- */
function metaHTML(total) {
  const m = S.meta;
  if (!(m > 0)) return `<button type="button" class="meta-nova" data-acao="meta">Definir uma meta para a conta</button>`;
  const sobra = m - total, p = Math.min(100, total / m * 100);
  return `<button type="button" class="meta ${sobra < -0.005 ? 'passou' : 'cabe'}" data-acao="meta" aria-label="Meta de ${reais(m)} por mês: ${sobra < -0.005 ? `a conta passa ${reais(-sobra)}` : `sobram ${reais(sobra)}`}. Mudar a meta">
      <span class="meta-l"><b>Meta de ${reais(m)}</b><span>${sobra < -0.005 ? `passa ${reais(-sobra)}` : `sobram ${reais(sobra)}`}</span></span>
      <span class="trilho"><i data-css="--p:${p.toFixed(1)}%"></i></span></button>
    ${sobra < -0.005 ? `<a class="meta-dica" href="#simular">Ver ideias para caber na meta</a>` : ''}`;
}
function metaFrase(total, oQue) {
  const m = S.meta; if (!(m > 0)) return '';
  const sobra = m - total;
  return `<p class="meta-frase ${sobra < -0.005 ? 'passou' : 'cabe'}">${sobra < -0.005 ? `${oQue} passa ${reais(-sobra)} da meta de ${reais(m)}.` : `${oQue} cabe na meta de ${reais(m)}${sobra >= 0.005 ? `, com ${reais(sobra)} de folga` : ''}.`}</p>`;
}
function abrirMeta() {
  const atual = C.resumo(S.aparelhos, S.tarifa).conta.total;
  const arred = v => Math.max(5, Math.round(v / 5) * 5);
  const sug = [...new Set([.9, .8, .7].map(f => arred(atual * f)))].filter(v => v < atual);
  janela({
    titulo: 'Meta da conta',
    sub: 'Quanto você quer pagar por mês, no máximo.',
    corpo: `<label class="campo"><span>Meta por mês</span><span class="com-unidade com-prefixo"><i>R$</i><input class="entrada" id="m-valor" inputmode="decimal" value="${S.meta > 0 ? numero(S.meta, 2) : ''}" placeholder="0,00" autocomplete="off"></span>
        <small>Hoje a casa gasta ${reais(atual)} por mês.</small></label>
      ${sug.length ? `<div class="bloco"><span class="rotulo" id="r-sug">Atalhos</span><div class="sugestoes" role="group" aria-labelledby="r-sug">${sug.map(v => `<button type="button" class="selo" data-sug="${v}">${reais(v)}<small>${reais(atual - v)} a menos</small></button>`).join('')}</div></div>` : ''}
      <p class="ajuda">A meta aparece na Casa, no Simular e na projeção das Leituras.</p>`,
    pe: `${S.meta > 0 ? `<button type="button" class="btn" data-tirar>Tirar a meta</button>` : ''}<button type="button" class="btn cheio" data-ok>Salvar</button>`,
    aoMontar: (d, fechar) => {
      const fim = () => { salvar(); fechar(); desenhar({ entrada: false }); };
      d.addEventListener('click', e => { const b = e.target.closest('[data-sug]'); if (b) { $('#m-valor', d).value = numero(+b.dataset.sug, 2); $('#m-valor', d).removeAttribute('aria-invalid'); } });
      $('[data-ok]', d).onclick = () => {
        const v = C.lerNumero($('#m-valor', d).value);
        if (!(v > 0) || v > 99999) { $('#m-valor', d).setAttribute('aria-invalid', 'true'); $('#m-valor', d).focus(); return avisar('Escreva a meta em reais, como 180,00.'); }
        S.meta = Math.round(v * 100) / 100; fim();
      };
      const t = $('[data-tirar]', d); if (t) t.onclick = () => { S.meta = 0; fim(); };
    },
  });
}

/* ---------- catálogo e primeiro uso ---------- */
function montarCasa() {
  const marc = new Set(COMECO);
  const itens = CATALOGO.filter(c => c.id !== 'outro');
  const rot = () => marc.size ? `Acender a casa · ${marc.size} ${marc.size === 1 ? 'aparelho' : 'aparelhos'}` : 'Marque o que você tem';
  janela({
    titulo: 'O que tem na sua casa?', sub: 'Marque o que você tem. O uso de cada um você acerta depois.',
    corpo: `<div class="grade">${itens.map(c => `<button type="button" class="pega" data-id="${c.id}" aria-pressed="${marc.has(c.id)}">${icone(c.tipo)}<span>${esc(c.nome)}</span></button>`).join('')}</div>`,
    pe: `<button type="button" class="btn cheio" data-ok>${rot()}</button>`,
    aoMontar: (d, fechar) => {
      d.addEventListener('click', e => {
        const b = e.target.closest('.pega'); if (!b) return;
        marc.has(b.dataset.id) ? marc.delete(b.dataset.id) : marc.add(b.dataset.id);
        b.setAttribute('aria-pressed', marc.has(b.dataset.id));
        const ok = $('[data-ok]', d); ok.textContent = rot(); ok.disabled = !marc.size;
      });
      $('[data-ok]', d).onclick = () => {
        for (const c of itens) if (marc.has(c.id)) { const a = doCatalogo(c); S.aparelhos.push(a); recemChegados.add(a.id); }
        salvar(); fechar();
        ir('casa');
        setTimeout(() => avisar('Casa acesa. Toque num aparelho para acertar o uso.'), 900);
      };
    },
  });
}
const doCatalogo = c => { const { dica, id, ...resto } = c; return { ...resto, id: novoId(), base: id }; };
const dicaDe = a => (CATALOGO.find(c => c.id === a.base) || {}).dica || '';

function abrirCatalogo() {
  if (!S.aparelhos.length) return montarCasa();
  const item = c => `<button type="button" class="pega" data-id="${c.id}">${icone(c.tipo)}<span>${esc(c.nome)}</span></button>`;
  janela({
    titulo: 'Adicionar aparelho', sub: 'Escolha um para começar; os números você troca na tela seguinte.',
    corpo: `<div class="busca"><label class="so-leitor" for="busca">Procurar aparelho</label><input id="busca" class="entrada" type="search" placeholder="Procurar: chuveiro, TV, ar…" autocomplete="off"></div>
      <div class="grade" id="cat">${CATALOGO.map(item).join('')}</div><p class="ajuda" id="cat-vazio" hidden>Não achei. Use <b>Outro aparelho</b> e dê o nome que quiser.</p>`,
    aoMontar: (d, fechar) => {
      const sem = t => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
      $('#busca', d).oninput = e => {
        const q = sem(e.target.value.trim());
        const peso = c => { const n = sem(c.nome); return n.startsWith(q) ? 0 : n.split(/[\s-]+/).some(p => p.startsWith(q)) ? 1 : n.includes(q) ? 2 : 9; };
        const l = CATALOGO.filter(c => !q || peso(c) < 9 || c.id === 'outro').sort((a, b) => q ? (a.id === 'outro') - (b.id === 'outro') || peso(a) - peso(b) : 0);
        $('#cat', d).innerHTML = l.map(item).join(''); $('#cat-vazio', d).hidden = l.length > 1 || !q;
      };
      d.addEventListener('click', e => {
        const b = e.target.closest('.pega'); if (!b) return;
        const c = CATALOGO.find(x => x.id === b.dataset.id), q = $('#busca', d).value.trim();
        const a = doCatalogo(c); if (c.id === 'outro' && q) a.nome = q[0].toUpperCase() + q.slice(1);
        fechar(); editarAparelho(a, { novo: true });
      });
    },
  });
}

/* ---------- editar aparelho ---------- */
const PARADAS = [1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 40, 50, 60, 75, 90, 120, 150, 180, 240, 300, 360, 420, 480, 600, 720, 900, 1080, 1260, 1440];
const paradaDe = m => { let k = 0; PARADAS.forEach((p, i) => { if (Math.abs(p - m) < Math.abs(PARADAS[k] - m)) k = i; }); return k; };

/* modo: 'novo' | 'editar' | 'sim' (testar uma mudança sem mexer na casa) */
function editarAparelho(orig, { novo = false, sim = false } = {}) {
  const a = { ...orig };
  const titulo = sim ? 'Testar uma mudança' : novo ? 'Novo aparelho' : 'Aparelho';
  const mensal = () => a.modo === 'mensal';
  const ident = sim ? '' : `
    <label class="campo"><span>Nome</span><input class="entrada" id="f-nome" value="${esc(a.nome)}" maxlength="40" placeholder="Como você chama este aparelho" autocomplete="off"></label>
    <div class="bloco"><span class="rotulo" id="r-comodo">Onde fica</span><div class="fichas" role="group" aria-labelledby="r-comodo">${COMODOS.map(c => `<button type="button" class="ficha" data-comodo="${esc(c)}" aria-pressed="${a.comodo === c}">${esc(c)}</button>`).join('')}</div></div>`;
  const nomePrimeiro = novo && a.base === 'outro';
  const topoEd = sim ? `<p class="ajuda bloco">Mexa à vontade em <b>${esc(a.nome)}</b>: a casa só muda se você aplicar depois.</p>` : nomePrimeiro ? ident : '';
  const fimEd = !sim && !nomePrimeiro ? ident : '';
  const corpo = `
    <div class="visor" aria-live="polite">
      <div class="visor-l"><b id="v-custo"></b><span id="v-kwh"></span></div>
      <div class="med-fenda" aria-hidden="true"><div class="med-disco"><i class="med-marca"></i></div></div>
      <div class="leg"><span id="v-w"></span><span id="v-volta"></span></div>
      <p class="visor-hora" id="v-hora"></p>
    </div>
    ${topoEd}
    <div id="b-tempo">
      <div class="bloco dois" id="b-banhos" ${a.tipo === 'chuveiro' ? '' : 'hidden'}>
        <div><span class="rotulo" id="r-banhos">Banhos por dia</span><div class="passo" role="group" aria-labelledby="r-banhos"><button type="button" data-banhos="-1" aria-label="Um banho a menos">−</button><output id="o-banhos"></output><button type="button" data-banhos="1" aria-label="Um banho a mais">+</button></div></div>
        <div><span class="rotulo" id="r-minb">Minutos por banho</span><div class="passo" role="group" aria-labelledby="r-minb"><button type="button" data-minb="-1" aria-label="Um minuto a menos">−</button><output id="o-minb"></output><button type="button" data-minb="1" aria-label="Um minuto a mais">+</button></div></div>
        <p class="ajuda larga" id="o-banho-total"></p></div>
      <div class="bloco" id="b-regua" ${a.tipo === 'chuveiro' ? 'hidden' : ''}><div class="regua"><label class="rotulo" for="f-min">Tempo ligado por dia</label><output id="o-min" for="f-min"></output></div>
        <input type="range" id="f-min" min="0" max="${PARADAS.length - 1}" step="1" value="${paradaDe(a.min || 60)}"><p class="ajuda" id="dica">${esc(dicaDe(a))}</p></div>
      <div class="bloco"><span class="rotulo" id="r-dias">Dias por semana</span><div class="dias" role="group" aria-labelledby="r-dias">${[1, 2, 3, 4, 5, 6, 7].map(n => `<button type="button" data-dias="${n}" aria-pressed="${(a.dias || 7) === n}">${n}</button>`).join('')}</div></div>
      <label class="campo"><span>Potência</span><span class="com-unidade"><input class="entrada" id="f-w" inputmode="numeric" value="${numero(a.w || 0)}" autocomplete="off"><b>W</b></span><small>Está na etiqueta ou no manual do aparelho, em watts.</small></label>
      <div class="bloco" id="b-fator" ${(a.fator ?? 1) < 1 || a.tipo === 'ar' ? '' : 'hidden'}><div class="regua"><label class="rotulo" for="f-fator">Do tempo ligado, o motor trabalha</label><output id="o-fator" for="f-fator"></output></div>
        <input type="range" id="f-fator" min="30" max="100" step="5" value="${Math.round((a.fator ?? 1) * 100)}"><p class="ajuda">Ar-condicionado liga e desliga o compressor sozinho. Modelo inverter costuma ficar perto de 60%.</p></div>
    </div>
    <div id="b-mensal">
      <label class="campo"><span>Consumo por mês</span><span class="com-unidade"><input class="entrada" id="f-kwh" inputmode="decimal" value="${numero(a.kwhMes || 0, (a.kwhMes || 0) % 1 ? 1 : 0)}" autocomplete="off"><b>kWh</b></span><small>É o número grande da etiqueta do Inmetro, em kWh por mês.</small></label>
    </div>
    <div class="bloco"><span class="rotulo" id="r-qtd">Quantos iguais a este</span><div class="passo" role="group" aria-labelledby="r-qtd"><button type="button" data-qtd="-1" aria-label="Um a menos">−</button><output id="o-qtd">${a.qtd || 1}</output><button type="button" data-qtd="1" aria-label="Um a mais">+</button></div></div>
    <div class="bloco"><span class="rotulo" id="r-modo">Como fazer a conta</span>
      <div class="seg" role="group" aria-labelledby="r-modo"><button type="button" data-modo="tempo" aria-pressed="${!mensal()}">Potência e tempo</button><button type="button" data-modo="mensal" aria-pressed="${mensal()}">Consumo da etiqueta</button></div></div>
    ${fimEd}`;
  const pe = sim
    ? `<button type="button" class="btn" data-fechar>Cancelar</button><button type="button" class="btn cheio" data-ok>Guardar no teste</button>`
    : novo ? `<button type="button" class="btn cheio" data-ok>Adicionar à casa</button>`
      : `<button type="button" class="btn perigo estreito" data-excluir aria-label="Excluir aparelho">${IC.lixo}</button><button type="button" class="btn cheio" data-ok>Salvar</button>`;
  janela({
    titulo: sim || nomePrimeiro ? titulo : a.nome, sub: sim ? '' : novo ? 'Acerte os números e veja quanto ele pesa.' : a.comodo, corpo, pe,
    aoMontar: (d, fechar) => {
      const preco = C.precoKwh(S.tarifa), fenda = $('.visor', d);
      const atual = () => {
        $('#b-tempo', d).hidden = mensal(); $('#b-mensal', d).hidden = !mensal();
        $$('[data-modo]', d).forEach(b => b.setAttribute('aria-pressed', b.dataset.modo === a.modo));
        const k = C.kwhMes(a), w = C.wattsLigado(a);
        $('#v-custo', d).innerHTML = `${reais(k * preco)}<small>por mês</small>`;
        $('#v-kwh', d).textContent = `${numero(k, k < 100 ? 1 : 0)} kWh`;
        $('#v-w', d).textContent = mensal() ? `em média ${numero(w)} W` : `ligado: ${numero(w)} W`;
        const volta = C.segundosPorVolta(w);
        $('#v-volta', d).textContent = w > 0 ? `uma volta do disco a cada ${volta < 10 ? numero(volta, 1) : numero(volta)} s` : 'disco parado';
        const hora = w / 1000 * preco;
        $('#v-hora', d).textContent = mensal() || !(hora > 0) ? '' : a.tipo === 'chuveiro' && a.minBanho > 0 ? `Cada banho de ${a.minBanho} min custa ${reais(hora / 60 * a.minBanho)}; cada minuto a mais, ${reais(hora / 60)}.` : hora >= 1.2 ? `Cada minuto ligado custa ${reais(hora / 60)}; uma hora, ${reais(hora)}.` : `Cada hora ligado custa ${reais(hora)}.`;
        $('#o-min', d).textContent = minutos(a.min);
        const r = $('#f-min', d); r.style.setProperty('--pos', (r.value / r.max * 100) + '%');
        r.setAttribute('aria-valuetext', minutos(a.min));
        const f = $('#f-fator', d); f.style.setProperty('--pos', ((f.value - 30) / 70 * 100) + '%'); $('#o-fator', d).textContent = f.value + '%';
        $('#o-qtd', d).textContent = a.qtd;
        if (a.tipo === 'chuveiro') { $('#o-banhos', d).textContent = a.banhos; $('#o-minb', d).textContent = a.minBanho; $('#o-banho-total', d).textContent = `São ${minutos(a.min)} de chuveiro ligado por dia, somando a casa toda.`; }
        girar(fenda, w);
      };
      a.qtd = a.qtd || 1; a.dias = a.dias || 7; a.min = a.min ?? 60; a.fator = a.fator ?? 1; a.modo = a.modo || 'tempo';
      if (a.tipo === 'chuveiro') {
        if (!(a.banhos > 0)) a.banhos = Math.min(20, Math.max(1, Math.round(a.min / 8)));
        if (!(a.minBanho > 0) || a.banhos * a.minBanho !== a.min) a.minBanho = Math.min(60, Math.max(1, Math.round(a.min / a.banhos)));
      }
      d.addEventListener('input', e => {
        const t = e.target;
        if (t.id === 'f-nome') { a.nome = t.value; if (!nomePrimeiro) $('#j-t', d).textContent = t.value.trim() || 'Aparelho'; }
        if (t.id === 'f-w') { const n = C.lerNumero(t.value); a.w = Number.isFinite(n) ? Math.min(20000, Math.max(0, n)) : 0; }
        if (t.id === 'f-kwh') { const n = C.lerNumero(t.value); a.kwhMes = Number.isFinite(n) ? Math.min(5000, Math.max(0, n)) : 0; }
        if (t.id === 'f-min') a.min = PARADAS[t.value];
        if (t.id === 'f-fator') a.fator = t.value / 100;
        atual();
      });
      d.addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return;
        if (b.dataset.comodo) { a.comodo = b.dataset.comodo; if (!novo) $('.j-cab p', d).textContent = a.comodo; $$('[data-comodo]', d).forEach(x => x.setAttribute('aria-pressed', x === b)); }
        if (b.dataset.modo) {
          a.modo = b.dataset.modo;
          if (mensal() && !a.kwhMes) { a.kwhMes = Math.round(C.kwhMes({ ...a, modo: 'tempo', qtd: 1 }) * 10) / 10; $('#f-kwh', d).value = numero(a.kwhMes, a.kwhMes % 1 ? 1 : 0); }
          if (!mensal() && !a.w) { a.w = 100; $('#f-w', d).value = '100'; }
        }
        if (b.dataset.dias) { a.dias = +b.dataset.dias; $$('[data-dias]', d).forEach(x => x.setAttribute('aria-pressed', x === b)); }
        if (b.dataset.qtd) a.qtd = Math.min(99, Math.max(1, a.qtd + +b.dataset.qtd));
        if (b.dataset.banhos) { a.banhos = Math.min(20, Math.max(1, a.banhos + +b.dataset.banhos)); a.min = a.banhos * a.minBanho; }
        if (b.dataset.minb) { a.minBanho = Math.min(60, Math.max(1, a.minBanho + +b.dataset.minb)); a.min = a.banhos * a.minBanho; }
        if (b.hasAttribute('data-excluir')) {
          const i = S.aparelhos.findIndex(x => x.id === orig.id), guardado = S.aparelhos[i];
          S.aparelhos.splice(i, 1); fechar(); atualizarCasa();
          avisar(`${guardado.nome} saiu da casa.`, { rotulo: 'Desfazer', run: () => { S.aparelhos.splice(i, 0, guardado); atualizarCasa(); } });
          return;
        }
        if (b.hasAttribute('data-ok')) {
          a.nome = (a.nome || '').trim();
          if (!a.nome) { const n = $('#f-nome', d); n.setAttribute('aria-invalid', 'true'); n.focus(); return avisar('Dê um nome ao aparelho.'); }
          if (sim) { guardarTeste(orig, a); fechar(); return; }
          if (novo) { S.aparelhos.push(a); recemChegados.add(a.id); } else Object.assign(S.aparelhos.find(x => x.id === orig.id), a);
          fechar();
          if (rota() !== 'casa') { salvar(); ir('casa'); } else atualizarCasa();
          return;
        }
        atual();
      });
      atual();
    },
  });
}

/* ---------- minha conta de luz (tarifa) ---------- */
function abrirTarifa() {
  const t = { ...S.tarifa };
  const band = Object.entries(C.BANDEIRAS).map(([k, b]) => `<button type="button" data-band="${k}" aria-pressed="${t.bandeira === k}">${b.nome}</button>`).join('');
  const lig = Object.entries(C.LIGACOES).map(([k, l]) => `<button type="button" data-lig="${k}" aria-pressed="${t.ligacao === k}">${l.nome}</button>`).join('');
  janela({
    titulo: 'Minha conta de luz', sub: 'Com os números da sua conta, o app acerta os centavos.',
    corpo: `
      <div class="cartao destaque bloco"><h2>Descobrir o preço pela conta</h2><p class="bloco">Pegue uma conta de luz paga e copie três números dela.</p>
        <div class="dois"><label class="campo"><span>Total a pagar</span><span class="com-unidade com-prefixo"><i>R$</i><input class="entrada" id="c-total" inputmode="decimal" placeholder="0,00" autocomplete="off"></span></label>
        <label class="campo"><span>Consumo</span><span class="com-unidade"><input class="entrada" id="c-kwh" inputmode="numeric" placeholder="0" autocomplete="off"><b>kWh</b></span></label></div>
        <label class="campo"><span>Iluminação pública</span><span class="com-unidade com-prefixo"><i>R$</i><input class="entrada" id="t-cip" inputmode="decimal" value="${t.cip ? numero(t.cip, 2) : ''}" placeholder="0,00" autocomplete="off"><b>/mês</b></span><small>Aparece na conta como contribuição de iluminação pública (CIP ou Cosip). Ela não muda com o consumo.</small></label>
        <div class="resultado" id="c-res" hidden><span>Você paga <b id="c-preco"></b> por kWh</span><button type="button" class="btn cheio p" id="c-usar">Usar este preço</button></div></div>
      <label class="campo"><span>Preço do kWh, com impostos</span><span class="com-unidade com-prefixo"><i>R$</i><input class="entrada" id="t-preco" inputmode="decimal" value="${numero(t.preco, 3).replace(/0$/, '')}" autocomplete="off"><b>/kWh</b></span>
        <small id="t-origem">${t.propria ? 'É o preço que você informou.' : 'Este é um preço médio para começar. O da sua conta deixa tudo mais certo.'}</small></label>
      <div class="bloco"><span class="rotulo" id="r-band">Bandeira do mês</span><div class="seg" role="group" aria-labelledby="r-band">${band}</div><p class="ajuda" id="t-band"></p></div>
      <div class="bloco"><span class="rotulo" id="r-lig">Ligação da casa</span><div class="seg" role="group" aria-labelledby="r-lig">${lig}</div><p class="ajuda" id="t-lig"></p></div>
      <label class="campo"><span>A conta fecha a cada</span><span class="com-unidade"><input class="entrada" id="t-ciclo" inputmode="numeric" value="${t.ciclo}" autocomplete="off"><b>dias</b></span><small>Costuma ser de 27 a 33 dias. Serve para a projeção das leituras.</small></label>`,
    pe: `<button type="button" class="btn cheio" data-ok>Salvar</button>`,
    aoMontar: (d, fechar) => {
      const calc = () => {
        const cip = C.lerNumero($('#t-cip', d).value) || 0;
        const p = C.precoDaConta(C.lerNumero($('#c-total', d).value), C.lerNumero($('#c-kwh', d).value), cip);
        $('#c-res', d).hidden = !p; if (p) { $('#c-preco', d).textContent = reais(p, 3); $('#c-usar', d).dataset.p = p; }
        const b = C.BANDEIRAS[t.bandeira];
        $('#t-band', d).textContent = b.extra ? `Soma ${reais(b.extra * 100, 2)} a cada 100 kWh, antes dos impostos. Se o preço acima veio de uma conta que já tinha essa bandeira, deixe em Verde.` : 'Sem cobrança extra. A bandeira do mês aparece na conta e no site da ANEEL.';
        $('#t-lig', d).textContent = `Mínimo cobrado: ${C.LIGACOES[t.ligacao].minimo} kWh por mês, mesmo com a casa vazia. O tipo de ligação vem escrito na conta.`;
      };
      d.addEventListener('input', calc);
      d.addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return;
        if (b.dataset.band) { t.bandeira = b.dataset.band; $$('[data-band]', d).forEach(x => x.setAttribute('aria-pressed', x === b)); calc(); }
        if (b.dataset.lig) { t.ligacao = b.dataset.lig; $$('[data-lig]', d).forEach(x => x.setAttribute('aria-pressed', x === b)); calc(); }
        if (b.id === 'c-usar') { $('#t-preco', d).value = numero(+b.dataset.p, 3); t.propria = true; $('#t-origem', d).textContent = 'Preço tirado da sua conta.'; avisar('Preço da sua conta no lugar.'); }
        if (b.hasAttribute('data-ok')) {
          const p = C.lerNumero($('#t-preco', d).value);
          if (!(p > 0 && p < 10)) { $('#t-preco', d).setAttribute('aria-invalid', 'true'); $('#t-preco', d).focus(); return avisar('O preço do kWh fica entre R$ 0,10 e R$ 10,00. Confira o número.'); }
          if (Math.abs(p - S.tarifa.preco) > 0.0005) t.propria = true;
          t.preco = p; t.cip = Math.max(0, C.lerNumero($('#t-cip', d).value) || 0);
          const ci = Math.round(C.lerNumero($('#t-ciclo', d).value)); t.ciclo = ci >= 15 && ci <= 45 ? ci : 30;
          S.tarifa = t; salvar(); fechar(); desenhar({ entrada: false });
        }
      });
      calc();
    },
  });
}

/* ---------- Leituras ---------- */
function telaLeituras() {
  const hoje = C.hojeIso(), ac = C.acompanhar(S.leituras, S.tarifa, hoje);
  const cab = `<h1 class="titulo">Leituras</h1><p class="sub">Anote os números do relógio de vez em quando e saiba a conta antes de ela chegar.</p>`;
  if (!ac) {
    return `<div class="estreita">${cab}<div class="vazio"><h2>Duas leituras bastam</h2>
      <ol class="passos"><li><span>Pegue a última conta e copie a <b>leitura atual</b> e a data em que ela foi feita.</span></li><li><span>Vá até o relógio de luz e anote os números de hoje. O dígito vermelho, depois da vírgula, fica de fora.</span></li></ol>
      <button type="button" class="btn cheio largo" data-acao="leitura" data-conta="1">Anotar a leitura da conta</button>
      <button type="button" class="btn largo" data-acao="leitura">Anotar a leitura de hoje</button></div></div>`;
  }
  const ord = [...S.leituras].sort((a, b) => C.emDia(b.data) - C.emDia(a.data) || b.kwh - a.kwh);
  const linhas = ord.map((l, i) => {
    const ant = ord[i + 1]; let dif = '';
    if (ant) { const dd = C.diasEntre(ant.data, l.data), k = C.diferenca(ant.kwh, l.kwh); dif = `<strong>+${numero(k)}</strong> kWh${dd > 0 ? ` em ${dd} ${dd === 1 ? 'dia' : 'dias'}` : ''}`; }
    return `<li><button type="button" class="li" data-acao="leitura" data-id="${l.id}"><span class="li-ic">${IC.relogio}</span><b>${numero(l.kwh)}${l.conta ? '<span class="etq">da conta</span>' : ''}</b><span class="dir">${dif}${IC.seta}</span><small>${l.data === hoje ? 'Hoje' : C.dataLonga(l.data)}</small></button></li>`;
  }).join('');
  let topo;
  if (!ac.pronto) {
    topo = `<div class="cartao destaque"><h2>Falta uma leitura</h2><p>${ac.inicio.conta ? 'A leitura da conta está guardada.' : 'A primeira leitura está guardada.'} ${ac.inicio.data === hoje ? 'Volte amanhã ou depois e anote de novo: com dois dias diferentes, o app mostra para onde a conta caminha.' : 'Anote a de hoje e veja para onde a conta caminha.'}</p></div>`;
  } else {
    const casa = C.totalKwh(S.aparelhos), max = Math.max(casa, ac.projecao, 1);
    const falta = ac.projecao - casa;
    const compara = S.aparelhos.length ? `<div class="cartao"><h2>Relógio e aparelhos</h2>
        <div class="par"><div class="par-l rel"><span>Relógio</span><span class="b"><i data-css="--p:${(ac.projecao / max * 100).toFixed(1)}%"></i></span><b>${numero(ac.projecao)} kWh</b></div>
        <div class="par-l"><span>Aparelhos</span><span class="b"><i data-css="--p:${(casa / max * 100).toFixed(1)}%"></i></span><b>${numero(casa)} kWh</b></div></div>
        <p class="ajuda">${Math.abs(falta) < Math.max(5, ac.projecao * .08) ? 'As duas contas batem: a lista de aparelhos explica bem o consumo da casa.' : falta > 0 ? `Há ${numero(falta)} kWh por mês que a lista ainda não explica. Pode ser um aparelho que não entrou ou um uso maior do que o estimado.` : `A lista soma ${numero(-falta)} kWh a mais que o relógio. Vale rever o tempo de uso dos aparelhos que mais pesam.`}</p></div>` : '';
    topo = `<div class="cartao destaque"><h2>A conta caminha para</h2>
        <div class="num-g">${valorHTML(ac.conta.total)}</div>${metaFrase(ac.conta.total, 'A projeção')}
        <p>${numero(ac.projecao)} kWh até ${C.dataLonga(ac.fim)}${ac.faltam ? `, daqui a ${ac.faltam} ${ac.faltam === 1 ? 'dia' : 'dias'}` : ''}.</p>
        <div class="trilho" role="img" aria-label="${ac.dias} de ${ac.ciclo} dias do mês da conta"><i data-css="--p:${(ac.andou * 100).toFixed(1)}%"></i></div>
        <div class="trilho-leg"><span>${C.dataCurta(ac.inicio.data)}</span><span>dia ${Math.min(ac.dias, ac.ciclo)} de ${ac.ciclo}</span><span>${C.dataCurta(ac.fim)}</span></div>
        <div class="fatos"><div class="fato"><b>${numero(ac.consumo)} kWh</b><span>até agora</span></div><div class="fato"><b>${reais(ac.ate.energia)}</b><span>de energia até agora</span></div><div class="fato"><b>${numero(ac.media, 1)} kWh</b><span>por dia, em média</span></div>${ac.recente != null ? `<div class="fato"><b>${numero(ac.recente, 1)} kWh</b><span>por dia, desde a penúltima</span></div>` : ''}</div>
        ${ac.dias < 5 ? '<p class="ajuda">Com poucos dias, a projeção ainda balança. Ela firma depois de uma semana.</p>' : ''}</div>${compara}`;
  }
  return `<div class="estreita">${cab}${topo}${fechadasHTML()}${ritmoHTML(ord)}
    <button type="button" class="btn cheio largo espaco" data-acao="leitura" id="anotar">${IC.soma}Anotar leitura</button>
    <div class="secao"><span>Leituras anotadas</span></div><ul class="lista">${linhas}</ul></div>`;
}
/* as contas que já fecharam, pelo preço de hoje, para comparar um mês com o outro */
function fechadasHTML() {
  const f = C.fechadas(S.leituras, S.tarifa).slice(0, 6); if (!f.length) return '';
  const max = Math.max(...f.map(x => x.kwh), 1);
  return `<div class="cartao"><h2>Contas que já fecharam</h2><p>De uma leitura da conta até a seguinte, pelo preço de hoje.</p>
    <ul class="fechadas">${f.map((x, i) => { const ant = f[i + 1], dif = ant ? x.kwh - ant.kwh : 0;
      return `<li><span class="f-quando">até ${C.dataCurta(x.ate)}<small>${x.dias} dias</small></span><span class="b"><i data-css="--p:${(x.kwh / max * 100).toFixed(1)}%"></i></span><span class="f-valor"><b>${reais(x.total)}</b><small>${numero(x.kwh)} kWh${ant && Math.abs(dif) >= 1 ? ` · <em class="${dif > 0 ? 'sobe' : 'desce'}">${dif > 0 ? '+' : '−'}${numero(Math.abs(dif))}</em>` : ''}</small></span></li>`; }).join('')}</ul></div>`;
}
/* o ritmo entre uma leitura e a seguinte, em kWh por dia: uma barra por intervalo */
function ritmoHTML(ordDesc) {
  const l = [...ordDesc].reverse(), trechos = [];
  for (let i = 1; i < l.length; i++) { const d = C.diasEntre(l[i - 1].data, l[i].data); if (d >= 1) trechos.push({ de: l[i - 1].data, ate: l[i].data, dias: d, v: C.diferenca(l[i - 1].kwh, l[i].kwh) / d }); }
  if (trechos.length < 2) return '';
  const ult = trechos.slice(-8), max = Math.max(...ult.map(t => t.v), 0.1);
  return `<div class="cartao"><h2>O ritmo da casa</h2><p>Quantos kWh por dia entre uma leitura e a seguinte.</p>
    <ol class="ritmo" aria-label="kWh por dia em cada intervalo">${ult.map(t => `<li><b>${numero(t.v, 1)}</b><i data-css="--h:${Math.max(4, t.v / max * 100).toFixed(1)}%"></i><span>${C.dataCurta(t.ate)}</span><span class="so-leitor"> kWh por dia de ${C.dataLonga(t.de)} a ${C.dataLonga(t.ate)}</span></li>`).join('')}</ol></div>`;
}
function abrirLeitura(id, daConta = false) {
  const ex = S.leituras.find(l => l.id === id), hoje = C.hojeIso();
  const l = ex ? { ...ex } : { id: novoId(), data: hoje, kwh: '', conta: daConta };
  janela({
    titulo: ex ? 'Leitura' : l.conta ? 'Leitura da conta' : 'Leitura de hoje',
    sub: l.conta && !ex ? 'Na conta, procure "leitura atual" e a data da leitura.' : 'Os números pretos do relógio, da esquerda para a direita.',
    corpo: `<label class="campo"><span>Números do relógio</span><span class="com-unidade"><input class="entrada" id="l-kwh" inputmode="numeric" maxlength="7" value="${ex ? l.kwh : ''}" placeholder="00000" autocomplete="off"><b>kWh</b></span><small id="l-ajuda">O dígito vermelho fica de fora.</small></label>
      <label class="campo"><span>Dia da leitura</span><input class="entrada" id="l-data" type="date" value="${l.data}" max="${hoje}"></label>
      <button type="button" class="chave" role="switch" id="l-conta" aria-checked="${!!l.conta}"><span><b>É a leitura que veio na conta</b><small>O mês da conta começa a contar dela.</small></span><i></i></button>`,
    pe: `${ex ? `<button type="button" class="btn perigo estreito" data-excluir aria-label="Excluir leitura">${IC.lixo}</button>` : ''}<button type="button" class="btn cheio" data-ok>Salvar</button>`,
    aoMontar: (d, fechar) => {
      $('#l-conta', d).onclick = e => { l.conta = !l.conta; e.currentTarget.setAttribute('aria-checked', l.conta); };
      $('[data-ok]', d).onclick = () => {
        const k = C.lerNumero($('#l-kwh', d).value.replace(/[.,]/g, '')), dt = $('#l-data', d).value;
        if (!Number.isFinite(k) || k < 0) { $('#l-kwh', d).setAttribute('aria-invalid', 'true'); $('#l-kwh', d).focus(); return avisar('Escreva os números que aparecem no relógio.'); }
        if (!dt || dt > hoje) { $('#l-data', d).focus(); return avisar('Escolha o dia em que a leitura foi feita, até hoje.'); }
        const outras = S.leituras.filter(x => x.id !== l.id), ant = outras.filter(x => x.data <= dt).sort((a, b) => C.emDia(b.data) - C.emDia(a.data) || b.kwh - a.kwh)[0];
        if (ant && k < ant.kwh && !d.dataset.avisado) { d.dataset.avisado = 1; $('#l-ajuda', d).innerHTML = `<span class="erro">É menor que a leitura de ${C.dataCurta(ant.data)} (${numero(ant.kwh)}). Se o relógio virou de 99.999 para 0, toque em Salvar de novo.</span>`; return; }
        l.kwh = Math.round(k); l.data = dt;
        if (l.conta) for (const o of outras) if (o.conta && o.data === dt) o.conta = false;
        S.leituras = [...outras, l]; salvar(); fechar(); desenhar({ entrada: false });
      };
      const ex2 = $('[data-excluir]', d);
      if (ex2) ex2.onclick = () => { const g = S.leituras; S.leituras = g.filter(x => x.id !== l.id); salvar(); fechar(); desenhar({ entrada: false }); avisar('Leitura excluída.', { rotulo: 'Desfazer', run: () => { S.leituras = g; salvar(); desenhar({ entrada: false }); } }); };
    },
  });
}

/* ---------- Simular ---------- */
function cenario() {
  const ids = C.ideias(S.aparelhos, S.tarifa), rem = {};
  const vivos = new Set(S.aparelhos.map(a => a.id));
  S.sim.proprias = S.sim.proprias.filter(p => vivos.has(p.aparelho));
  for (const i of ids) if (S.sim.on[i.id]) rem[i.aparelho] = { ...rem[i.aparelho], ...i.remendo };
  for (const p of S.sim.proprias) if (S.sim.on[p.id]) rem[p.aparelho] = { ...rem[p.aparelho], ...p.remendo };
  const depois = C.comRemendos(S.aparelhos, rem);
  const k0 = C.totalKwh(S.aparelhos), k1 = C.totalKwh(depois);
  return { ids, rem, k0, k1, c0: C.contaDoMes(k0, S.tarifa), c1: C.contaDoMes(k1, S.tarifa), ativas: Object.keys(rem).length };
}
function telaSimular() {
  const vivoOn = S.pref.simAba === 'vivo';
  const abas = `<div class="seg bloco" role="group" aria-label="Modo de simular"><button type="button" data-acao="sim-aba" data-v="mudar" aria-pressed="${!vivoOn}">Mudanças</button><button type="button" data-acao="sim-aba" data-v="vivo" aria-pressed="${vivoOn}">Ao vivo</button></div>`;
  const cab = `<h1 class="titulo">Simular</h1><p class="sub">${vivoOn ? 'Ligue os aparelhos e veja o relógio correr, como se fosse agora.' : 'Ligue uma mudança e veja a conta responder. A casa só muda quando você aplicar.'}</p>${S.aparelhos.length ? abas : ''}`;
  if (vivoOn && S.aparelhos.length) return `<div class="estreita">${cab}${vivoHTML()}</div>`;
  if (!S.aparelhos.length) return `<div class="estreita">${cab}<div class="vazio"><h2>Primeiro, a casa</h2><p>Com os aparelhos na lista, o app mostra o que cada mudança faria na conta.</p><button type="button" class="btn cheio largo" data-acao="montar">${IC.raio}Acender a casa</button></div></div>`;
  const s = cenario(), preco = C.precoKwh(S.tarifa);
  const eco = s.c0.total - s.c1.total;
  const chave = (id, on) => `<i class="x" aria-hidden="true"></i>`;
  const li = (id, titulo, texto, valor, propria) => `<li><button type="button" class="ideia chave" role="switch" aria-checked="${!!S.sim.on[id]}" data-acao="ideia" data-id="${esc(id)}"><b>${esc(titulo)}</b><small>${esc(texto)}</small><em>${valor >= 0 ? 'menos' : 'mais'} ${reais(Math.abs(valor))} por mês</em>${chave()}</button></li>`;
  const ideias = s.ids.map(i => li(i.id, i.titulo, i.texto, i.valor)).join('');
  const proprias = S.sim.proprias.map(p => {
    const a = S.aparelhos.find(x => x.id === p.aparelho), v = (C.kwhMes(a) - C.kwhMes({ ...a, ...p.remendo })) * preco;
    return li(p.id, `${a.nome}: do seu jeito`, p.texto, v, true);
  }).join('');
  return `<div class="estreita">${cab}
    <div class="cartao destaque" id="placar">${placarHTML(s)}</div>
    ${ideias ? `<div class="secao"><span>Ideias para a sua casa</span></div><ul class="lista">${ideias}</ul>` : `<p class="nota">Nenhuma ideia pronta para esta casa por enquanto. Você pode testar a mudança que quiser logo abaixo.</p>`}
    ${proprias ? `<div class="secao"><span>Seus testes</span></div><ul class="lista">${proprias}</ul>` : ''}
    <div class="secao"><span>Testar outra mudança</span></div>
    <button type="button" class="btn largo" data-acao="testar">${IC.simular}Escolher um aparelho</button>
    <div class="barra-fixa" id="barra-sim" ${s.ativas ? '' : 'hidden'}><button type="button" class="btn" data-acao="limpar-sim">Limpar</button><button type="button" class="btn cheio" data-acao="aplicar-sim">Aplicar à casa</button></div></div>`;
}
/* ---------- Ao vivo: liga os aparelhos e o relógio corre ---------- */
const vivo = { on: new Set(), wh: 0, seg: 0, ultimo: 0, quadro: 0 };
/* na hora em que está ligado, o aparelho puxa a potência cheia (o fator do compressor só vale na média do mês) */
const wattsAgora = a => a.modo === 'mensal' ? C.wattsLigado(a) : Math.max(0, +a.w || 0) * (a.qtd || 1);
const wattsVivos = () => S.aparelhos.filter(a => vivo.on.has(a.id)).reduce((t, a) => t + wattsAgora(a), 0);
function vivoHTML() {
  for (const id of [...vivo.on]) if (!S.aparelhos.some(a => a.id === id)) vivo.on.delete(id);
  const r = C.resumo(S.aparelhos, S.tarifa);
  const ord = [...S.aparelhos].sort((a, b) => wattsAgora(b) - wattsAgora(a));
  return `<div class="taximetro" id="taxi">
      <div class="taxi-topo"><span>Ligado agora</span><span id="tx-tempo">00:00</span></div>
      <div class="taxi-w"><b id="tx-w">0</b><small>W</small></div>
      <div class="med-fenda" aria-hidden="true"><div class="med-disco"><i class="med-marca"></i></div></div>
      <div class="taxi-linhas"><div><span>Por hora</span><b id="tx-hora">${reais(0)}</b></div><div><span>Desde que ligou</span><b id="tx-soma">${reais(0, 4)}</b></div><div><span>Corrente</span><b id="tx-a">0 A</b></div></div>
      <p class="taxi-nota" id="tx-nota" role="status"></p>
    </div>
    <div class="secao"><span>Toque para ligar</span><div class="seg pq" role="group" aria-label="Tensão da casa"><button type="button" data-acao="tensao" data-v="127" aria-pressed="${S.pref.tensao === 127}">127 V</button><button type="button" data-acao="tensao" data-v="220" aria-pressed="${S.pref.tensao !== 127}">220 V</button></div></div>
    <div class="grade vivos">${ord.map(a => `<button type="button" class="pega tecla" data-acao="vivo" data-id="${esc(a.id)}" aria-pressed="${vivo.on.has(a.id)}">${icone(a.tipo)}<span>${esc(a.nome)}<small>${a.modo === 'mensal' ? 'média de ' : ''}${numero(wattsAgora(a))} W</small></span></button>`).join('')}</div>
    <div class="linha-btn espaco"><button type="button" class="btn" data-acao="vivo-zerar">Desligar tudo e zerar</button></div>
    <p class="ajuda espaco">É o que o relógio marcaria com estes aparelhos ligados ao mesmo tempo. O disco gira na velocidade de verdade.</p>`;
}
function vivoPinta() {
  const el = $('#taxi'); if (!el) return;
  const w = wattsVivos(), preco = C.precoKwh(S.tarifa), v = S.pref.tensao === 127 ? 127 : 220, amp = w / v;
  correr($('#tx-w'), Math.round(w), x => numero(x));
  $('#tx-hora').textContent = reais(w / 1000 * preco);
  $('#tx-a').textContent = `${numero(amp, amp < 10 ? 1 : 0)} A`;
  $('#tx-nota').textContent = amp > 40 ? 'Passa de 40 A. Muita casa tem disjuntor geral desse tamanho, e ele pode desarmar com tudo isso junto.' : w > 0 ? '' : 'Nada ligado. O disco está parado.';
  el.classList.toggle('aceso', w > 0);
  girar(el, w);
  document.documentElement.style.setProperty('--brilho', Math.min(1, w / 3000 + (w > 0 ? .25 : 0)).toFixed(2));
}
function vivoCorre(t) {
  const el = $('#taxi'); if (!el) { vivo.quadro = 0; return; }
  const w = wattsVivos();
  if (vivo.ultimo && w > 0) { const dt = Math.min(1, (t - vivo.ultimo) / 1000); vivo.wh += w * dt / 3600; vivo.seg += dt; }
  vivo.ultimo = t;
  $('#tx-soma').textContent = reais(vivo.wh / 1000 * C.precoKwh(S.tarifa), 4);
  const sgs = Math.floor(vivo.seg); $('#tx-tempo').textContent = `${String(Math.floor(sgs / 60)).padStart(2, '0')}:${String(sgs % 60).padStart(2, '0')}`;
  vivo.quadro = requestAnimationFrame(vivoCorre);
}
function vivoComeca() { vivoPinta(); cancelAnimationFrame(vivo.quadro); vivo.ultimo = 0; vivo.quadro = requestAnimationFrame(vivoCorre); }

function placarHTML(s) {
  const eco = s.c0.total - s.c1.total;
  return `<div class="duelo"><div class="lado"><span>Hoje</span><b>${reais(s.c0.total)}</b></div>${IC.vai}<div class="lado novo"><span>Com as mudanças</span><b id="sim-novo" data-v="${s.c1.total}">${reais(s.c1.total)}</b></div></div>
    <div class="fendas" aria-hidden="true"><div class="fenda-l"><span>Hoje</span><div class="med-fenda" id="fenda-0"><div class="med-disco"><i class="med-marca"></i></div></div></div>
    <div class="fenda-l"><span>Depois</span><div class="med-fenda" id="fenda-1"><div class="med-disco"><i class="med-marca"></i></div></div></div></div>
    ${Math.abs(eco) > 0.005 ? `<div class="economia" role="status"><b>${eco > 0 ? 'Economia de' : 'Aumento de'} ${reais(Math.abs(eco))} por mês</b><span>${reais(Math.abs(eco) * 12)} em um ano</span></div>` : `<p class="ajuda">Ligue uma das mudanças abaixo. O disco de baixo mostra o relógio depois dela.</p>`}
    ${s.c0.total > S.meta ? metaFrase(s.c1.total, Math.abs(eco) > 0.005 ? 'Com as mudanças, a conta ainda' : 'Hoje a conta').replace('ainda cabe', 'cabe') : ''}`;
}
function girarSim() {
  if (!$('#fenda-0')) return;
  const s = cenario();
  /* nas fendas do Simular o disco gira 8 vezes mais rápido, para a diferença aparecer */
  girar($('#fenda-0'), C.wattsMedios(s.k0) * 8); girar($('#fenda-1'), C.wattsMedios(s.k1) * 8);
}
function guardarTeste(orig, novo) {
  const rem = {}, partes = [];
  const campos = orig.modo === 'mensal' && novo.modo === 'mensal' ? ['kwhMes', 'qtd'] : ['w', 'min', 'dias', 'qtd', 'fator', 'kwhMes', 'modo', 'banhos', 'minBanho']; /* na etiqueta, potência e tempo não contam */
  for (const k of campos) if (novo[k] !== orig[k] && novo[k] !== undefined) rem[k] = novo[k];
  if (!Object.keys(rem).some(k => k !== 'banhos' && k !== 'minBanho')) return avisar('Nada mudou neste teste.');
  if ('w' in rem) partes.push(`${numero(orig.w)} W → ${numero(novo.w)} W`);
  if ('min' in rem) partes.push(`${minutos(orig.min)} → ${minutos(novo.min)} por dia`);
  if ('dias' in rem) partes.push(`${orig.dias} → ${novo.dias} dias por semana`);
  if ('qtd' in rem) partes.push(`${orig.qtd} → ${novo.qtd} unidades`);
  if ('fator' in rem) partes.push(`motor ${Math.round(orig.fator * 100)}% → ${Math.round(novo.fator * 100)}% do tempo`);
  if ('kwhMes' in rem || 'modo' in rem) partes.push(`${numero(C.kwhMes(orig))} → ${numero(C.kwhMes(novo))} kWh por mês`);
  if ('modo' in rem) partes.splice(0, partes.length - 1); /* trocou o jeito de fazer a conta: o "antes" não tem potência nem tempo, só os kWh se comparam */
  const p = { id: 'p:' + novoId(), aparelho: orig.id, remendo: rem, texto: partes.join(' · ') };
  S.sim.proprias = S.sim.proprias.filter(x => x.aparelho !== orig.id).concat(p); S.sim.on[p.id] = true;
  salvar(); desenhar({ entrada: false });
}
function escolherParaTestar() {
  const r = C.resumo(S.aparelhos, S.tarifa);
  janela({
    titulo: 'Qual aparelho?', sub: 'Escolha um e mexa nos números sem medo.',
    corpo: `<ul class="lista">${r.linhas.map(l => `<li><button type="button" class="li" data-id="${l.a.id}"><span class="li-ic">${icone(l.a.tipo)}</span><b>${esc(l.a.nome)}</b><span class="dir"><strong>${reais(l.custo)}</strong>${IC.seta}</span><small>${esc(detalhe(l.a))}</small></button></li>`).join('')}</ul>`,
    aoMontar: (d, fechar) => d.addEventListener('click', e => { const b = e.target.closest('.li'); if (!b) return; fechar(); editarAparelho(S.aparelhos.find(a => a.id === b.dataset.id), { sim: true }); }),
  });
}
function aplicarSim() {
  const s = cenario(), antes = JSON.stringify({ a: S.aparelhos, sim: S.sim }), eco = s.c0.total - s.c1.total;
  confirmar({
    titulo: 'Aplicar à casa?', texto: `Os aparelhos passam a valer com as mudanças ligadas: ${eco >= 0 ? 'menos' : 'mais'} ${reais(Math.abs(eco))} por mês na estimativa.`, ok: 'Aplicar',
    aoConfirmar: () => {
      S.aparelhos = C.comRemendos(S.aparelhos, s.rem); S.sim = { on: {}, proprias: [] }; salvar(); ir('casa');
      setTimeout(() => avisar('Mudanças aplicadas à casa.', { rotulo: 'Desfazer', run: () => { const g = JSON.parse(antes); S.aparelhos = g.a; S.sim = g.sim; salvar(); desenhar({ entrada: false }); } }), 500);
    },
  });
}

/* ---------- Mais ---------- */
function telaMais() {
  const r = C.resumo(S.aparelhos, S.tarifa);
  const li = (acao, i, t, s, dir = '') => `<li><button type="button" class="li" data-acao="${acao}"><span class="li-ic">${i}</span><b>${t}</b><span class="dir">${dir}${IC.seta}</span><small>${s}</small></button></li>`;
  const temas = [['auto', 'Automático'], ['claro', 'Claro'], ['escuro', 'Escuro']].map(([k, n]) => `<button type="button" data-acao="tema" data-v="${k}" aria-pressed="${S.pref.tema === k}">${n}</button>`).join('');
  return `<div class="estreita"><h1 class="titulo">Mais</h1><p class="sub">A sua conta, a aparência e os seus dados.</p>
    <ul class="lista">
      ${li('tarifa', IC.conta, 'Minha conta de luz', S.tarifa.propria ? 'Preço da sua conta, bandeira, ligação e iluminação pública.' : 'Ponha o preço da sua conta e acerte os centavos.', `<strong>${reais(r.preco)}</strong>`)}
      ${li('como', IC.info, 'Como o app faz a conta', 'As fórmulas, de onde vêm os números e o que é estimativa.')}
      ${li('partilhar', IC.parte, 'Compartilhar o resumo', 'O total da casa e os aparelhos que mais pesam, em imagem ou em texto.')}
      ${instalado() ? '' : li('instalar', IC.copia, 'Pôr na tela inicial', 'Abre como aplicativo, em tela cheia e sem internet.')}
    </ul>
    <div class="secao"><span>Aparência</span></div>
    <div class="cartao"><span class="rotulo" id="r-tema">Tema</span><div class="seg" role="group" aria-labelledby="r-tema">${temas}</div>
      <button type="button" class="chave" role="switch" aria-checked="${S.pref.anim}" data-acao="anim"><span><b>Animações</b><small>O disco girando, os fios acesos e os números correndo.</small></span><i></i></button></div>
    <div class="secao"><span>Seus dados</span></div>
    <ul class="lista">
      ${li('baixar', IC.copia, 'Baixar cópia de segurança', 'Um arquivo com os aparelhos, as leituras e a sua tarifa.')}
      ${li('restaurar', IC.parte, 'Restaurar de um arquivo', 'Troca o que está neste aparelho pelo conteúdo da cópia.')}
      ${li('apagar', IC.lixo, 'Apagar tudo deste aparelho', 'Aparelhos, leituras e ajustes saem daqui.')}
    </ul><input type="file" id="arq" accept="application/json,.json" hidden>
    <div class="secao"><span>Sobre</span></div>
    <ul class="lista">${li('sobre', IC.raio, 'Luz Fácil', 'Versão ' + VERSAO + ' · Projeto Fácil')}</ul>
    <p class="ajuda">Tudo fica só neste aparelho. O Luz Fácil não tem conta, não envia nada e funciona sem internet.</p></div>`;
}
function textoResumo() {
  const r = C.resumo(S.aparelhos, S.tarifa);
  const top = r.linhas.slice(0, 5).map((l, i) => `${i + 1}. ${l.a.nome}: ${reais(l.custo)} (${Math.round(l.parte * 100)}%)`).join('\n');
  return `Minha conta de luz pelo Luz Fácil\nEstimativa: ${reais(r.conta.total)} por mês (${numero(r.kwh)} kWh)\n\nO que mais pesa:\n${top}`;
}
/* o resumo em imagem: um cartão de 1080 × 1350 desenhado no canvas, com o relógio e os cinco que mais pesam */
async function cartaoResumo() {
  const r = C.resumo(S.aparelhos, S.tarifa), L = 1080, A = 1350;
  const cv = document.createElement('canvas'); cv.width = L; cv.height = A;
  const x = cv.getContext('2d');
  try { await Promise.all([document.fonts.load('700 100px "Barlow Condensed"'), document.fonts.load('600 40px "Atkinson Hyperlegible Next"')]); } catch { /* segue com a fonte do sistema */ }
  const placa = (p, t) => `${p} ${t}px "Barlow Condensed", "Arial Narrow", sans-serif`, texto = (p, t) => `${p} ${t}px "Atkinson Hyperlegible Next", system-ui, sans-serif`;
  const caixa = (px, py, w, h, raio) => { x.beginPath(); x.roundRect(px, py, w, h, raio); };
  let g = x.createLinearGradient(0, 0, 0, A); g.addColorStop(0, '#1F1A4D'); g.addColorStop(.5, '#100E24'); x.fillStyle = g; x.fillRect(0, 0, L, A);
  g = x.createRadialGradient(L / 2, 120, 20, L / 2, 120, 760); g.addColorStop(0, 'rgba(255,196,110,.30)'); g.addColorStop(1, 'rgba(255,196,110,0)'); x.fillStyle = g; x.fillRect(0, 0, L, A);
  /* o relógio */
  const mx = 290, my = 86, mw = 500, mh = 330;
  g = x.createLinearGradient(mx, my, mx + mw, my + mh); g.addColorStop(0, '#3A3842'); g.addColorStop(.6, '#17161C'); g.addColorStop(1, '#0C0B10');
  x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 50; x.shadowOffsetY = 24; x.fillStyle = g; caixa(mx, my, mw, mh, 54); x.fill(); x.shadowColor = 'transparent';
  g = x.createLinearGradient(0, my, 0, my + mh); g.addColorStop(0, '#F3EBDA'); g.addColorStop(1, '#E4D9C2'); x.fillStyle = g; caixa(mx + 26, my + 26, mw - 52, mh - 52, 30); x.fill();
  x.fillStyle = '#1B1A20'; x.font = placa(700, 28); x.textBaseline = 'alphabetic'; x.letterSpacing = '4px'; x.fillText('LUZ FÁCIL', mx + 52, my + 80); x.letterSpacing = '0px';
  x.textAlign = 'right'; x.font = placa(700, 36); x.fillText('kWh', mx + mw - 52, my + 82); x.textAlign = 'left';
  const dig = String(Math.min(999999, Math.round(r.kwh * 10))).padStart(6, '0'), tw = 58, th = 84, tx0 = mx + (mw - (6 * tw + 5 * 7 + 24)) / 2, ty = my + 104;
  x.fillStyle = '#0E0D12'; caixa(tx0, ty, 6 * tw + 5 * 7 + 24, th + 24, 16); x.fill();
  [...dig].forEach((d, i) => {
    const px = tx0 + 12 + i * (tw + 7), dec = i === 5; g = x.createLinearGradient(0, ty + 12, 0, ty + 12 + th);
    (dec ? ['#5A0E08', '#E0483B', '#5A0E08'] : ['#000', '#3A3940', '#000']).forEach((c, k) => g.addColorStop(k / 2, c));
    x.fillStyle = g; caixa(px, ty + 12, tw, th, 8); x.fill();
    x.fillStyle = '#F4F1EA'; x.font = placa(700, 62); x.textAlign = 'center'; x.fillText(d, px + tw / 2, ty + 12 + 63);
  });
  x.textAlign = 'left'; x.fillStyle = '#4A4650'; x.font = placa(600, 22); x.letterSpacing = '3px'; x.fillText('POR MÊS', mx + 52, ty + th + 60);
  x.fillStyle = '#0E0D12'; caixa(mx + 70, ty + th + 78, mw - 140, 30, 6); x.fill();
  g = x.createLinearGradient(0, ty + th + 84, 0, ty + th + 102); g.addColorStop(0, '#8E9299'); g.addColorStop(.4, '#E9ECEF'); g.addColorStop(1, '#6E7279'); x.fillStyle = g; x.fillRect(mx + 70, ty + th + 84, mw - 140, 18);
  x.fillStyle = '#B3261E'; x.fillRect(mx + mw / 2 - 30, ty + th + 84, 60, 18); x.letterSpacing = '0px';
  /* o total */
  x.textAlign = 'center'; x.fillStyle = '#B3AED6'; x.font = placa(600, 34); x.letterSpacing = '6px'; x.fillText('MINHA CASA GASTA', L / 2, 500); x.letterSpacing = '0px';
  const [int, cent] = r.conta.total.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).split(',');
  x.font = placa(700, 190); const wi = x.measureText(int).width; x.font = placa(700, 92); const wc = x.measureText(',' + cent).width; x.font = placa(600, 80); const wr = x.measureText('R$ ').width;
  let px = (L - (wr + wi + wc)) / 2; x.textAlign = 'left';
  x.fillStyle = '#B3AED6'; x.font = placa(600, 80); x.fillText('R$', px, 660); px += wr;
  x.fillStyle = '#F6F1E7'; x.shadowColor = 'rgba(255,196,110,.35)'; x.shadowBlur = 60; x.font = placa(700, 190); x.fillText(int, px, 660); px += wi; x.shadowColor = 'transparent';
  x.font = placa(700, 92); x.fillText(',' + cent, px, 660);
  x.textAlign = 'center'; x.fillStyle = '#B3AED6'; x.font = texto(500, 34); x.fillText(`por mês · ${numero(r.kwh)} kWh`, L / 2, 718);
  /* os que mais pesam */
  x.textAlign = 'left'; x.font = placa(600, 30); x.letterSpacing = '5px'; x.fillStyle = '#B3AED6'; x.fillText('PARA ONDE VAI', 90, 810); x.letterSpacing = '0px';
  const top = r.linhas.slice(0, 5), max = top[0]?.kwh || 1;
  top.forEach((l, i) => {
    const y = 826 + i * 80;
    x.fillStyle = '#1B1838'; caixa(90, y, 900, 70, 18); x.fill();
    g = x.createLinearGradient(90, 0, 90 + 900 * l.kwh / max, 0); g.addColorStop(0, 'rgba(255,203,128,.30)'); g.addColorStop(1, 'rgba(255,203,128,.06)'); x.fillStyle = g; caixa(90, y, Math.max(30, 900 * l.kwh / max), 70, 18); x.fill();
    x.fillStyle = '#FFCB80'; x.fillRect(90 + 14, y + 64, Math.max(10, 900 * l.kwh / max - 28), 6);
    x.fillStyle = '#F6F1E7'; x.font = texto(700, 32); let nome = l.a.nome; while (x.measureText(nome).width > 560 && nome.length > 4) nome = nome.slice(0, -2); x.fillText(nome === l.a.nome ? nome : nome + '…', 116, y + 44);
    x.textAlign = 'right'; x.font = placa(700, 40); x.fillText(reais(l.custo), 966, y + 46);
    x.fillStyle = '#B3AED6'; x.font = texto(500, 26); x.fillText(`${Math.round(l.parte * 100)}%`, 780, y + 44); x.textAlign = 'left';
  });
  x.textAlign = 'center'; x.fillStyle = '#FFD9A0'; x.font = placa(700, 38); x.letterSpacing = '3px'; x.fillText('LUZ FÁCIL', L / 2, A - 78); x.letterSpacing = '0px';
  x.fillStyle = '#B3AED6'; x.font = texto(500, 26); x.fillText('Estimativa feita no aparelho · brunodecastrosilva.github.io/luz-facil', L / 2, A - 38);
  return new Promise(ok => cv.toBlob(ok, 'image/png'));
}
async function partilhar() {
  if (!S.aparelhos.length) return avisar('A casa ainda está no escuro: adicione os aparelhos primeiro.');
  const blob = await cartaoResumo().catch(() => null), url = blob ? URL.createObjectURL(blob) : '';
  const arq = blob && typeof File === 'function' ? new File([blob], 'minha-conta-de-luz.png', { type: 'image/png' }) : null;
  const podeArq = arq && navigator.canShare && navigator.canShare({ files: [arq] });
  janela({
    titulo: 'Compartilhar o resumo', sub: 'O total da casa e os cinco aparelhos que mais pesam.',
    corpo: `${url ? `<img class="cartao-img" src="${url}" alt="Cartão com o total de ${reais(C.resumo(S.aparelhos, S.tarifa).conta.total)} por mês e os aparelhos que mais pesam">` : ''}`,
    pe: `<button type="button" class="btn" data-texto>Copiar em texto</button>${blob ? `<button type="button" class="btn cheio" data-img>${podeArq ? 'Enviar a imagem' : 'Baixar a imagem'}</button>` : ''}`,
    aoFechar: () => url && URL.revokeObjectURL(url),
    aoMontar: d => {
      $('[data-texto]', d).onclick = async () => { try { await navigator.clipboard.writeText(textoResumo()); avisar('Resumo copiado. Agora é só colar na conversa.'); } catch { avisar('Não deu para copiar por aqui.'); } };
      const bi = $('[data-img]', d); if (bi) bi.onclick = async () => {
        try {
          if (podeArq) return await navigator.share({ files: [arq], title: 'Minha conta de luz', text: 'Feito no Luz Fácil' });
          const a = document.createElement('a'); a.href = url; a.download = 'minha-conta-de-luz.png'; d.append(a); a.click(); a.remove(); avisar('Imagem baixada.');
        } catch (e) { if (e.name !== 'AbortError') avisar('Não deu para compartilhar por aqui.'); }
      };
    },
  });
}
function baixar() {
  const blob = new Blob([JSON.stringify({ app: 'luz-facil', versao: VERSAO, quando: new Date().toISOString(), dados: S }, null, 2)], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `luz-facil-${C.hojeIso()}.json`; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000); avisar('Cópia baixada. Guarde o arquivo num lugar seguro.');
}
async function restaurar(arq) {
  try {
    const j = JSON.parse(await arq.text());
    if (j.app !== 'luz-facil' || !j.dados || j.dados.v !== 1 || !Array.isArray(j.dados.aparelhos)) throw new Error('formato');
    const limpo = PADRAO(), d = j.dados;
    limpo.aparelhos = d.aparelhos.filter(a => a && typeof a.nome === 'string').map(a => ({ id: String(a.id || novoId()), base: String(a.base || ''), nome: a.nome.slice(0, 40), tipo: String(a.tipo || 'tomada'), comodo: COMODOS.includes(a.comodo) ? a.comodo : 'Sala', w: +a.w || 0, min: +a.min || 0, dias: Math.min(7, Math.max(1, +a.dias || 7)), qtd: Math.min(99, Math.max(1, +a.qtd || 1)), modo: a.modo === 'mensal' ? 'mensal' : 'tempo', fator: Math.min(1, Math.max(.3, +a.fator || 1)), kwhMes: +a.kwhMes || 0, ...(a.banhos > 0 && a.minBanho > 0 ? { banhos: Math.min(20, Math.round(+a.banhos)), minBanho: Math.min(60, Math.round(+a.minBanho)) } : {}) }));
    limpo.leituras = (d.leituras || []).filter(l => l && /^\d{4}-\d\d-\d\d$/.test(l.data) && Number.isFinite(+l.kwh)).map(l => ({ id: String(l.id || novoId()), data: l.data, kwh: Math.round(+l.kwh), conta: !!l.conta }));
    limpo.meta = +d.meta > 0 && +d.meta < 100000 ? Math.round(+d.meta * 100) / 100 : 0;
    const t = d.tarifa || {};
    limpo.tarifa = { preco: +t.preco > 0 && +t.preco < 10 ? +t.preco : C.PRECO_PADRAO, propria: !!t.propria, bandeira: C.BANDEIRAS[t.bandeira] ? t.bandeira : 'verde', ligacao: C.LIGACOES[t.ligacao] ? t.ligacao : 'mono', cip: Math.max(0, +t.cip || 0), ciclo: +t.ciclo >= 15 && +t.ciclo <= 45 ? Math.round(+t.ciclo) : 30 };
    limpo.pref = { ...limpo.pref, ...(d.pref && typeof d.pref === 'object' ? { tema: ['auto', 'claro', 'escuro'].includes(d.pref.tema) ? d.pref.tema : 'auto', anim: d.pref.anim !== false, periodo: PERIODOS[d.pref.periodo] ? d.pref.periodo : 'mes', ordem: d.pref.ordem === 'comodo' ? 'comodo' : 'gasto' } : {}) };
    confirmar({ titulo: 'Restaurar esta cópia?', texto: `A cópia tem ${limpo.aparelhos.length} aparelhos e ${limpo.leituras.length} leituras. Ela entra no lugar do que está neste aparelho.`, ok: 'Restaurar', aoConfirmar: () => { S = limpo; salvar(); desenhar(); avisar('Cópia restaurada.'); } });
  } catch { avisar('Este arquivo não é uma cópia do Luz Fácil. Escolha o arquivo .json que o app baixou.'); }
}
function abrirComo() {
  janela({
    titulo: 'Como o app faz a conta',
    corpo: `<div class="prosa">
      <h3>Cada aparelho</h3><code>potência (W) ÷ 1.000 × horas por dia × dias no mês × quantidade = kWh por mês</code>
      <p>O mês tem 30 dias. Quem liga alguns dias por semana entra na proporção: 3 dias por semana são 3/7 do mês.</p>
      <p>Geladeira e freezer ligam e desligam sozinhos; por isso a conta usa o consumo mensal da etiqueta do Inmetro. No ar-condicionado, o app conta só a parte do tempo em que o compressor trabalha.</p>
      <h3>O valor</h3><code>kWh do mês × preço do kWh + iluminação pública = conta</code>
      <p>O preço do kWh que vale é o da sua conta: total pago, menos a iluminação pública, dividido pelos kWh. Ele já traz os impostos. Enquanto você não informa, o app usa ${reais(C.PRECO_PADRAO)} por kWh, só para começar.</p>
      <p>A bandeira soma um valor por kWh definido pela ANEEL: amarela ${reais(C.BANDEIRAS.amarela.extra * 100)}, vermelha 1 ${reais(C.BANDEIRAS.vermelha1.extra * 100)} e vermelha 2 ${reais(C.BANDEIRAS.vermelha2.extra * 100)} a cada 100 kWh, antes dos impostos (valores conferidos em 07/12/2026).</p>
      <p>Toda ligação tem um mínimo cobrado: 30 kWh na monofásica, 50 na bifásica e 100 na trifásica.</p>
      <h3>As leituras</h3><code>(leitura de hoje − leitura da conta) ÷ dias × dias do mês da conta = projeção</code>
      <p>É uma média: se o uso mudar no resto do mês, a conta muda junto.</p>
      <h3>O disco</h3><p>O disco do relógio gira na velocidade de um medidor de verdade com constante de 3,6 Wh por volta. No Início, ele mostra a média da casa; na tela do aparelho, o aparelho ligado.</p>
      <h3>O que é estimativa</h3><p>As potências que já vêm preenchidas são valores típicos. A etiqueta do seu aparelho vale mais. O resultado é uma estimativa para decidir melhor, e a conta oficial é a da distribuidora.</p></div>`,
  });
}
function abrirSobre() {
  janela({
    titulo: 'Luz Fácil', sub: `Versão ${VERSAO}`,
    corpo: `<div class="prosa"><p>Veja para onde vai a sua conta de luz: quanto cada aparelho pesa, quanto a conta vai dar e o que muda se você mudar.</p>
      <p>Feito por Bruno de Castro Silva, eletricista, em Gama-DF. Faz parte do <b>Projeto Fácil</b>: aplicativos pequenos que fazem uma coisa só e fazem a conta certa.</p>
      <h3>Da mesma família</h3>
      <ul class="lista"><li><a class="li" href="../conta-facil/"><span class="li-ic">${IC.conta}</span><b>Conta Fácil</b><span class="dir">${IC.seta}</span><small>Divide a conta da mesa sem briga.</small></a></li>
      <li><a class="li" href="../eletrica-facil/"><span class="li-ic">${IC.raio}</span><b>Elétrica Fácil</b><span class="dir">${IC.seta}</span><small>Orçamento de eletricista, do pedido ao recibo.</small></a></li></ul>
      <h3>Privacidade</h3><p>Os aparelhos, as leituras e a tarifa ficam só neste aparelho. O app não tem conta nem servidor.</p></div>`,
  });
}

/* ---------- instalar ---------- */
let convite = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); convite = e; if (rota() === 'mais') desenhar({ entrada: false }); });
addEventListener('appinstalled', () => { convite = null; if (rota() === 'mais') desenhar({ entrada: false }); });
const instalado = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
function instalar() {
  if (convite) { convite.prompt(); convite.userChoice.finally(() => { convite = null; }); return; }
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  janela({ titulo: 'Pôr na tela inicial', corpo: `<div class="prosa"><p>${ios ? 'No Safari, toque em <b>Compartilhar</b> (o quadrado com a seta para cima) e depois em <b>Adicionar à Tela de Início</b>.' : 'No menu do navegador (os três pontos), toque em <b>Instalar aplicativo</b> ou <b>Adicionar à tela inicial</b>.'}</p><p>O Luz Fácil passa a abrir como um aplicativo, em tela cheia e sem internet.</p></div>` });
}

/* ---------- cliques ---------- */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-acao]'); if (!b || b.closest('dialog')) return;
  const v = b.dataset.v;
  switch (b.dataset.acao) {
    case 'novo': abrirCatalogo(); break;
    case 'montar': montarCasa(); break;
    case 'editar': editarAparelho(S.aparelhos.find(a => a.id === b.dataset.id)); break;
    case 'periodo': {
      S.pref.periodo = v; salvar();
      $$('[data-acao="periodo"]').forEach(x => x.setAttribute('aria-pressed', x.dataset.v === v));
      const r = C.resumo(S.aparelhos, S.tarifa), m = PERIODOS[v][1];
      correr($('#total'), r.conta.total * m, valorHTML); $('#sob-kwh').textContent = `${numero(r.kwh * m, r.kwh * m < 100 ? 1 : 0)} kWh`; break;
    }
    case 'ordem': S.pref.ordem = v; $$('[data-acao="ordem"]').forEach(x => x.setAttribute('aria-pressed', x.dataset.v === v)); atualizarCasa(); break;
    case 'tarifa': abrirTarifa(); break;
    case 'meta': abrirMeta(); break;
    case 'ir-comodo': { const g = $$('.grupo').find(x => x.dataset.comodo === v); if (g) { g.scrollIntoView({ behavior: semMovimento() ? 'auto' : 'smooth', block: 'start' }); g.classList.remove('pisca'); void g.offsetWidth; g.classList.add('pisca'); } break; }
    case 'leitura': abrirLeitura(b.dataset.id, !!b.dataset.conta); break;
    case 'ideia': {
      const id = b.dataset.id; if (S.sim.on[id]) delete S.sim.on[id]; else S.sim.on[id] = true; salvar(); toque();
      b.setAttribute('aria-checked', !!S.sim.on[id]);
      const antes = Number($('#sim-novo')?.dataset.v);
      const s = cenario(); $('#placar').innerHTML = placarHTML(s); $('#barra-sim').hidden = !s.ativas; girarSim();
      const n = $('#sim-novo'); if (Number.isFinite(antes)) { n.dataset.v = antes; correr(n, s.c1.total, v => reais(v)); } break;
    }
    case 'testar': escolherParaTestar(); break;
    case 'sim-aba': S.pref.simAba = v; salvar(); desenhar({ entrada: false }); break;
    case 'tensao': S.pref.tensao = +v; salvar(); $$('[data-acao="tensao"]').forEach(x => x.setAttribute('aria-pressed', x.dataset.v === v)); vivoPinta(); break;
    case 'vivo': { const id = b.dataset.id; vivo.on.has(id) ? vivo.on.delete(id) : vivo.on.add(id); b.setAttribute('aria-pressed', vivo.on.has(id)); toque(); vivoPinta(); break; }
    case 'vivo-zerar': vivo.on.clear(); vivo.wh = 0; vivo.seg = 0; $$('[data-acao="vivo"]').forEach(x => x.setAttribute('aria-pressed', 'false')); vivoPinta(); break;
    case 'limpar-sim': S.sim.on = {}; salvar(); desenhar({ entrada: false }); break;
    case 'aplicar-sim': aplicarSim(); break;
    case 'tema': S.pref.tema = v; salvar(); desenhar({ entrada: false }); break;
    case 'anim': S.pref.anim = !S.pref.anim; salvar(); desenhar({ entrada: false }); break;
    case 'como': abrirComo(); break;
    case 'instalar': instalar(); break;
    case 'sobre': abrirSobre(); break;
    case 'partilhar': partilhar(); break;
    case 'baixar': baixar(); break;
    case 'restaurar': $('#arq').click(); break;
    case 'apagar': confirmar({ titulo: 'Apagar tudo?', texto: 'Os aparelhos, as leituras e os ajustes saem deste aparelho. Não dá para desfazer.', ok: 'Apagar tudo', perigo: true, aoConfirmar: () => { localStorage.removeItem(CHAVE); S = PADRAO(); ir('casa'); avisar('Tudo apagado deste aparelho.'); } }); break;
  }
});
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('[role="button"][data-acao]')) { e.preventDefault(); e.target.dispatchEvent(new MouseEvent('click', { bubbles: true })); } });
document.addEventListener('change', e => { if (e.target.id === 'arq' && e.target.files[0]) { restaurar(e.target.files[0]); e.target.value = ''; } });
matchMedia('(prefers-color-scheme: light)').addEventListener('change', () => desenhar({ entrada: false }));

desenhar();
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
