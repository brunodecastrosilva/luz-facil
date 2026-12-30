/* Metade da Laranja · sete dias sem açúcar, a dois. */
'use strict';
const VERSAO = '1.0.0', CHAVE = 'laranja.v1', DIAS = 7;
/* Açúcar por porção, em gramas. 1, 2, 4 e 5: rótulos lidos em 30/12/2026 (Open Food Facts e fabricante). 3: rótulo, 2,2 g por
   colher. 6 e 7: médias do estudo do Idec (néctar 9,9 g/100 ml; biscoito recheado 28,7 g/100 g). */
const PALPITES = [
  { q: 'uma lata de refrigerante de cola, 350 ml', g: 37, f: 'rótulo de uma marca conhecida' },
  { q: 'uma caixinha de achocolatado, 200 ml', g: 24, f: 'rótulo de uma marca conhecida' },
  { q: 'cinco colheres de sopa de ketchup', g: 11, f: 'rótulo de uma marca conhecida' },
  { q: 'uma lata de energético, 250 ml', g: 27, f: 'site do fabricante' },
  { q: 'duas colheres de sopa de leite condensado', g: 22, f: 'rótulo de uma marca conhecida' },
  { q: 'uma caixinha de néctar de fruta, 200 ml', g: 20, f: 'média de um estudo do Idec' },
  { q: 'um pacote de biscoito recheado, 140 g', g: 40, f: 'média de um estudo do Idec' },
];
const REGRAS = { adicionado: 'açúcar, doces e refrigerante', adocante: 'açúcar, doces e adoçante' };
const FORCAS = ['Aguenta firme', 'Bebe uma água', 'Come uma fruta', 'Bora caminhar?', 'Tô com você'];

/* ---------- datas, sempre no fuso do aparelho ---------- */
const APP = { agora: () => Date.now() };
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const data = s => { const [a, m, d] = s.split('-').map(Number); return new Date(a, m - 1, d, 12); };
const mais = (s, n) => { const d = data(s); d.setDate(d.getDate() + n); return iso(d); };
const hoje = () => iso(new Date(APP.agora()));
const entre = (a, b) => Math.round((data(b) - data(a)) / 864e5);
const SEMANA = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
const semana = s => SEMANA[data(s).getDay()];
const porExtenso = s => `${semana(s)}, ${data(s).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' })}`;
const hora = t => new Date(t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
const maiuscula = s => s[0].toUpperCase() + s.slice(1);

/* ---------- elementos: texto de fora entra sempre como texto, nunca como HTML ---------- */
function el(tag, at = {}, ...filhos) {
  const [t, ...cl] = tag.split('.'), e = document.createElement(t || 'div'); if (cl.length) e.className = cl.join(' ');
  for (const k in at) { const v = at[k]; if (v == null || v === false) continue; if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k in e && typeof v !== 'string') e[k] = v; else e.setAttribute(k, v === true ? '' : v); }
  e.append(...filhos.flat().filter(f => f != null && f !== false)); return e;
}
const svg = (t, at = {}, ...f) => { const e = document.createElementNS('http://www.w3.org/2000/svg', t); for (const k in at) e.setAttribute(k, at[k]); e.append(...f); return e; };
const $ = id => document.getElementById(id);
let tAviso; function avisar(t) { const a = $('aviso'), js = document.querySelectorAll('dialog[open]'); (js[js.length - 1] || document.body).append(a); a.textContent = t; a.classList.add('on'); clearTimeout(tAviso); tAviso = setTimeout(() => a.classList.remove('on'), 4200); }

/* ---------- estado ---------- */
const ZERO = () => ({ seg: '', lado: 'a', criado: false, com: null, a: {}, b: {}, sujo: [] });
let est = ZERO(), foco = '', convite = null, conexao = '';
const guardar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(est)); } catch { /* navegação privada */ } };
function carregar() { try { const o = JSON.parse(localStorage.getItem(CHAVE)); if (o && o.seg && o.com) est = { ...ZERO(), ...o }; } catch { /* começa vazio */ } }
const outro = l => l === 'a' ? 'b' : 'a';
const nome = l => est.com['n' + l], eu = () => est[est.lado], par = () => est[outro(est.lado)];
const diaN = () => entre(est.com.ini, hoje()) + 1;           // 1 a 7 na semana; menor que 1 antes; maior que 7 depois
const dataDo = n => mais(est.com.ini, n - 1);
const marca = (l, n) => { const m = (est[l].d || {})[dataDo(n)]; return m ? m.v : null; };
const palpite = (l, n) => { const p = (est[l].p || {})[dataDo(n)]; return p ? p.v : null; };
const gomos = l => { let c = 0; for (let n = 1; n <= DIAS; n++) if (marca(l, n) === 1) c++; return c; };
/* quem chegou mais perto leva; empate vale para os dois */
function acertos(l) { let c = 0; if (est.com.sem === 1) for (let n = 1; n <= DIAS; n++) { const x = palpite(l, n), y = palpite(outro(l), n), g = PALPITES[n - 1].g; if (x != null && y != null && Math.abs(x - g) <= Math.abs(y - g)) c++; } return c; }

