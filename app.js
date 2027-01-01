/* Metade da Laranja · um desafio a dois numa laranja só: cada dia é um gomo, e cada um enche a sua metade. */
'use strict';
const VERSAO = '3.5.0', CHAVE = 'laranja.v1';

/* ---------- datas, sempre no fuso do aparelho ---------- */
const APP = { agora: () => Date.now() };
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const data = s => { const [a, m, d] = s.split('-').map(Number); return new Date(a, m - 1, d, 12); };
const mais = (s, n) => { const d = data(s); d.setDate(d.getDate() + n); return iso(d); };
const hoje = () => iso(new Date(APP.agora()));
const entre = (a, b) => Math.round((data(b) - data(a)) / 864e5);
const SEMANA = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
const semana = s => SEMANA[data(s).getDay()];
const porExtenso = s => `${semana(s)}, ${data(s).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' })}${data(s).getFullYear() !== data(hoje()).getFullYear() && Math.abs(entre(hoje(), s)) > 150 ? ' de ' + data(s).getFullYear() : ''}`;
const hora = t => new Date(t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
const maiuscula = s => s[0].toUpperCase() + s.slice(1);

/* ---------- elementos: texto de fora entra sempre como texto, nunca como HTML ---------- */
function el(tag, at = {}, ...filhos) {
  const [t, ...cl] = tag.split('.'), e = document.createElement(t || 'div'); if (cl.length) e.className = cl.join(' ');
  for (const k in at) { const v = at[k]; if (v == null || v === false) continue; if (k.startsWith('on')) ouvir(e, k.slice(2), v); else if (k in e && typeof v !== 'string') e[k] = v; else e.setAttribute(k, v === true ? '' : v); }
  e.append(...filhos.flat().filter(f => f != null && f !== false && f !== '')); return e;
}
const svg = (t, at = {}, ...f) => { const e = document.createElementNS('http://www.w3.org/2000/svg', t); for (const k in at) e.setAttribute(k, at[k]); e.append(...f); return e; };
const $ = id => document.getElementById(id);
let tAviso; function avisar(t, acao, fazer) {
  const a = $('aviso'), js = document.querySelectorAll('dialog[open]:not(.saindo)'), casa = js[js.length - 1] || document.body, ja = a.classList.contains('on'); if (a.parentNode !== casa) casa.append(a); a.replaceChildren(t); void a.offsetWidth; if (ja) mover(a, [{ transform: 'translate(-50%,0) scale(.8)' }, { transform: 'translate(-50%,0)' }], { ms: 420, curva: MOLA });
  if (acao) a.append(el('button', { type: 'button', onclick: () => { a.classList.remove('on'); fazer(); } }, acao));
  a.classList.add('on'); clearTimeout(tAviso); tAviso = setTimeout(() => a.classList.remove('on'), acao ? 7000 : 4200);
}

/* ---------- estado ---------- */
const ZERO = () => ({ seg: '', lado: 'a', criado: false, com: null, a: {}, b: {}, ma: {}, mb: {}, sujo: [], vendo: '' });
let est = ZERO(), foco = '', aba = 'desafio', verPote = '', convite = null, conexao = '';
const guardar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(est)); } catch { /* navegação privada */ } };
function carregar() { try { const o = JSON.parse(localStorage.getItem(CHAVE)); if (o && o.seg && o.com) est = { ...ZERO(), ...o }; } catch { /* começa vazio */ } }
const outro = l => l === 'a' ? 'b' : 'a';
/* até três desafios ao mesmo tempo. O primeiro mora em com, a e b; os outros, nos campos das metas: h guarda o combinado de
   cada um e v as marcas de cada pessoa. des() é o que está na tela; com a lente, o de outro id */
const MAX_DESAFIOS = 3; let lente = null;
const combinados = () => { const r = { ...(est.ma.h || {}) }, y = est.mb.h || {}; for (const id in y) if (!r[id] || y[id].t > r[id].t) r[id] = y[id]; return r; };
function desafios() {
  const mais = Object.entries(combinados()).filter(([, c]) => !c.x).sort(([i, x], [j, y]) => x.o - y.o || (i < j ? -1 : 1)).map(([id, com]) => ({ id, com, a: (est.ma.v || {})[id] || {}, b: (est.mb.v || {})[id] || {} }));
  return est.com.fora && mais.length ? mais : [{ id: '', com: est.com, a: est.a, b: est.b }, ...mais];
}
const des = () => { const l = desafios(), q = lente ?? est.vendo; return l.find(d => d.id === q) || l[0]; };
const com = () => des().com, noDesafio = (id, f) => { const antes = lente; lente = id; try { return f(); } finally { lente = antes; } };
const nome = l => est.com['n' + l], topou = () => !!est[outro(est.lado)].ok, par = () => des()[outro(est.lado)];
const eu = () => { const { id } = des(); if (!id) return est[est.lado]; const m = est['m' + est.lado]; return (m.v ||= {})[id] ||= { d: {}, p: {} }; };
const marquei = () => sujar(des().id ? 'm' + est.lado : est.lado);
const diaN = () => entre(com().ini, hoje()) + 1;           // 1 a 7 na semana; menor que 1 antes; maior que 7 depois
const dataDo = n => mais(com().ini, n - 1);
const dias = () => com().dias;
const tipo = () => DESAFIOS[com().tipo], oDesafio = c => c.tipo === 'outro' ? c.txt : DESAFIOS[c.tipo].t;
/* a marca guarda o número do desafio e a data: desafio novo começa limpo, mesmo no mesmo dia */
const chaveDo = n => com().sem + '|' + dataDo(n);
const marca = (l, n) => { const m = (des()[l].d || {})[chaveDo(n)]; return m ? m.v : null; };
const palpite = (l, n) => (des()[l].p || {})[chaveDo(n)] || null;
/* no primeiro desafio sem açúcar, os 7 primeiros palpites são de açúcar; no resto, a pergunta é sobre o par */
const deAcucar = n => com().tipo === 'acucar' && !com().sg && n <= PALPITES.length;
const dupla = n => DUPLAS[(com().q0 + n - 1) % DUPLAS.length];
const feitos = l => { let c = 0; for (let n = 1; n <= dias(); n++) if (marca(l, n) === 1) c++; return c; };
/* açúcar: quem chegou mais perto leva, empate vale para os dois; dupla: vale acertar a resposta do par */
function ganhou(l, n) { const x = palpite(l, n), y = palpite(outro(l), n); if (!x || !y) return false; return deAcucar(n) ? Math.abs(x.v - PALPITES[n - 1].g) <= Math.abs(y.v - PALPITES[n - 1].g) : x.c === y.v; }
const acertos = l => { let c = 0; for (let n = 1; n <= dias(); n++) if (ganhou(l, n)) c++; return c; };