/* ---------- o que vem do outro celular é conferido antes de entrar ---------- */
const S = (v, m) => typeof v === 'string' ? v.slice(0, m) : '', T = v => Number.isFinite(v) ? Math.min(v, Date.now() + 864e5) : 0;
const DATA = /^\d{4}-\d{2}-\d{2}$/;
function limparPessoa(o) {
  o = o && typeof o === 'object' ? o : {}; const r = { d: {}, p: {} }, corte = Date.now() - 40 * 864e5;
  for (const k of ['d', 'p']) for (const [q, m] of Object.entries(o[k] || {}).slice(0, 60)) if (DATA.test(q) && m && Number.isFinite(m.v) && data(q) > corte) r[k][q] = { v: k === 'd' ? (m.v ? 1 : 0) : Math.max(0, Math.min(60, Math.round(m.v))), t: T(m.t) };
  if (o.ok) r.ok = T(o.ok); if (o.vont) r.vont = { on: !!o.vont.on, t: T(o.vont.t) }; if (o.resp) r.resp = { x: S(o.resp.x, 80), t: T(o.resp.t) }; return r;
}
function limparCom(o) {
  if (!o || !DATA.test(o.ini)) return null;
  return { na: S(o.na, 20) || 'Pessoa 1', nb: S(o.nb, 20) || 'Pessoa 2', ini: o.ini, regra: REGRAS[o.regra] ? o.regra : 'adicionado', premio: S(o.premio, 60), sem: Number.isInteger(o.sem) && o.sem > 0 ? o.sem : 1, t: T(o.t) };
}
function juntar(x, y) {
  x = limparPessoa(x); y = limparPessoa(y); const r = { d: { ...x.d }, p: { ...x.p } };
  for (const k of ['d', 'p']) for (const q in y[k]) if (!r[k][q] || y[k][q].t > r[k][q].t) r[k][q] = y[k][q];
  const ok = Math.max(x.ok || 0, y.ok || 0); if (ok) r.ok = ok;
  for (const k of ['vont', 'resp']) { const n = !x[k] ? y[k] : !y[k] || x[k].t >= y[k].t ? x[k] : y[k]; if (n) r[k] = n; } return r;
}

/* ---------- sincronizar ---------- */
let rodando = null, deNovo = false, relogio = null;
function sujar(...c) { for (const k of c) if (!est.sujo.includes(k)) est.sujo.push(k); guardar(); pintar(); sincronizar(); }
function sincronizar() {
  if (!est.seg) return Promise.resolve(); if (rodando) { deNovo = true; return rodando; }
  const seg = est.seg;
  return rodando = (async () => {
    try {
      const n = await NUVEM.ler(seg); if (est.seg !== seg) return;
      if (!n && est.criado) { largar(); avisar('O desafio foi apagado no outro celular.'); return; }
      const antes = JSON.stringify([est.com, est.a, est.b]);
      if (n) {
        const c = limparCom(n.com); if (c && !(est.sujo.includes('com') && est.com.t > c.t)) { est.com = c; est.sujo = est.sujo.filter(k => k !== 'com'); }
        est[est.lado] = juntar(eu(), n[est.lado]); est[outro(est.lado)] = limparPessoa(n[outro(est.lado)]);
      }
      const vai = [...est.sujo], fotos = Object.fromEntries(vai.map(k => [k, JSON.stringify(est[k])]));
      if (vai.length) {
        const foi = await NUVEM.gravar(seg, Object.fromEntries(vai.map(k => [k, est[k]])), !est.criado); if (est.seg !== seg) return;
        if (!foi) { largar(); avisar('O desafio foi apagado no outro celular.'); return; }
        est.sujo = est.sujo.filter(k => JSON.stringify(est[k]) !== fotos[k]);
      }
      est.criado = true; conexao = ''; guardar();
      if (JSON.stringify([est.com, est.a, est.b]) !== antes) pintar(); else pintarConexao();
    } catch (e) { if (est.seg === seg) { conexao = e.code === 'offline' ? 'Sem internet. O que você marcar aqui sobe quando ela voltar.' : 'Não deu para falar com o outro celular agora. Está tudo guardado aqui.'; pintarConexao(); } if (!e.code) console.warn('sincronizar', e); }
  })().finally(() => { rodando = null; if (deNovo) { deNovo = false; sincronizar(); } });
}
function rodar() { clearInterval(relogio); relogio = setInterval(() => { if (document.visibilityState === 'visible') { sincronizar(); if (est.seg && foco && viraDia !== hoje()) { foco = ''; pintar(); } } }, 8000); }
let viraDia = '';
function largar() { est = ZERO(); foco = ''; try { localStorage.removeItem(CHAVE); } catch { /* segue */ } endereco(); pintar(); }