/* ---------- o que vem do outro celular é conferido antes de entrar ---------- */
const S = (v, m) => typeof v === 'string' ? v.slice(0, m) : '', T = v => Number.isFinite(v) ? Math.min(v, Date.now() + 864e5) : 0;
const DATA = /^\d{4}-\d{2}-\d{2}$/, MARCA = /^(\d{1,4})\|\d{4}-\d{2}-\d{2}$/;
/* só passa o que é do desafio de agora: o documento fica pequeno */
function limparPessoa(o, sem = est.com ? est.com.sem : 1) {
  o = o && typeof o === 'object' ? o : {}; const r = { d: {}, p: {} };
  for (const k of ['d', 'p']) for (const [q, m] of Object.entries(o[k] || {}).slice(0, 90)) { const c = MARCA.exec(q); if (!c || (sem != null && +c[1] !== sem) || !m || !Number.isFinite(m.v)) continue; r[k][q] = { v: k === 'd' ? (m.v ? 1 : 0) : Math.max(0, Math.min(60, Math.round(m.v))), t: T(m.t) }; if (k === 'p' && Number.isFinite(m.c)) r.p[q].c = m.c ? 1 : 0; }
  if (o.ok) r.ok = T(o.ok); if (o.vont) r.vont = { on: !!o.vont.on, t: T(o.vont.t) }; if (o.resp) r.resp = { x: S(o.resp.x, 80), t: T(o.resp.t) }; return r;
}
function limparCom(o) {
  if (!o || !DATA.test(o.ini)) return null;
  const int = (v, z) => Number.isInteger(v) && v >= z && v < 1e4 ? v : z, t = DESAFIOS[o.tipo] ? o.tipo : 'outro';
  return { na: S(o.na, 20) || 'Pessoa 1', nb: S(o.nb, 20) || 'Pessoa 2', ini: o.ini, tipo: t, txt: S(o.txt, 40) || 'no nosso desafio', dias: PERIODOS[o.dias] ? o.dias : 7, regra: S(o.regra, 80), premio: S(o.premio, 60), sem: int(o.sem, 1), q0: int(o.q0, 0), sg: !!o.sg, fora: o.fora ? 1 : 0, t: T(o.t) };
}
function juntar(x, y, sem) {
  x = limparPessoa(x, sem); y = limparPessoa(y, sem); const r = { d: { ...x.d }, p: { ...x.p } };
  for (const k of ['d', 'p']) for (const q in y[k]) if (!r[k][q] || y[k][q].t > r[k][q].t) r[k][q] = y[k][q];
  const ok = Math.max(x.ok || 0, y.ok || 0); if (ok) r.ok = ok;
  for (const k of ['vont', 'resp']) { const n = !x[k] ? y[k] : !y[k] || x[k].t >= y[k].t ? x[k] : y[k]; if (n) r[k] = n; } return r;
}

/* ---------- sincronizar ---------- */
/* o que já foi marcado fica guardado aqui em qualquer destes casos, e sobe sozinho quando der */
const FALHAS = { offline: 'Sem internet. Está tudo guardado aqui.', recusado: 'O banco recusou: falta publicar a regra.', cracha: 'O Google não liberou este celular.' };
let rodando = null, deNovo = false, relogio = null;
function sujar(...c) { for (const k of c) if (!est.sujo.includes(k)) est.sujo.push(k); guardar(); pintar(); sincronizar(); }
function sincronizar() {
  if (!est.seg) return Promise.resolve(); if (rodando) { deNovo = true; return rodando; }
  const seg = est.seg;
  return rodando = (async () => {
    try {
      const n = await NUVEM.ler(seg); if (est.seg !== seg) return;
      if (!n && est.criado) { largar(); avisar('Tudo foi apagado no outro celular.'); return; }
      const antes = JSON.stringify([est.com, est.a, est.b, est.ma, est.mb]);
      if (n) {
        const c = limparCom(n.com); if (c && !(est.sujo.includes('com') && est.com.t > c.t)) { est.com = c; est.sujo = est.sujo.filter(k => k !== 'com'); }
        est[est.lado] = juntar(eu(), n[est.lado]); est[outro(est.lado)] = limparPessoa(n[outro(est.lado)]);
        const mm = 'm' + est.lado, mo = 'm' + outro(est.lado); est[mm] = juntarMetas(est[mm], n[mm]); est[mo] = limparMetas(n[mo]);
      }
      const vai = [...est.sujo], fotos = Object.fromEntries(vai.map(k => [k, JSON.stringify(est[k])]));
      if (vai.length) {
        const foi = await NUVEM.gravar(seg, Object.fromEntries(vai.map(k => [k, est[k]])), !est.criado); if (est.seg !== seg) return;
        if (!foi) { largar(); avisar('Tudo foi apagado no outro celular.'); return; }
        est.sujo = est.sujo.filter(k => JSON.stringify(est[k]) !== fotos[k]);
      }
      est.criado = true; conexao = ''; guardar();
      if (JSON.stringify([est.com, est.a, est.b, est.ma, est.mb]) !== antes) pintar(); else pintarConexao();
    } catch (e) { if (est.seg === seg) { conexao = FALHAS[e.code] || 'O outro celular não respondeu.'; pintarConexao(); } if (!e.code) console.warn('sincronizar', e); }
  })().finally(() => { rodando = null; if (deNovo) { deNovo = false; sincronizar(); } });
}
function rodar() { clearInterval(relogio); relogio = setInterval(() => { if (document.visibilityState === 'visible') { sincronizar(); if (est.com && viraDia !== hoje()) { foco = ''; pintar(); } } }, 8000); }
let viraDia = '';
function largar() { est = ZERO(); foco = ''; aba = 'desafio'; try { localStorage.removeItem(CHAVE); } catch { /* segue */ } endereco(); pintar(); }

/* ---------- o link: #s=<segredo>&l=<lado> ---------- */
const linkDe = l => `${location.origin}${location.pathname}#s=${est.seg}&l=${l}`;
/* o endereço fica com o segredo de propósito: é ele que o ícone da tela de início guarda no iPhone */
function endereco() { try { history.replaceState(null, '', est.seg ? `#s=${est.seg}&l=${est.lado}` : location.pathname); } catch { /* amostra */ } }
const lerLink = s => { const m = /#s=([A-Za-z0-9_-]{43})&l=([ab])/.exec(s || ''); return m && { seg: m[1], lado: m[2] }; };
async function abrirConvite(c) {
  if (c.seg === est.seg) { endereco(); pintar(); return; }
  convite = { ...c, estado: 'lendo' }; pintar();
  try { const n = await NUVEM.ler(c.seg), com = n && limparCom(n.com); convite = com ? { ...c, estado: 'ok', com, a: limparPessoa(n.a, com.sem), b: limparPessoa(n.b, com.sem), ma: limparMetas(n.ma), mb: limparMetas(n.mb) } : { ...c, estado: 'sumiu' }; }
  catch { convite = { ...c, estado: 'falhou' }; }
  if (convite.estado === 'ok' && !est.seg && convite[c.lado].ok) { topar(); return; } pintar();
}
function topar() {
  const c = convite; convite = null; est = { ...ZERO(), seg: c.seg, lado: c.lado, criado: true, com: c.com, a: c.a, b: c.b, ma: c.ma, mb: c.mb };
  if (!est[est.lado].ok) est[est.lado].ok = APP.agora(); foco = ''; endereco(); sujar(est.lado);
}
const textoConvite = () => { const n = desafios().length - 1; return `${nome(outro(est.lado))}, topa passar ${PERIODOS[dias()]} ${oDesafio(com())} comigo? Começa ${porExtenso(com().ini)}. ${n ? `E tem mais ${n === 1 ? 'um desafio' : n + ' desafios'} com a gente. ` : ''}O seu lado da laranja está aqui: ${linkDe(outro(est.lado))}`; };
const zap = t => 'https://wa.me/?text=' + encodeURIComponent(t);

/* ---------- a laranja: a metade esquerda é de um, a direita é do outro; um gomo por dia, de cima para baixo ---------- */
const R1 = 26, R2 = 168;
const ponto = (r, a) => [200 + r * Math.sin(a), 200 - r * Math.cos(a)].map(v => v.toFixed(1)).join(' ');
function gomoPath(n, s, PASSO) { // s = -1 esquerda, 1 direita
  const a0 = (n - 1) * PASSO, a1 = n * PASSO, meio = (a0 + a1) / 2, f = Math.min(PASSO * .16, 7 / R2), i = r => Math.min(PASSO * .16, 7 / r);
  return `M${ponto(R1 + 8, s * meio)} L${ponto(R2 - 14, s * (a0 + i(R2 - 14)))} Q${ponto(R2, s * (a0 + f))} ${ponto(R2, s * (a0 + f * 2.6))} A${R2} ${R2} 0 0 ${s > 0 ? 1 : 0} ${ponto(R2, s * (a1 - f * 2.6))} Q${ponto(R2, s * (a1 - f))} ${ponto(R2 - 14, s * (a1 - i(R2 - 14)))}Z`;
}
function polpa(n, s, l, PASSO) { // as bolsinhas de suco, sempre no mesmo lugar para o mesmo gomo
  const g = svg('g', { class: 'polpa' }); let x = n * 97 + (l === 'a' ? 13 : 71); const al = () => (x = (x * 16807) % 2147483647) / 2147483647;
  const a0 = (n - 1) * PASSO, a1 = n * PASSO;
  for (let i = 0; i < 17 * PASSO * 7 / Math.PI; i++) { const r = 58 + al() * 88, m = Math.min(PASSO * .3, 11 / r), a = s * (a0 + m + al() * (PASSO - 2 * m)), c = 9 + al() * 11; g.append(svg('path', { d: `M${ponto(r, a)} L${ponto(r + c, a + (al() - .5) * .05)}` })); }
  return g;
}
const semicirculo = (r, s) => `M200 ${200 - r} A${r} ${r} 0 0 ${s > 0 ? 1 : 0} 200 ${200 + r}Z`;
const suco = v => v === 1 ? '1' : v === 0 ? '0' : 'v';
/* st: total de dias, v.a e v.b com a marca de cada dia, sel o dia escolhido, hoje, e solta quando é só desenho.
   Mudar o total troca os gomos: os antigos encolhem para o miolo e os novos crescem dele */
function pintarLaranja(st0, aoTocar) {
  const raiz = svg('svg', { viewBox: '0 0 400 400' }), m = {}, gs = {}; let total = 0;
  for (const l of ['a', 'b']) { const s = l === 'a' ? -1 : 1; m[l] = svg('g', { class: 'metade m-' + l }, svg('path', { d: semicirculo(194, s), class: 'casca' }), svg('path', { d: semicirculo(181, s), class: 'branco' })); raiz.append(m[l]); }
  const dividir = n => {
    const PASSO = Math.PI / n, vivo = raiz.isConnected && total; total = n;
    for (const l of ['a', 'b']) {
      const s = l === 'a' ? -1 : 1; for (const g of gs[l] || []) if (vivo) depois(mover(g, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.1)' }], { ms: 240, curva: SAI, fica: true }), () => g.remove()); else g.remove();
      gs[l] = [...Array(n).keys()].map(i => {
        const d = gomoPath(i + 1, s, PASSO), meio = s * (i + .5) * PASSO, [x, y] = ponto(138, meio).split(' '), t = svg('text', { x, y: +y + 7, 'text-anchor': 'middle' }); t.textContent = i + 1; if (n > 7) t.style.fontSize = '18px';
        const g = svg('g', { class: 'gomo' }, svg('path', { d, class: 'vazio' }), svg('g', { class: 'suco' }, svg('path', { d }), polpa(i + 1, s, l, PASSO)), svg('path', { d, class: 'borda' }), t); g._fora = `translate(${(Math.sin(meio) * 9).toFixed(1)}px,${(-Math.cos(meio) * 9).toFixed(1)}px)`; m[l].append(g);
        if (vivo) mover(g, [{ opacity: 0, transform: 'scale(.1)' }, { opacity: 1, offset: .4 }, { opacity: 1, transform: 'none' }], { ms: 560, curva: MOLA, espera: 80 + i * 200 / n }); return g;
      });
    }
  };
  raiz._aplicar = st => {
    const antes = raiz._st; raiz._st = st; if (st.total !== total) dividir(st.total); let cheios = 0;
    for (const l of ['a', 'b']) gs[l].forEach((g, i) => { const n = i + 1, v = st.v[l][i]; if (v === 1) cheios++; const sel = !st.solta && st.sel === n;
      g.setAttribute('class', 'gomo' + (v === 1 ? ' cheio' : v === 0 ? ' seco' : st.hoje === n ? ' hoje' : '') + (sel ? ' sel' : '') + (!st.solta && total <= 14 ? ' num' : '')); g.style.transform = sel ? g._fora : ''; });
    raiz.setAttribute('class', 'laranja' + (total > 14 ? ' fina' : '') + (cheios === total * 2 ? ' inteira' : '') + (st.solta ? ' solta' : '')); if (st.solta) raiz.setAttribute('aria-hidden', 'true'); else { raiz.setAttribute('role', 'img'); raiz.setAttribute('aria-label', st.nome); }
    const par = x => x.v.a.filter((v, i) => v === 1 && x.v.b[i] === 1).length; /* dia completo: os dois gomos do mesmo dia cheios */
    if (antes && !st.solta && antes.chave === st.chave && par(st) > par(antes) && raiz.isConnected) { mover(raiz, [{ transform: 'none' }, { transform: 'scale(.94)', offset: .3 }, { transform: 'scale(1.06) rotate(5deg)', offset: .55 }, { transform: 'none' }], { ms: 900, curva: 'ease-in-out' }); respingar(raiz); }
  };
  /* o toque vale pelo ângulo: cada gomo responde da casca ao miolo, e um pouco além da casca */
  if (aoTocar) raiz.addEventListener('click', e => { const q = raiz.getBoundingClientRect(), L = Math.min(q.width, q.height), x = (e.clientX - q.left - q.width / 2) / L * 400, y = (e.clientY - q.top - q.height / 2) / L * 400; if (Math.hypot(x, y) > 20) aoTocar(Math.min(total, Math.floor(Math.atan2(Math.abs(x), -y) / Math.PI * total) + 1)); });
  raiz._aplicar(st0); return raiz;
}
/* sem desafio, é só desenho: a metade de quem convida cheia e a outra esperando */
const laranjaSolta = n => ({ total: n, v: { a: Array(n).fill(1), b: Array(n).fill(null) }, sel: 0, hoje: 0, solta: true });
const irPara = n => { foco = n === diaN() ? '' : String(n); pintar(); };
const contaGomos = n => `${n} ${n === 1 ? 'gomo' : 'gomos'}`;
function laranjona(n) {
  const D = [...Array(dias()).keys()].map(i => i + 1), dia = n && `Dia ${n}, ${semana(dataDo(n))}. ${nome('a')}: ${situacao('a', n)}. ${nome('b')}: ${situacao('b', n)}.`;
  return el('div.laranjona', {}, el('input.so-leitor', { type: 'range', 'data-k': 'dia', min: '1', max: String(dias()), step: '1', value: String(n || 1), 'aria-label': 'Dia do desafio', 'aria-valuetext': dia || 'Nenhum dia escolhido', oninput: e => irPara(+e.target.value) }),
    pintarLaranja({ total: dias(), v: { a: D.map(i => marca('a', i)), b: D.map(i => marca('b', i)) }, sel: n, hoje: diaN(), chave: des().id + com().sem, nome: `A laranja de vocês, um gomo por dia. ${nome('a')}: ${contaGomos(feitos('a'))}. ${nome('b')}: ${contaGomos(feitos('b'))}.` }, irPara));
}
const situacao = (l, n) => { const v = marca(l, n), d = diaN(); return v === 1 ? 'conseguiu' : v === 0 ? 'não conseguiu' : n > d ? 'ainda não chegou' : n === d ? 'falta marcar hoje' : 'ficou sem marcar'; };
/* as laranjas pequenas usam um molde só: um ano de metas não pesa na tela */
document.body.append(svg('svg', { width: '0', height: '0', 'aria-hidden': 'true', class: 'moldes' }, ...['a', 'b'].flatMap(l => ['1', '0', 'v'].map(k => { const s = l === 'a' ? -1 : 1, P = Math.PI / 4; return svg('symbol', { id: l + k, viewBox: '0 0 400 400' }, svg('path', { d: semicirculo(196, s), class: `c${k} c${k}${l}` }), svg('path', { d: semicirculo(176, s), class: 'p' + k }), ...[1, 2, 3, 4].map(n => svg('path', { d: gomoPath(n, s, P), class: `g${k} g${k}${l}` }))); }))));
const uso = (l, v) => svg('use', { href: `#${l}${v}`, x: l === 'a' ? '-6' : '6', width: '400', height: '400' });
function fruta(a, b) {
  const s = svg('svg', { viewBox: '0 0 400 400', class: 'fruta', 'aria-hidden': 'true' }), u = { a: uso('a', suco(a)), b: uso('b', suco(b)) }; s.append(u.a, u.b); s._st = [suco(a), suco(b)];
  s._aplicar = st => { ['a', 'b'].forEach((l, i) => { // cheia cresce por cima; ao esvaziar, a antiga encolhe e mostra o fundo
    if (st[i] === s._st[i]) return; const velha = u[l], nova = u[l] = uso(l, st[i]), some = st[i] === 'v'; if (some) velha.before(nova); else velha.after(nova);
    depois(mover(some ? velha : nova, some ? [{ transform: 'none' }, { transform: 'scale(0)' }] : [{ transform: 'scale(0)' }, { transform: 'none' }], { ms: some ? 280 : 620, curva: some ? SAI : MOLA, fica: some }), () => velha.remove()); }); s._st = st; };
  return s;
}

/* ---------- telas ---------- */
const raizApp = $('app'); let assinatura = '';
const pintarConexao = () => { if (est.com && !convite) pintar(); };
const linhaConexao = () => conexao && el('p.conexao', { id: 'conexao', role: 'status' }, conexao);
/* cada desafio é uma tela: trocar de um para o outro desliza para o lado */
const ordemDe = t => t.startsWith('desafio:') ? 1 + Math.max(0, (est.com ? desafios() : []).findIndex(d => 'desafio:' + d.id === t)) / 10 : ORDEM[t];
let telaAtual = ''; const ORDEM = { inicio: 0, convite: 0, desafio: 1, metas: 2, pote: 3 };
function pintar() {
  if (palpiteVivo) { if (!palpiteVivo.d.open || !est.com || !desafios().some(x => x.id === palpiteVivo.id)) palpiteVivo = null; else palpiteVivo.pintar(); }
  const f = document.activeElement; if (f && raizApp.contains(f) && f.matches('input:not([type=range]),select') && est.com) { espera = true; return; } espera = false; viraDia = hoje();
  const tela = convite ? telaConvite() : est.com ? (aba === 'metas' ? (telaPote() || telaMetas()) : telaSemana()) : telaInicio(), t = convite ? 'convite' : !est.com ? 'inicio' : aba === 'metas' ? (verPote ? 'pote' : 'metas') : 'desafio:' + des().id;
  if (!telaAtual) { raizApp.replaceChildren(...tela); chegar(tela, 'translateY(26px) scale(.84)'); }
  else if (t !== telaAtual) { const fundo = t === 'pote' || telaAtual === 'pote'; mudarTela(raizApp, tela, (ordemDe(t) >= ordemDe(telaAtual) ? 1 : -1) * (fundo && ordemDe(t) + ordemDe(telaAtual) === 5 ? 2 : 1)); }
  else casar(raizApp, tela);
  telaAtual = t; guiar(); comemorar();
}
/* prêmio ganho, meta cumprida e laranja inteira fazem chover laranja, no celular de quem marcou e no do par */
let marcos = null;
function comemorar() {
  if (!est.com) { marcos = null; return; } const m = {};
  for (const x of desafios()) noDesafio(x.id, () => { m[est.seg + x.id + x.com.sem] = feitos('a') + feitos('b') === dias() * 2 ? 1 : 0; });
  for (const x of metas()) m[x.id] = premios(x).filter(p => p.ganho).length + (x.feitos.length >= x.n ? 1 : 0);
  const novo = marcos && Object.keys(m).some(k => k in marcos && m[k] > marcos[k]); marcos = m; if (novo) chover();
}
new ResizeObserver(() => guiar()).observe(raizApp);
let espera = false; raizApp.addEventListener('focusout', () => setTimeout(() => { if (espera) pintar(); }, 200));

/* a lacuna tem o tamanho do que está escrito nela */
const regua = document.createElement('canvas').getContext('2d');
const medir = e => { regua.font = `700 ${e.id === 'f-regra' ? 19 : 22}px 'Baloo 2', sans-serif`; const t = e.tagName === 'SELECT' ? (e.selectedOptions[0] || {}).textContent || '' : e.value || e.placeholder; if (e.type === 'date') return; e.style.width = Math.ceil(regua.measureText(t).width) + 12 + 'px'; };
document.fonts.load("700 22px 'Baloo 2'").then(() => { for (const e of document.querySelectorAll('.frase p input,.frase p select')) medir(e); }).catch(() => {});
/* cada palavra vira uma peça, para poder deslizar */
const encaixar = f => {
  for (const p of f.querySelectorAll('p:not(.sub,.nota)')) { p.classList.add('pecas'); for (const t of [...p.childNodes]) if (t.nodeType === 3) t.replaceWith(...t.data.split(/( +)/).filter(Boolean).map(x => x.trim() ? el('span' + (/^[.,]/.test(x) ? '.cola' : ''), {}, x) : ' ')); }
  for (const e of f.querySelectorAll('p input:not([type=date]),p select')) { medir(e); const g = () => deslizar(e.closest('p'), () => medir(e), [e]); e.addEventListener('input', g); e.addEventListener('change', g); } return f;
};
/* a data dentro da frase: o texto é do app, e o toque abre direto o calendário do aparelho.
   serve(d) diz se o dia vale; se não vale, o campo volta ao anterior */
function campoData(id, rotulo, valor, serve) {
  const diz = d => d === hoje() ? 'hoje' : d === mais(hoje(), 1) ? 'amanhã' : porExtenso(d), t = el('b', { 'aria-hidden': 'true' }, diz(valor)), i = el('input', { type: 'date', id, 'aria-label': rotulo, value: valor });
  const c = el('span.data', {}, t, i); c.valor = () => valor;
  i.addEventListener('change', () => {
    const d = i.value; if (d === valor) { serve(d); return; } if (!DATA.test(d) || !serve(d)) { i.value = valor; return; } valor = d;
    const p = c.closest('p'); if (p) deslizar(p, () => texto(t, diz(d)), [c]); else t.textContent = diz(d);
  });
  i.addEventListener('click', () => { try { i.showPicker(); } catch { /* o toque já abre */ } }); return c;
}
function frase(com, aoEnviar, botao, trava) { // o combinado é uma frase com lacunas
  const h = hoje(), prox = mais(h, ((8 - data(h).getDay()) % 7) || 7), c = com || { ini: prox };
  const eEu = est.com ? est.lado : 'a', dele = outro(eEu);
  const campo = (id, rotulo, dica, max, v) => el('input', { id, 'aria-label': rotulo, placeholder: dica, maxlength: String(max), autocomplete: 'off', autocapitalize: id === 'f-premio' ? 'none' : 'words', value: v || '' });
  const lista = (id, rotulo, ops, v, mais) => el('select', { id, 'aria-label': rotulo, ...mais }, ops.map(([k, t]) => el('option', { value: k, selected: k === String(v) }, t)));
  const passou = el('p.nota', { role: 'status', hidden: true }), quando = campoData('f-ini', 'Dia de começar', c.ini, d => {
    const p = d < h && d !== (com && com.ini) ? `${maiuscula(porExtenso(d))} já passou. O começo continua em ${porExtenso(quando.valor())}.` : ''; if (p) texto(passou, p); mostrar(passou, !!p); return !p; });
  const prazo = lista('f-dias', 'Quanto tempo', Object.entries(PERIODOS), c.dias || 7, { onchange: () => { quantos = +prazo.value; } });
  let quantos = c.dias || 7; const previa = pintarLaranja(laranjaSolta(quantos)), periodo = el('b'), escolher = v => {
    quantos = v; const p = periodo.closest('p'), f = () => texto(periodo, PERIODOS[v]); if (p) deslizar(p, f, [periodo]); else f(); for (const b of fichas.children) b.setAttribute('aria-pressed', String(+b.dataset.dias === v));
    previa._aplicar(laranjaSolta(v)); guiar();
  };
  const fichas = el('div.periodos', { role: 'group', 'aria-label': 'Quanto tempo', 'data-guia': '[aria-pressed=true]' }, Object.entries(PERIODOS).map(([k, t]) => el('button', { type: 'button', 'data-dias': k, onclick: () => escolher(+k) }, t)));
  escolher(quantos);
  const txt = campo('f-txt', 'O desafio de vocês', 'sem reclamar, por exemplo', 40, c.tipo === 'outro' ? c.txt : ''), regra = campo('f-regra', 'O que vale', 'o que conta como dia cumprido', 80, com ? c.regra : DESAFIOS.acucar.r), nota = el('p.nota');
  let antes = c.tipo || 'acucar'; const qual = lista('f-tipo', 'O desafio', Object.entries(DESAFIOS).map(([k, d]) => [k, d.t]), antes, { onchange: () => { if (!regra.value.trim() || regra.value === DESAFIOS[antes].r) regra.value = DESAFIOS[qual.value].r; antes = qual.value; arrumar(); medir(regra); } });
  let mudando = false; const lida = el('p.sub'), mudar = el('button.leve', { type: 'button', onclick: () => { mudando = true; arrumar(); regra.focus(); } }, 'Mudar o que vale'), linhaRegra = el('p', {}, 'Vale assim: ', regra);
  const arrumar = () => { const abre = mudando || !regra.value.trim(); mostrar(linhaRegra, abre); mostrar(lida, !abre); mostrar(mudar, !abre); texto(lida, `Vale assim: ${regra.value}.`); mostrar(linhaTxt, qual.value === 'outro'); const x = DESAFIOS[qual.value].nota || ''; if (x) texto(nota, x); mostrar(nota, !!x); };
  const linhaTxt = el('p', {}, 'O nosso é ', txt);
  const form = el('form.frase', { novalidate: true, onsubmit: e => {
    e.preventDefault(); const v = id => $(id).value.trim();
    for (const [id, t] of [['f-eu', 'Falta o seu nome.'], ['f-par', 'Falta o nome de quem vai com você.'], ['f-txt', 'Falta dizer qual é o desafio.'], ['f-regra', 'Falta dizer o que vale.'], ['f-premio', 'Falta o prêmio. O que vocês ganham no fim?']]) if (!v(id) && (id !== 'f-txt' || qual.value === 'outro')) { avisar(t); $(id).focus(); return; }
    document.activeElement.blur(); aoEnviar({ ['n' + eEu]: v('f-eu'), ['n' + dele]: v('f-par'), ini: quando.valor(), dias: quantos, tipo: qual.value, txt: v('f-txt'), regra: v('f-regra'), premio: v('f-premio') });
  } },
    el('p', {}, 'Eu sou ', campo('f-eu', 'Seu nome', 'seu nome', 20, com && c['n' + eEu]), ' e vou passar ', est.com ? prazo : periodo, ' ', qual, ' com ', campo('f-par', 'Nome de quem vai com você', 'nome do seu par', 20, com && c['n' + dele]), '. Começa ', quando, ' e, com a laranja inteira, a gente ganha ', campo('f-premio', 'O prêmio de vocês', 'um jantar', 60, c.premio)),
    passou, linhaTxt, linhaRegra, lida, nota, mudar,
    el('button.forte', { type: 'submit' }, botao));
  arrumar(); if (trava) qual.disabled = true; if (!est.com) form.cab = [fichas, previa]; return encaixar(form);
}
const botaoTema = () => el('button.tema', { type: 'button', 'data-k': 'tema', 'data-seco': '', 'aria-label': rotuloTema(), onclick: virarTema }, svg('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' },
  svg('mask', { id: 'lua' }, svg('rect', { width: '24', height: '24', fill: '#fff' }), svg('circle', { class: 'corte', cx: '17', cy: '7.5', r: '8', fill: '#000' })), svg('g', { mask: 'url(#lua)' }, svg('circle', { class: 'disco', cx: '12', cy: '12', r: '10' })),
  svg('path', { class: 'raios', d: 'M12 1.5v1.6M12 20.9v1.6M1.5 12h1.6M20.9 12h1.6M4.6 4.6l1.1 1.1M18.3 18.3l1.1 1.1M4.6 19.4l1.1-1.1M18.3 5.7l1.1-1.1' })));
const topo = (t, ...d) => el('header.topo', {}, el('h1', {}, t), el('div.cantos', {}, ...d, botaoTema()));

function telaInicio() {
  const f = frase(null, f => {
    est = { ...ZERO(), seg: NUVEM.novoSegredo(), lado: 'a', com: { ...f, sem: 1, q0: 0, sg: false, t: APP.agora() }, a: { d: {}, p: {}, ok: APP.agora() }, b: {} }; foco = ''; endereco(); sujar('com', 'a'); scrollTo(0, 0); janelaConvite();
  }, 'Criar o desafio');
  const l = [el('div.palco.inicio', {}, topo('Metade da Laranja'), el('p.sub', {}, 'Cada dia enche um gomo. Metade da laranja é sua, a outra é do seu par.'), f.cab),
    el('div.lado.inicio', {}, f, el('button.leve', { type: 'button', onclick: janelaLink }, 'Recebi um convite'))]; for (const e of l) e._vivo = true; return l;
}
function telaConvite() {
  const c = convite, volta = t => el('button.leve', { type: 'button', onclick: () => { convite = null; endereco(); pintar(); } }, t);
  /* se o primeiro desafio já foi tirado, o convite fala do seguinte */
  const extras = c.estado === 'ok' ? Object.entries(juntarMetas(c.ma, c.mb).h).filter(([, x]) => !x.x).map(([, x]) => x).sort((x, y) => x.o - y.o) : [], P = c.com && c.com.fora && extras.length ? extras.shift() : c.com, mais1 = extras.length;
  const corpo = c.estado === 'ok' ? [topo(`${c.com['n' + outro(c.lado)]} chamou você`),
    el('p.sub', {}, `${c.com['n' + c.lado]}, são ${PERIODOS[P.dias]} ${oDesafio(P)}, a dois. Começa ${porExtenso(P.ini)}.`), P.regra && el('p.sub', {}, `Vale assim: ${P.regra}.`),
    el('p.sub', {}, `Com a laranja inteira, vocês ganham ${P.premio}.`),
    mais1 > 0 && el('p.sub', {}, mais1 === 1 ? 'E tem mais um desafio esperando vocês.' : `E tem mais ${mais1} desafios esperando vocês.`),
    est.seg && el('p.sub', {}, 'Este convite toma o lugar dos desafios e das metas que estão neste celular.'),
    el('button.forte', { type: 'button', onclick: topar }, 'Topo'), est.seg && volta('Ficar no meu desafio')]
    : c.estado === 'lendo' ? [topo('Abrindo o convite…')]
    : c.estado === 'sumiu' ? [topo('Este convite não existe mais'), el('p.sub', {}, 'O desafio foi apagado. Peça um link novo ou crie o seu.'), volta(est.seg ? 'Ir para o meu desafio' : 'Criar um desafio')]
    : [topo('Não deu para abrir o convite'), el('p.sub', {}, 'Confira a internet e tente de novo.'), el('button.forte', { type: 'button', onclick: () => abrirConvite({ seg: c.seg, lado: c.lado }) }, 'Tentar de novo'), est.seg && volta('Ir para o meu desafio')];
  return [el('div.palco', {}, pintarLaranja(laranjaSolta(P ? P.dias : 7))), el('div.lado.inicio', {}, corpo)];
}

/* com mais de um desafio, os nomes viram fichas; o ponto diz em qual falta marcar hoje */
function fichasDesafio() {
  const l = desafios(); if (l.length < 2) return null; const q = des().id;
  return el('div.quais', { role: 'group', 'aria-label': 'Os desafios', 'data-guia': '[aria-pressed=true]' }, l.map(x => { const d = noDesafio(x.id, diaN), falta = d >= 1 && d <= x.com.dias && noDesafio(x.id, () => marca(est.lado, d)) == null;
    return el('button', { type: 'button', 'data-k': 'qual' + x.id, 'data-seco': '', 'aria-pressed': String(x.id === q), onclick: () => verDesafio(x.id) }, el('span', {}, maiuscula(oDesafio(x.com))), falta ? el('i.ponto', { role: 'img', 'aria-label': 'falta marcar hoje' }) : null); }));
}
const verDesafio = id => { est.vendo = id; foco = ''; guardar(); pintar(); };
function telaSemana() {
  const d = diaN(), dentro = d >= 1 && d <= dias(), n = foco ? +foco : dentro ? d : 0;
  const titulo = d < 1 ? (d === 0 ? 'Começa amanhã' : `Faltam ${1 - d} dias`) : d > dias() ? 'Fim do desafio' : `Dia ${d} de ${dias()}`, outroDia = n && n !== d;
  const metade = l => el('div.p-' + l, {}, el('b', {}, nome(l)), (n || d > 0) && el('span', {}, n && l !== est.lado && !topou() ? 'Ainda não topou' : n ? maiuscula(situacao(l, n)) : quanto(l)));
  const [acao, conversa] = n ? painelDia(n, d) : [d < 1 ? antes() : fim(), null];
  return [el('div.palco', {}, topo(outroDia ? `${maiuscula(semana(dataDo(n)).split('-')[0])}, dia ${n}` : titulo, el('button.leve', { type: 'button', 'data-k': 'comb', onclick: janelaCombinado }, 'Combinado')), fichasDesafio() || el('p.qual', {}, maiuscula(oDesafio(com()))), laranjona(n), el('div.placar', {}, metade('a'), metade('b'))),
    el('div.lado', {}, linhaConexao(), faixaVontade(), acao,
      conversa && el('div.pe', {}, !topou() ? el('button.leve', { type: 'button', 'data-k': 'conv', onclick: janelaConvite }, `Convidar ${nome(outro(est.lado))}`) : n === d && !vontadeViva(eu()) ? el('button.leve', { type: 'button', 'data-k': 'vont', onclick: janelaVontade }, tipo().v) : el('span'), conversa)), abas('desafio')];
}
const quanto = l => { const p = acertos(l); return `${contaGomos(feitos(l))}${p ? ` e ${p} ${p === 1 ? 'palpite' : 'palpites'}` : ''}`; };
function antes() {
  const falta = !topou(), o = nome(outro(est.lado));
  return el('section', {}, el('p', {}, `${maiuscula(porExtenso(com().ini))}. ${falta ? `Falta ${o} topar.` : `${o} já topou.`}`),
    falta && el('button.forte', { type: 'button', 'data-k': 'conv', onclick: janelaConvite }, 'Mandar o convite'));
}
function fim() {
  const t = feitos('a') + feitos('b'), max = dias() * 2;
  return el('section', {}, el('h2', {}, t === max ? 'A laranja está inteira' : `${t} de ${max} gomos cheios`),
    el('p', {}, t === max ? `${PERIODOS[dias()][0].toUpperCase() + PERIODOS[dias()].slice(1)}, os dois. O prêmio é de vocês: ${com().premio}.` : `Faltou marcar? Toque no gomo e acerte. O prêmio é com a laranja inteira: ${com().premio}.`),
    el('button.forte', { type: 'button', 'data-k': 'outra', onclick: () => janelaDesafio('trocar') }, 'Começar outro desafio'));
}
function painelDia(n, d) {
  const q = dataDo(n), ch = chaveDo(n), T0 = tipo(), o = outro(est.lado), minha = marca(est.lado, n), dele = marca(o, n), h = n === d;
  if (n > d) return [el('section', {}, el('p', {}, 'Este gomo ainda não chegou.'), passeio(n, d)), null];
  const por = v => () => { const m = eu(); m.d = { ...m.d, [ch]: { v, t: APP.agora() } }; marquei(); };
  /* a laranja já diz quem marcou; o texto só entra quando acrescenta */
  const fala = !topou() ? '' : minha === 1 && dele === 1 ? 'Dia completo, os dois.' : dele === 0 ? `${nome(o)} não conseguiu. Um carinho ajuda.` : minha === 0 ? 'Acontece. O próximo gomo ainda está inteiro.' : '';
  return [el('section', {}, fala && el('p', {}, fala),
    el('div.par.marcar' + (minha == null ? '.falta' : ''), { role: 'group', 'aria-label': h ? `Hoje você ${T0.q}?` : `Você ${T0.q}?` }, el('button.sim', { type: 'button', 'data-k': 'sim', 'aria-pressed': String(minha === 1), onclick: por(1) }, T0.sim), el('button.nao', { type: 'button', 'data-k': 'nao', 'aria-pressed': String(minha === 0), onclick: por(0) }, h ? 'Hoje não' : 'Não consegui')), !h && passeio(n, d)),
    blocoDoDia(n, ch, o)];
}
/* de um dia para o outro sem mirar no gomo, que nos desafios longos fica fino */
const passeio = (n, d) => el('div.acoes', {}, n > 1 && el('button.leve', { type: 'button', 'data-k': 'antes', onclick: () => irPara(n - 1) }, 'Dia anterior'), el('button.leve', { type: 'button', 'data-k': 'volta', onclick: () => { foco = ''; pintar(); } }, d >= 1 && d <= dias() ? 'Hoje' : 'Voltar'), n < dias() && el('button.leve', { type: 'button', 'data-k': 'depois', onclick: () => irPara(n + 1) }, 'Dia seguinte'));

/* ---------- palpite: cada cubo de açúcar vale 5 g ---------- */
const mexendo = {};
function cubos(g) { return el('div.cubos', { 'aria-hidden': 'true' }, [...Array(12).keys()].map(i => { const c = el('i'), v = Math.max(0, Math.min(1, (g - i * 5) / 5)); c.style.setProperty('--v', v); return c; })); }
/* na tela, o palpite é uma linha só, com o ponto em que está; ele abre numa janela, e a laranja continua grande */
let palpiteVivo = null;
function blocoDoDia(n, q, o) {
  const meu = palpite(est.lado, n), dele = palpite(o, n);
  return el('button.dica', { type: 'button', 'data-k': 'palpite', onclick: () => janelaPalpite(n, q, o) }, el('b', {}, deAcucar(n) ? 'Palpite do dia' : 'Vocês se conhecem?'), el('span', {}, meu && dele ? 'Ver o resultado' : meu ? `Falta ${nome(o)}` : dele ? `${nome(o)} já cravou` : 'Cravar'));
}
function janelaPalpite(n, q, o) {
  const id = des().id, corpo = el('div'), bloco = () => noDesafio(id, () => { const b = deAcucar(n) ? blocoPalpite(n, q, o) : blocoDupla(n, q, o), A = acertos('a'), B = acertos('b'); if (A + B) b.append(el('p.nota', {}, `Palpites certos: ${nome('a')} ${A}, ${nome('b')} ${B}.`)); return b; });
  corpo.append(bloco()); const d = janela(deAcucar(n) ? 'Palpite do dia' : 'Vocês se conhecem?', corpo); palpiteVivo = { d, id, pintar: () => casar(corpo, [bloco()]) };
}
/* cravou: se o par ainda não cravou, não há o que ver, e a janela sai; se já, ela mostra o resultado */
function cravado(o, n) { if (!palpite(o, n) && palpiteVivo) { palpiteVivo.d.close(); avisar(`Cravado. O resultado sai quando ${nome(o)} cravar.`); } }
function blocoPalpite(n, q, o) {
  const P = PALPITES[n - 1], pm = palpite(est.lado, n), pd = palpite(o, n), meu = pm && pm.v, dele = pd && pd.v, cab = [el('p', {}, `Quanto açúcar tem em ${P.q}?`)];
  if (meu == null) {
    const v = mexendo[q] ?? 15;
    return el('div.palpite', {}, cab, cubos(v), el('input', { type: 'range', min: '0', max: '60', step: '1', value: String(v), 'data-k': 'range', 'aria-label': 'Seu palpite em gramas', 'aria-valuetext': `${v} gramas`, oninput: e => { mexendo[q] = +e.target.value; pintar(); } }),
      el('button.forte', { type: 'button', 'data-k': 'cravar', 'data-seco': '', onclick: () => { const m = eu(); m.p = { ...m.p, [q]: { v, t: APP.agora() } }; marquei(); cravado(o, n); } }, `Cravar ${v} g`), dele != null && el('p.nota', {}, `${nome(o)} já cravou. Você só vê depois do seu.`));
  }
  if (dele == null) return el('div.palpite', {}, cab, cubos(meu), el('p', {}, `Você cravou ${meu} g. A resposta aparece quando ${nome(o)} cravar também.`));
  const x = Math.abs(meu - P.g), y = Math.abs(dele - P.g);
  return el('div.palpite', {}, cab, cubos(P.g), el('p', {}, el('b', {}, `${P.g} g. `), `Você disse ${meu}, ${nome(o)} disse ${dele}. `, x === y ? 'Empate, ponto para os dois.' : x < y ? 'O ponto é seu.' : `O ponto é de ${nome(o)}.`), el('p.nota', {}, `Fonte: ${P.f}. Cada cubo vale 5 g.`));
}

function blocoDupla(n, q, o) {
  const [per, ...op] = dupla(n), meu = palpite(est.lado, n), dele = palpite(o, n), N = nome(o), cab = [el('p', {}, per)];
  if (!meu) {
    const m = mexendo[q] ||= {}, linha = (k, rotulo) => el('div', {}, el('p.nota', { id: 'r-' + k }, rotulo), el('div.par', { role: 'group', 'aria-labelledby': 'r-' + k }, op.map((t, i) => el('button', { type: 'button', 'data-k': k + i, 'aria-pressed': String(m[k] === i), onclick: () => { m[k] = i; pintar(); } }, t))));
    return el('div.palpite', {}, cab, linha('v', 'Você prefere'), linha('c', `Seu palpite: ${N} prefere`), el('button.forte', { type: 'button', 'data-k': 'cravar', onclick: () => { if (m.v == null || m.c == null) { avisar(m.v == null ? 'Falta a sua resposta.' : `Falta o palpite sobre ${N}.`); return; } const e = eu(); e.p = { ...e.p, [q]: { v: m.v, c: m.c, t: APP.agora() } }; marquei(); cravado(o, n); } }, 'Cravar'), dele && el('p.nota', {}, `${N} já cravou. Você só vê depois do seu.`));
  }
  if (!dele) return el('div.palpite', {}, cab, el('p', {}, `Você respondeu ${op[meu.v].toLowerCase()} e palpitou ${op[meu.c].toLowerCase()} para ${N}. O resultado aparece quando ${N} cravar também.`));
  const x = meu.c === dele.v, y = dele.c === meu.v;
  return el('div.palpite', {}, cab, el('p', {}, `Você: ${op[meu.v].toLowerCase()}. ${N}: ${op[dele.v].toLowerCase()}. `, el('b', {}, x && y ? 'Os dois acertaram o palpite.' : x ? `Você acertou, ${N} errou.` : y ? `${N} acertou, você errou.` : 'Os dois erraram. Assunto para o jantar.')));
}

/* ---------- pedir uma força ---------- */
const vontadeViva = p => p.vont && p.vont.on && APP.agora() - p.vont.t < 3 * 36e5;
function faixaVontade() {
  const m = eu(), p = par(), o = nome(outro(est.lado)), f = [], aqui = des().id;
  for (const x of desafios()) if (x.id !== aqui && vontadeViva(x[outro(est.lado)]) && !((x[est.lado].resp || {}).t > x[outro(est.lado)].vont.t)) f.push(el('div.faixa', { 'data-k': 'pede' + x.id }, el('p', {}, `${o} pediu uma força em “${oDesafio(x.com)}”.`), el('button.leve', { type: 'button', onclick: () => verDesafio(x.id) }, 'Ver')));
  if (vontadeViva(m)) f.push(el('div.faixa', {}, el('p', {}, p.resp && p.resp.t > m.vont.t ? `${o} respondeu: “${p.resp.x}”` : `Você avisou às ${hora(m.vont.t)}. Quando ${o} abrir o app, vai ver.`), el('button.leve', { type: 'button', 'data-k': 'passou', onclick: () => { eu().vont = { on: false, t: APP.agora() }; marquei(); } }, 'Já passou')));
  if (vontadeViva(p)) f.push(m.resp && m.resp.t > p.vont.t ? el('div.faixa', {}, el('p', {}, `Você mandou “${m.resp.x}” para ${o}.`)) :
    el('div.faixa.pedido', {}, el('p', {}, `${tipo().em} ${o}.`), el('button.medio', { type: 'button', 'data-k': 'forca', onclick: janelaForca }, 'Mandar força')));
  return f.length ? el('div', {}, f) : null;
}

function janelaForca() {
  const id = des().id, d = janela(`Uma força para ${nome(outro(est.lado))}`, el('div.fichas', {}, tipo().f.map((t, i) => el('button', { type: 'button', 'data-k': 'forca' + i, onclick: () => { d.close(); noDesafio(id, () => { eu().resp = { x: t, t: APP.agora() }; marquei(); }); } }, t))));
}

/* ---------- janelas ---------- */
function janela(titulo, ...corpo) {
  const d = el('dialog', { 'aria-label': titulo }, el('h2', {}, titulo), ...corpo.flat().filter(Boolean), el('button.leve', { type: 'button', onclick: () => d.close() }, 'Fechar'));
  const nativo = d.close.bind(d), centro = () => { const r = d.getBoundingClientRect(); return `translate(${(toque.x - r.left - r.width / 2) * .7}px,${(toque.y - r.top - r.height / 2) * .7}px) scale(.12)`; }, veu = $('veu');
  d.close = () => { // fecha na hora para o toque, e o desenho dela encolhe por cima
    if (d._sai) return; if (d.contains($('aviso'))) document.body.append($('aviso')); if (d.contains(document.activeElement)) document.activeElement.blur(); const y = d.scrollTop; if (d.open) nativo(); despedir(d); d.classList.add('saindo'); d.setAttribute('open', ''); d.scrollTop = y;
    if (!document.querySelector('dialog:modal')) veu.classList.remove('on'); depois(mover(d, [{ opacity: 1, transform: 'none' }, { opacity: 1, offset: .5 }, { opacity: 0, transform: centro() }], { ms: 280, curva: SAI, fica: true }), () => d.remove()); if (espera) pintar();
  };
  d.addEventListener('click', e => { if (e.target === d) d.close(); }); d.addEventListener('cancel', e => { e.preventDefault(); d.close(); }); d.addEventListener('close', () => d.close());
  d.tabIndex = -1; d.setAttribute('autofocus', ''); document.body.append(d); d.showModal(); d.focus({ preventScroll: true }); veu.classList.add('on'); guiar(d); mover(d, [{ opacity: 0, transform: centro() }, { opacity: 1, offset: .3 }, { opacity: 1, transform: 'none' }], { ms: 520, curva: MOLA }); return d;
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
  const o = nome(outro(est.lado)), avisa = () => { eu().vont = { on: true, t: APP.agora() }; d.close(); marquei(); };
  const d = janela(tipo().v, el('p', {}, `${tipo().dica} E chame ${o}.`),
    el('a.forte', { href: zap(`${o}, ${tipo().pede}. Me ajuda?`), target: '_blank', rel: 'noopener noreferrer', onclick: avisa }, `Chamar ${o} no WhatsApp`), el('button.medio', { type: 'button', onclick: avisa }, 'Avisar só no app'));
}
const linhas = (...b) => el('div.linhas', {}, b.filter(Boolean).map(([t, ao]) => el('button', { type: 'button', onclick: ao }, t)));
function janelaCombinado() {
  const c = com(), n = desafios().length, ir = f => () => { d.close(); f(); };
  const d = janela('O combinado', el('p', {}, `${maiuscula(PERIODOS[c.dias])} ${oDesafio(c)}, desde ${porExtenso(c.ini)}.`), c.regra && el('p.sub', {}, `Vale assim: ${c.regra}.`), el('p.sub', {}, `Prêmio: ${c.premio}.`),
    linhas(n < MAX_DESAFIOS && ['Somar outro desafio', ir(() => janelaDesafio('somar'))], ['Mudar o combinado', ir(() => janelaDesafio('mudar'))], ['Trocar este desafio', ir(() => janelaDesafio('trocar'))], n > 1 && ['Tirar este desafio', ir(janelaTirar)], [`Mandar o link para ${nome(outro(est.lado))}`, ir(janelaConvite)], ['Copiar o meu link', () => copiar(linkDe(est.lado))], ['Apagar tudo', ir(janelaApagar)]),
    el('p.nota', {}, 'Só quem tem o link lê o que vocês escrevem. Protegido pelo reCAPTCHA: ', el('a', { href: 'https://policies.google.com/privacy', target: '_blank', rel: 'noopener noreferrer' }, 'privacidade'), ' e ', el('a', { href: 'https://policies.google.com/terms', target: '_blank', rel: 'noopener noreferrer' }, 'termos'), ' do Google. Versão ' + VERSAO + '.'));
}
/* somar abre uma laranja a mais; trocar põe outra no lugar desta; mudar mexe só no combinado */
function janelaDesafio(modo) {
  const nova = modo !== 'mudar', D = des(), h = hoje(), usados = desafios().map(d => d.com.tipo), livre = Object.keys(DESAFIOS).find(k => !usados.includes(k)) || 'outro', tocado = p => Object.keys(p.d || {}).length > 0;
  const base = { ...D.com, na: est.com.na, nb: est.com.nb, ...(nova ? { ini: mais(h, 1) } : {}), ...(modo === 'somar' ? { tipo: livre, regra: DESAFIOS[livre].r, txt: '', premio: '' } : {}) };
  const d = janela({ somar: 'Mais um desafio', trocar: 'Outro desafio', mudar: 'Mudar o combinado' }[modo], frase(base, f => {
    d.close(); const t = APP.agora(), todos = desafios(), sg = todos.some(x => x.com.sg || x.com.tipo === 'acucar'), suja = [], minha = 'm' + est.lado;
    if (modo === 'somar' && todos.length >= MAX_DESAFIOS) { avisar(`Já são ${MAX_DESAFIOS} desafios. Tire um para somar outro.`); return; }
    const nomes = { na: f.na, nb: f.nb }, velho = D.id ? combinados()[D.id] : null, gravar = (id, c) => { const m = est[minha] = limparMetas(est[minha]); m.h[id] = { ...c, t: Math.max(t, ((combinados()[id] || {}).t || 0) + 1) }; suja.push(minha); };
    const ocupa = modo === 'somar' ? (est.com.fora ? '' : novoId()) : D.id; /* o lugar do primeiro, se estiver vago, é usado antes */
    if (!ocupa) {
      const c = est.com; est.com = { ...c, ...f, fora: 0, t: Math.max(t, c.t + 1) };
      if (nova) { Object.assign(est.com, { sem: c.sem + 1, q0: (c.q0 + c.dias) % DUPLAS.length, sg }); est.a = limparPessoa(est.a); est.b = limparPessoa(est.b); suja.push(est.lado); } suja.push('com'); est.vendo = '';
    } else {
      if (est.com.na !== f.na || est.com.nb !== f.nb) { est.com = { ...est.com, ...nomes, t: Math.max(t, est.com.t + 1) }; suja.push('com'); }
      if (modo === 'trocar') { const id = novoId(); gravar(D.id, { x: 1 }); gravar(id, { ...f, sem: 1000 + acaso(8999), q0: (D.com.q0 + D.com.dias) % DUPLAS.length, sg, o: velho.o }); est.vendo = id; }
      else if (modo === 'somar') { gravar(ocupa, { ...f, sem: 1000 + acaso(8999), q0: acaso(DUPLAS.length), sg, o: t }); est.vendo = ocupa; }
      else gravar(D.id, { ...velho, ...f });
    }
    foco = ''; sujar(...new Set(suja)); avisar(modo === 'somar' ? 'Mais uma laranja na mesa.' : nova ? 'Laranja nova na mesa.' : 'Combinado salvo para os dois.');
  }, nova ? 'Começar' : 'Salvar', !nova && (tocado(D.a) || tocado(D.b))));
}
function janelaTirar() {
  const D = des(), d = janela('Tirar este desafio?', el('p', {}, `“${maiuscula(oDesafio(D.com))}” e os gomos dele somem dos dois celulares. Não tem volta. Os outros desafios e as metas ficam.`),
    el('button.perigo', { type: 'button', onclick: () => {
      d.close(); const t = APP.agora(); if (desafios().length < 2) { avisar('Este é o único desafio. Troque por outro.'); return; }
      if (!D.id) { est.com = { ...est.com, fora: 1, t: Math.max(t, est.com.t + 1) }; est.vendo = ''; foco = ''; sujar('com'); }
      else { const k = 'm' + est.lado, m = est[k] = limparMetas(est[k]); m.h[D.id] = { x: 1, t: Math.max(t, combinados()[D.id].t + 1) }; est.vendo = ''; foco = ''; sujar(k); } avisar('Desafio tirado.');
    } }, 'Tirar para os dois'));
}
function janelaApagar() {
  const d = janela('Apagar tudo?', el('p', {}, 'Os desafios, as metas e as lembranças somem dos dois celulares. Não tem volta.'),
    el('button.perigo', { type: 'button', onclick: async e => { const b = e.currentTarget; b.disabled = true; try { await NUVEM.apagar(est.seg); d.close(); largar(); avisar('Tudo apagado.'); } catch { b.disabled = false; avisar('Não deu para apagar agora. Confira a internet e tente de novo.'); } } }, 'Apagar para os dois'));
}

/* ---------- deslizar de um desafio para o outro: a tela acompanha o dedo ---------- */
{
  let g = null; const alvo = () => raizApp.querySelector('.palco:not([inert])');
  raizApp.addEventListener('pointerdown', e => { g = null; if (!est.com || convite || aba !== 'desafio' || !e.isPrimary || !e.target.closest('.palco') || desafios().length < 2) return; g = { x: e.clientX, y: e.clientY, dx: 0, vai: false }; });
  addEventListener('pointermove', e => { if (!g || !e.isPrimary) return; const dx = e.clientX - g.x, dy = e.clientY - g.y; if (!g.vai) { if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) { g = null; return; } if (Math.abs(dx) < 10) return; g.vai = true; }
    const l = desafios(), i = l.findIndex(d => d.id === des().id), ponta = !l[i + (dx < 0 ? 1 : -1)]; g.dx = ponta ? dx * .25 : dx; g.ponta = ponta; const p = alvo(); if (p) { p.style.transform = `translateX(${g.dx * .8}px)`; p.style.opacity = String(Math.max(.4, 1 - Math.abs(g.dx) / 420)); } });
  const soltar = ok => { const a = g; g = null; if (!a || !a.vai) return; addEventListener('click', e => e.stopPropagation(), { capture: true, once: true }); setTimeout(() => dispatchEvent(new Event('click')), 0);
    const p = alvo(), l = desafios(), i = l.findIndex(d => d.id === des().id); if (ok && !a.ponta && Math.abs(a.dx) > 56) { verDesafio(l[i + (a.dx < 0 ? 1 : -1)].id); return; }
    if (p) { const t = p.style.transform, o = p.style.opacity; p.style.transform = p.style.opacity = ''; mover(p, [{ transform: t, opacity: o }, { transform: 'none', opacity: 1 }], { ms: 420, curva: MOLA }); } };
  addEventListener('pointerup', () => soltar(true)); addEventListener('pointercancel', () => soltar(false));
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