/* ---------- o link: #s=<segredo>&l=<lado> ---------- */
const linkDe = l => `${location.origin}${location.pathname}#s=${est.seg}&l=${l}`;
/* o endereço fica com o segredo de propósito: é ele que o ícone da tela de início guarda no iPhone */
function endereco() { try { history.replaceState(null, '', est.seg ? `#s=${est.seg}&l=${est.lado}` : location.pathname); } catch { /* amostra */ } }
const lerLink = s => { const m = /#s=([A-Za-z0-9_-]{43})&l=([ab])/.exec(s || ''); return m && { seg: m[1], lado: m[2] }; };
async function abrirConvite(c) {
  if (c.seg === est.seg) { endereco(); pintar(); return; }
  convite = { ...c, estado: 'lendo' }; pintar();
  try { const n = await NUVEM.ler(c.seg), com = n && limparCom(n.com); convite = com ? { ...c, estado: 'ok', com, a: limparPessoa(n.a), b: limparPessoa(n.b) } : { ...c, estado: 'sumiu' }; }
  catch { convite = { ...c, estado: 'falhou' }; } pintar();
}
function topar() {
  const c = convite; convite = null; est = { ...ZERO(), seg: c.seg, lado: c.lado, criado: true, com: c.com, a: c.a, b: c.b };
  if (!eu().ok) eu().ok = APP.agora(); foco = ''; endereco(); sujar(est.lado);
}
const textoConvite = () => `${nome(outro(est.lado))}, topa passar 7 dias sem açúcar comigo? Começa ${porExtenso(est.com.ini)}. O seu lado da laranja está aqui: ${linkDe(outro(est.lado))}`;
const zap = t => 'https://wa.me/?text=' + encodeURIComponent(t);

/* ---------- a laranja: a metade esquerda é de um, a direita é do outro, um gomo por dia, de cima para baixo ---------- */
const R1 = 26, R2 = 168, PASSO = Math.PI / DIAS;
const ponto = (r, a) => [200 + r * Math.sin(a), 200 - r * Math.cos(a)].map(v => v.toFixed(1)).join(' ');
function gomoPath(n, s) { // s = -1 esquerda, 1 direita
  const a0 = (n - 1) * PASSO, a1 = n * PASSO, meio = (a0 + a1) / 2, f = 7 / R2, i = r => Math.min(PASSO * .36, 7 / r);
  return `M${ponto(R1 + 8, s * meio)} L${ponto(R2 - 14, s * (a0 + i(R2 - 14)))} Q${ponto(R2, s * (a0 + f))} ${ponto(R2, s * (a0 + f * 2.6))} A${R2} ${R2} 0 0 ${s > 0 ? 1 : 0} ${ponto(R2, s * (a1 - f * 2.6))} Q${ponto(R2, s * (a1 - f))} ${ponto(R2 - 14, s * (a1 - i(R2 - 14)))}Z`;
}
function polpa(n, s, l) { // as bolsinhas de suco, sempre no mesmo lugar para o mesmo gomo
  const g = svg('g', { class: 'polpa' }); let x = n * 97 + (l === 'a' ? 13 : 71); const al = () => (x = (x * 16807) % 2147483647) / 2147483647;
  const a0 = (n - 1) * PASSO, a1 = n * PASSO;
  for (let i = 0; i < 17; i++) { const r = 58 + al() * 88, m = 11 / r, a = s * (a0 + m + al() * (PASSO - 2 * m)), c = 9 + al() * 11; g.append(svg('path', { d: `M${ponto(r, a)} L${ponto(r + c, a + (al() - .5) * .05)}` })); }
  return g;
}
let laranja = null;
function criarLaranja() {
  const raiz = svg('svg', { viewBox: '0 0 400 400', class: 'laranja', role: 'group', 'aria-label': 'Os 14 gomos da semana' }), gs = {};
  for (const l of ['a', 'b']) {
    const s = l === 'a' ? -1 : 1, m = svg('g', { class: 'metade m-' + l }), arco = r => `M200 ${200 - r} A${r} ${r} 0 0 ${s > 0 ? 1 : 0} 200 ${200 + r}Z`;
    m.append(svg('path', { d: arco(194), class: 'casca' }), svg('path', { d: arco(181), class: 'branco' }));
    for (let n = 1; n <= DIAS; n++) {
      const d = gomoPath(n, s), meio = s * (n - .5) * PASSO, [tx, ty] = ponto(138, meio).split(' ');
      const g = svg('g', { class: 'gomo', role: 'button', tabindex: '0' }, svg('path', { d, class: 'vazio' }), svg('g', { class: 'suco' }, svg('path', { d }), polpa(n, s, l)), svg('path', { d, class: 'borda' }));
      const t = svg('text', { x: tx, y: +ty + 7.5, 'text-anchor': 'middle' }); t.textContent = n; g.append(t);
      const ir = () => { if (est.com) { foco = String(n); pintar(); } };
      g.addEventListener('click', ir); g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ir(); } });
      m.append(g); gs[l + n] = g;
    }
    raiz.append(m);
  }
  return { raiz, gs };
}
function pintarLaranja(sel) {
  laranja ||= criarLaranja(); const { raiz, gs } = laranja, solta = !est.com; let cheios = 0;
  raiz.setAttribute('role', solta ? 'img' : 'group'); raiz.setAttribute('aria-label', solta ? 'Uma laranja cortada ao meio' : 'Os 14 gomos da semana');
  for (const l of ['a', 'b']) for (let n = 1; n <= DIAS; n++) {
    const g = gs[l + n], v = solta ? (l === 'a' ? 1 : null) : marca(l, n); if (v === 1) cheios++;
    g.classList.toggle('cheio', v === 1); g.classList.toggle('seco', v === 0); g.classList.toggle('sel', !solta && sel === n); g.classList.toggle('hoje', !solta && diaN() === n && v == null);
    if (solta) { g.removeAttribute('role'); g.removeAttribute('tabindex'); g.removeAttribute('aria-label'); }
    else { g.setAttribute('role', 'button'); g.setAttribute('tabindex', '0'); g.setAttribute('aria-label', `Dia ${n}, ${semana(dataDo(n))}, ${nome(l)}: ${v === 1 ? 'sem açúcar' : v === 0 ? 'escorregou' : n > diaN() ? 'ainda não chegou' : 'sem marcar'}`); g.setAttribute('aria-pressed', String(sel === n)); }
  }
  raiz.classList.toggle('inteira', cheios === 14); return raiz;
}

/* ---------- telas ---------- */
const raizApp = $('app'); let assinatura = '';
function pintarConexao() { const c = $('conexao'); if (c) { c.textContent = conexao; c.hidden = !conexao; } }
function pintar() {
  const f = document.activeElement; if (f && raizApp.contains(f) && f.matches('input:not([type=range]),select')) { espera = true; return; } espera = false; viraDia = hoje();
  const chaveFoco = f && raizApp.contains(f) ? f.dataset.k : null;
  const tela = convite ? telaConvite() : est.com ? telaSemana() : telaInicio();
  if (tela) { raizApp.replaceChildren(...tela); if (chaveFoco) { const n = raizApp.querySelector(`[data-k="${chaveFoco}"]`); if (n) n.focus({ preventScroll: true }); } }
  pintarConexao();
}
let espera = false; raizApp.addEventListener('focusout', () => setTimeout(() => { if (espera) pintar(); }, 200));

function frase(com, aoEnviar, botao) { // o combinado é uma frase com lacunas
  const h = hoje(), prox = mais(h, ((8 - data(h).getDay()) % 7) || 7), c = com || { ini: prox };
  const eEu = est.com ? est.lado : 'a', dele = outro(eEu);
  const campo = (id, rotulo, dica, max, v) => el('input', { id, 'aria-label': rotulo, placeholder: dica, maxlength: String(max), autocomplete: 'off', autocapitalize: id === 'f-premio' ? 'none' : 'words', value: v || '' });
  const datas = [...Array(12).keys()].map(i => mais(h, i)); if (!datas.includes(c.ini)) datas.unshift(c.ini);
  const quando = el('select', { id: 'f-ini', 'aria-label': 'Dia de começar' }, datas.map(d => el('option', { value: d, selected: d === c.ini }, d === h ? 'hoje' : d === mais(h, 1) ? 'amanhã' : porExtenso(d))));
  const regra = el('select', { id: 'f-regra', 'aria-label': 'O que fica de fora' }, Object.entries(REGRAS).map(([k, t]) => el('option', { value: k, selected: k === c.regra }, t)));
  const form = el('form.frase', { novalidate: true, onsubmit: e => {
    e.preventDefault(); const v = id => $(id).value.trim();
    for (const [id, t] of [['f-eu', 'Falta o seu nome.'], ['f-par', 'Falta o nome de quem vai com você.'], ['f-premio', 'Falta o prêmio. O que vocês ganham com a laranja inteira?']]) if (!v(id)) { avisar(t); $(id).focus(); return; }
    document.activeElement.blur(); aoEnviar({ ['n' + eEu]: v('f-eu'), ['n' + dele]: v('f-par'), ini: quando.value, regra: regra.value, premio: v('f-premio') });
  } },
    el('p', {}, 'Eu sou ', campo('f-eu', 'Seu nome', 'seu nome', 20, com && c['n' + eEu]), ' e vou passar 7 dias sem açúcar com ', campo('f-par', 'Nome de quem vai com você', 'nome do seu par', 20, com && c['n' + dele]), '.'),
    el('p', {}, 'Começa ', quando, '.'), el('p', {}, 'Ficam de fora ', regra), el('p', {}, 'Fruta pode.'),
    el('p', {}, 'Com a laranja inteira, a gente ganha ', campo('f-premio', 'O prêmio de vocês', 'um jantar, um passeio…', 60, c.premio)),
    el('button.forte', { type: 'submit' }, botao));
  return form;
}
const topo = (t, ...d) => el('header', {}, el('h1', {}, t), ...d);

function telaInicio() {
  return [el('div.palco', {}, pintarLaranja(0)), el('div.lado.inicio', {},
    topo('Metade da Laranja'), el('p.sub', {}, 'Cada dia sem açúcar enche um gomo. A sua metade é sua, a outra é do seu par.'),
    frase(null, f => {
      est = { ...ZERO(), seg: NUVEM.novoSegredo(), lado: 'a', com: { ...f, sem: 1, t: APP.agora() }, a: { d: {}, p: {}, ok: APP.agora() }, b: {} }; foco = ''; endereco(); sujar('com', 'a'); scrollTo(0, 0); janelaConvite();
    }, 'Criar o desafio'),
    el('button.leve', { type: 'button', onclick: janelaLink }, 'Recebi um convite'))];
}
function telaConvite() {
  const c = convite, volta = t => el('button.leve', { type: 'button', onclick: () => { convite = null; endereco(); pintar(); } }, t);
  const corpo = c.estado === 'ok' ? [topo(`${c.com['n' + outro(c.lado)]} chamou você`),
    el('p.sub', {}, `${c.com['n' + c.lado]}, são 7 dias sem açúcar, a dois. Começa ${porExtenso(c.com.ini)}. Ficam de fora ${REGRAS[c.com.regra]}. Fruta pode.`),
    el('p.sub', {}, `Com a laranja inteira, vocês ganham ${c.com.premio}.`),
    est.seg && el('p.sub', {}, 'Este convite toma o lugar do desafio que está neste celular.'),
    el('button.forte', { type: 'button', onclick: topar }, 'Topo'), est.seg && volta('Ficar no meu desafio')]
    : c.estado === 'lendo' ? [topo('Abrindo o convite…')]
    : c.estado === 'sumiu' ? [topo('Este convite não existe mais'), el('p.sub', {}, 'O desafio foi apagado. Peça um link novo ou crie o seu.'), volta(est.seg ? 'Ir para o meu desafio' : 'Criar um desafio')]
    : [topo('Não deu para abrir o convite'), el('p.sub', {}, 'Confira a internet e tente de novo.'), el('button.forte', { type: 'button', onclick: () => abrirConvite({ seg: c.seg, lado: c.lado }) }, 'Tentar de novo'), est.seg && volta('Ir para o meu desafio')];
  const guarda = est.com; est.com = null; const l = pintarLaranja(0); est.com = guarda;
  return [el('div.palco', {}, l), el('div.lado.inicio', {}, corpo)];
}

function telaSemana() {
  const d = diaN(), n = foco ? +foco : Math.max(1, Math.min(DIAS, d));
  const titulo = d < 1 ? (d === 0 ? 'Começa amanhã' : `Faltam ${1 - d} dias`) : d > DIAS ? 'Fim da semana' : `Dia ${d} de 7`;
  const placar = l => el('div.p-' + l, {}, el('b', {}, nome(l)), el('span', {}, `${gomos(l)} ${gomos(l) === 1 ? 'gomo' : 'gomos'}`), est.com.sem === 1 && el('span', {}, `${acertos(l)} ${acertos(l) === 1 ? 'palpite' : 'palpites'}`));
  const lado = el('div.lado', {}, el('p', { id: 'conexao', hidden: true }), faixaVontade(), d > DIAS && !foco ? fim() : d < 1 && !foco ? antes() : painelDia(n, d));
  return [el('div.palco', {}, topo(titulo, el('button.leve', { type: 'button', 'data-k': 'comb', onclick: janelaCombinado }, 'Combinado')), pintarLaranja(foco || (d >= 1 && d <= DIAS) ? n : 0), el('div.placar', {}, placar('a'), placar('b'))),
    lado, d >= 1 && d <= DIAS && !vontadeViva(eu()) ? el('div.pe', {}, el('button.vontade', { type: 'button', 'data-k': 'vont', onclick: janelaVontade }, 'Bateu vontade de doce')) : ''];
}
function antes() {
  const falta = !par().ok, o = nome(outro(est.lado));
  return el('section', {}, el('h2', {}, maiuscula(porExtenso(est.com.ini))),
    el('p', {}, falta ? `Falta ${o} topar.` : `${o} já topou. Agora é esperar o primeiro gomo.`),
    falta && el('button.forte', { type: 'button', 'data-k': 'conv', onclick: janelaConvite }, 'Mandar o convite'));
}
function fim() {
  const t = gomos('a') + gomos('b');
  return el('section', {}, el('h2', {}, t === 14 ? 'A laranja está inteira' : `${t} de 14 gomos`),
    el('p', {}, t === 14 ? `Sete dias, os dois. O prêmio é de vocês: ${est.com.premio}.` : `Faltou marcar algum dia? Toque no gomo e acerte. O prêmio combinado era com a laranja inteira: ${est.com.premio}.`),
    el('button.forte', { type: 'button', 'data-k': 'outra', onclick: () => janelaCombinado(null, true) }, 'Começar outra semana'));
}
function painelDia(n, d) {
  const q = dataDo(n), o = outro(est.lado), minha = marca(est.lado, n), dele = marca(o, n), h = n === d;
  if (n > d) return el('section', {}, el('h2', {}, `Dia ${n}, ${semana(q)}`), el('p', {}, 'Este gomo ainda não chegou.'), voltaHoje(d));
  const por = v => () => { const m = eu(); m.d = { ...m.d, [q]: { v, t: APP.agora() } }; sujar(est.lado); };
  const frasePar = !par().ok ? `${nome(o)} ainda não topou o convite.` : dele === 1 ? `${nome(o)} ficou sem açúcar.` : dele === 0 ? `${nome(o)} escorregou. Um carinho ajuda.` : `${nome(o)} ainda não marcou.`;
  const fala = minha === 1 ? (dele === 1 ? 'Dia completo, os dois.' : 'Seu gomo está cheio.') : minha === 0 ? 'Acontece. O próximo gomo ainda está inteiro.' : '';
  return el('section', {}, el('h2', {}, h ? 'Hoje você ficou sem açúcar?' : `${maiuscula(semana(q))}: ficou sem açúcar?`),
    el('div.par', { role: 'group', 'aria-label': 'Seu dia' }, el('button.sim', { type: 'button', 'data-k': 'sim', 'aria-pressed': String(minha === 1), onclick: por(1) }, 'Fiquei sem'), el('button.nao', { type: 'button', 'data-k': 'nao', 'aria-pressed': String(minha === 0), onclick: por(0) }, 'Escorreguei')),
    el('p', {}, [fala, minha === 1 && dele === 1 ? '' : frasePar].filter(Boolean).join(' ')), !par().ok && el('button.leve', { type: 'button', 'data-k': 'conv', onclick: janelaConvite }, 'Mandar o convite'),
    est.com.sem === 1 && blocoPalpite(n, q, o), !h && voltaHoje(d));
}
const voltaHoje = d => el('button.leve', { type: 'button', 'data-k': 'volta', onclick: () => { foco = ''; pintar(); } }, d >= 1 && d <= DIAS ? 'Voltar para hoje' : 'Voltar');

/* ---------- palpite: cada cubo de açúcar vale 5 g ---------- */
const mexendo = {};
function cubos(g) { return el('div.cubos', { 'aria-hidden': 'true' }, [...Array(12).keys()].map(i => { const c = el('i'), v = Math.max(0, Math.min(1, (g - i * 5) / 5)); c.style.setProperty('--v', v); return c; })); }
function blocoPalpite(n, q, o) {
  const P = PALPITES[n - 1], meu = palpite(est.lado, n), dele = palpite(o, n), cab = [el('h3', {}, 'Palpite do dia'), el('p', {}, `Quanto açúcar tem em ${P.q}?`)];
  if (meu == null) {
    let v = mexendo[q] ?? 15; const cx = el('div'); cx.append(cubos(v)); const bt = el('button.forte', { type: 'button', 'data-k': 'cravar', onclick: () => { const m = eu(); m.p = { ...m.p, [q]: { v, t: APP.agora() } }; sujar(est.lado); } }, `Cravar ${v} g`);
    const r = el('input', { type: 'range', min: '0', max: '60', step: '1', value: String(v), 'data-k': 'range', 'aria-label': 'Seu palpite em gramas', 'aria-valuetext': `${v} gramas`, oninput: e => { v = mexendo[q] = +e.target.value; cx.replaceChildren(cubos(v)); bt.textContent = `Cravar ${v} g`; r.setAttribute('aria-valuetext', `${v} gramas`); } });
    return el('div.palpite', {}, cab, cx, r, bt, dele != null && el('p.nota', {}, `${nome(o)} já cravou. Você só vê depois do seu.`));
  }
  if (dele == null) return el('div.palpite', {}, cab, cubos(meu), el('p', {}, `Você cravou ${meu} g. A resposta aparece quando ${nome(o)} cravar também.`));
  const x = Math.abs(meu - P.g), y = Math.abs(dele - P.g);
  return el('div.palpite', {}, cab, cubos(P.g), el('p', {}, el('b', {}, `${P.g} g. `), `Você disse ${meu}, ${nome(o)} disse ${dele}. `, x === y ? 'Empate, ponto para os dois.' : x < y ? 'O ponto é seu.' : `O ponto é de ${nome(o)}.`), el('p.nota', {}, `Fonte: ${P.f}. Cada cubo vale 5 g.`));
}

/* ---------- bateu vontade ---------- */
const vontadeViva = p => p.vont && p.vont.on && APP.agora() - p.vont.t < 3 * 36e5;
function faixaVontade() {
  const m = eu(), p = par(), o = nome(outro(est.lado)), f = [];
  if (vontadeViva(m)) f.push(el('div.faixa', {}, el('p', {}, p.resp && p.resp.t > m.vont.t ? `${o} respondeu: “${p.resp.x}”` : `Você avisou às ${hora(m.vont.t)}. Quando ${o} abrir o app, vai ver.`), el('button.leve', { type: 'button', 'data-k': 'passou', onclick: () => { eu().vont = { on: false, t: APP.agora() }; sujar(est.lado); } }, 'Já passou')));
  if (vontadeViva(p)) f.push(m.resp && m.resp.t > p.vont.t ? el('div.faixa', {}, el('p', {}, `Você mandou “${m.resp.x}” para ${o}.`)) :
    el('div.faixa', {}, el('p', {}, `Bateu vontade de doce em ${o}, às ${hora(p.vont.t)}. Mande uma força:`), el('div.fichas', {}, FORCAS.map((t, i) => el('button', { type: 'button', 'data-k': 'forca' + i, onclick: () => { eu().resp = { x: t, t: APP.agora() }; sujar(est.lado); } }, t)))));
  return f.length ? el('div', {}, f) : null;
}

/* ---------- janelas ---------- */
function janela(titulo, ...corpo) {
  const d = el('dialog', { 'aria-label': titulo }, el('h2', {}, titulo), ...corpo.flat(), el('button.leve', { type: 'button', onclick: () => d.close() }, 'Fechar'));
  d.addEventListener('click', e => { if (e.target === d) d.close(); }); d.addEventListener('close', () => { if (d.contains($('aviso'))) document.body.append($('aviso')); d.remove(); if (espera) pintar(); }); document.body.append(d); d.showModal(); return d;
}
async function copiar(t) { try { await navigator.clipboard.writeText(t); avisar('Link copiado.'); } catch { avisar('Não deu para copiar. Use o WhatsApp.'); } }
function janelaConvite() {
  const o = nome(outro(est.lado));
  janela(`Chame ${o}`, el('p', {}, `Este link é a metade de ${o}. Mande só para ${o}: quem tem o link entra no desafio.`),
    el('a.forte', { href: zap(textoConvite()), target: '_blank', rel: 'noopener noreferrer' }, 'Mandar no WhatsApp'), el('button.medio', { type: 'button', onclick: () => copiar(linkDe(outro(est.lado))) }, 'Copiar o link'));
}
function janelaLink() {
  const c = el('input', { 'aria-label': 'Link do convite', placeholder: 'cole aqui o link que você recebeu', autocomplete: 'off', autocapitalize: 'none' });
  const d = janela('Abrir o convite', el('form', { onsubmit: e => { e.preventDefault(); const l = lerLink(c.value); if (!l) { avisar('Este não é um link de convite. Copie a mensagem inteira e cole de novo.'); return; } d.close(); abrirConvite(l); } }, c, el('button.forte', { type: 'submit' }, 'Abrir')));
}
function janelaVontade() {
  const o = nome(outro(est.lado)), avisa = () => { eu().vont = { on: true, t: APP.agora() }; d.close(); sujar(est.lado); };
  const d = janela('Bateu vontade?', el('p', {}, `Antes do doce: um copo d’água, uma fruta e dez minutos longe da cozinha. E chame ${o}.`),
    el('a.forte', { href: zap(`${o}, bateu vontade de doce aqui. Me ajuda a segurar?`), target: '_blank', rel: 'noopener noreferrer', onclick: avisa }, `Chamar ${o} no WhatsApp`), el('button.medio', { type: 'button', onclick: avisa }, 'Avisar só no app'));
}
function janelaCombinado(_, nova) {
  const h = hoje(), base = nova ? { ...est.com, ini: mais(h, 1) } : est.com;
  const d = janela(nova ? 'Outra semana' : 'O combinado', frase(base, f => {
    d.close(); est.com = { ...est.com, ...f, sem: est.com.sem + (nova ? 1 : 0), t: APP.agora() }; foco = ''; sujar('com'); avisar(nova ? 'Laranja nova na mesa.' : 'Combinado salvo para os dois.');
  }, nova ? 'Começar' : 'Salvar'),
  !nova && [el('button.medio', { type: 'button', onclick: () => { d.close(); janelaConvite(); } }, `Mandar o link para ${nome(outro(est.lado))}`), el('button.medio', { type: 'button', onclick: () => copiar(linkDe(est.lado)) }, 'Copiar o meu link, para abrir em outro aparelho'),
    el('button.medio', { type: 'button', onclick: () => { d.close(); janelaApagar(); } }, 'Apagar o desafio'),
    el('p.nota', {}, 'Tudo vai embaralhado para a internet, e só quem tem o link consegue ler. A proteção contra robôs é o reCAPTCHA, do Google: valem a ', el('a', { href: 'https://policies.google.com/privacy', target: '_blank', rel: 'noopener noreferrer' }, 'privacidade'), ' e os ', el('a', { href: 'https://policies.google.com/terms', target: '_blank', rel: 'noopener noreferrer' }, 'termos'), ' de lá. Versão ' + VERSAO + '.')]);
}
function janelaApagar() {
  const d = janela('Apagar o desafio?', el('p', {}, 'Some dos dois celulares, com os gomos e os palpites. Não tem volta.'),
    el('button.perigo', { type: 'button', onclick: async e => { const b = e.currentTarget; b.disabled = true; try { await NUVEM.apagar(est.seg); d.close(); largar(); avisar('Desafio apagado.'); } catch { b.disabled = false; avisar('Não deu para apagar agora. Confira a internet e tente de novo.'); } } }, 'Apagar para os dois'));
}

/* ---------- começar ---------- */
function abrir() {
  carregar(); const l = lerLink(location.hash);
  if (l && l.seg !== est.seg) abrirConvite(l); else { endereco(); pintar(); }
  sincronizar(); rodar();
}
addEventListener('hashchange', () => { const l = lerLink(location.hash); if (l) abrirConvite(l); });
addEventListener('online', sincronizar);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { if (est.com && viraDia !== hoje()) { foco = ''; pintar(); } sincronizar(); } });
if (!window.AMOSTRA) { abrir(); if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {}); }
