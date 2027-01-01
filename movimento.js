/* Metade da Laranja · o motor de movimento. Nada aparece, some ou troca de lugar de uma vez:
   o que entra cresce, o que sai encolhe até sumir e o que fica desliza. Nenhuma animação segura o toque.
   Com o Reduzir Movimento do aparelho ligado, tudo vira um esmaecer curto. */
'use strict';
const POUCO = matchMedia('(prefers-reduced-motion: reduce)');
const SUAVE = 'cubic-bezier(.22,.9,.24,1)', SAI = 'cubic-bezier(.45,0,.4,1)', MOLA = CSS.supports('animation-timing-function', 'linear(0,1)') ? 'linear(0,.2 7%,.62 18%,.92 29%,1.05 40%,1.075 48%,1.05 58%,1.005 74%,.995 84%,1)' : 'cubic-bezier(.3,1.4,.5,1)';
const px = v => parseFloat(v) || 0;
/* de onde o dedo tocou, para a janela nascer dali e voltar para lá */
let toque = { x: innerWidth / 2, y: innerHeight / 2 };
addEventListener('pointerdown', e => { toque = { x: e.clientX, y: e.clientY }; }, { capture: true, passive: true });
addEventListener('click', e => { if (!e.detail && e.target.getBoundingClientRect) { const r = e.target.getBoundingClientRect(); if (r.width) toque = { x: r.left + r.width / 2, y: r.top + r.height / 2 }; } }, true);

function mover(e, quadros, { ms = 340, curva = SUAVE, espera = 0, fica = false } = {}) {
  if (POUCO.matches) { quadros = quadros.filter(q => 'opacity' in q).map(({ opacity, offset }) => offset == null ? { opacity } : { opacity, offset }); if (quadros.length < 2) return { finished: Promise.resolve(), cancel() {} }; ms = 140; espera = 0; curva = 'linear'; }
  return e.animate(quadros, { duration: ms, easing: curva, delay: espera, fill: fica ? 'both' : 'backwards' });
}
const depois = (a, f) => a.finished.then(f, () => {});

/* o tamanho fechado e o aberto de um elemento, conforme o lugar onde ele mora */
const grade = p => { const c = getComputedStyle(p); return c.display.includes('grid') && c.gridTemplateColumns.split(' ').length > 1; };
function medidas(e) {
  const c = getComputedStyle(e), p = getComputedStyle(e.parentElement), flex = p.display.includes('flex');
  if (grade(e.parentElement) || c.position === 'absolute' || c.position === 'fixed' || c.display.startsWith('inline')) return null;
  if (flex && !p.flexDirection.startsWith('column')) return [{ width: '0px', minWidth: '0px', paddingLeft: '0px', paddingRight: '0px', marginRight: -px(p.columnGap) + 'px', overflow: 'clip', whiteSpace: 'nowrap' }, { width: e.offsetWidth + 'px', minWidth: '0px', paddingLeft: c.paddingLeft, paddingRight: c.paddingRight, marginRight: c.marginRight, overflow: 'clip', whiteSpace: 'nowrap' }];
  return [{ height: '0px', minHeight: '0px', paddingTop: '0px', paddingBottom: '0px', borderTopWidth: '0px', borderBottomWidth: '0px', marginTop: '0px', marginBottom: -(flex ? px(p.rowGap) : 0) + 'px', overflow: 'clip' },
    { height: e.offsetHeight + 'px', minHeight: '0px', paddingTop: c.paddingTop, paddingBottom: c.paddingBottom, borderTopWidth: c.borderTopWidth, borderBottomWidth: c.borderBottomWidth, marginTop: c.marginTop, marginBottom: c.marginBottom, overflow: 'clip' }];
}
const parar = e => { for (const a of e._an || []) a.cancel(); e._an = []; if (e._al) { e._al.cancel(); e._al = null; } };
function entrar(e, espera = 0) {
  parar(e); const m = medidas(e);
  if (m) e._an.push(mover(e, m, { ms: 360, espera }));
  e._an.push(mover(e, [{ opacity: 0, transform: `scale(${m ? .72 : 0})` }, { opacity: 1, offset: .4 }, { opacity: 1, transform: 'none' }], { ms: 480, curva: MOLA, espera }));
}
function sair(e, fim) {
  parar(e); const m = medidas(e); if (m) e._an.push(mover(e, [m[1], m[0]], { ms: 280, fica: true }));
  const a = mover(e, [{ opacity: getComputedStyle(e).opacity, transform: 'none' }, { opacity: 0, transform: `scale(${m ? .5 : 0})` }], { ms: 260, curva: SAI, fica: true }); e._an.push(a);
  Promise.all(e._an.map(x => x.finished)).then(fim, () => {});
}
/* quem está saindo já não conta: não recebe toque, leitor de tela nem busca por nome */
function despedir(e) {
  e._sai = true; e.inert = true; e.setAttribute('aria-hidden', 'true');
  for (const x of [e, ...e.querySelectorAll('[id],[data-k]')]) { if (!(x instanceof SVGElement)) { if (x.id) x.dataset.id = x.id; x.removeAttribute('id'); } x.removeAttribute('data-k'); } return e;
}
function mostrar(e, v) {
  if (v === (!e.hidden && !e._indo)) return; if (!e.isConnected) { e.hidden = !v; return; }
  if (v) { e._indo = false; e.inert = false; e.hidden = false; entrar(e); } else { e._indo = true; e.inert = true; sair(e, () => { if (e._indo) { e.hidden = true; e._indo = false; e.inert = false; parar(e); } }); }
}
const visivel = e => !e.hidden && !e._indo;
function altura(e, h0) { if (e._al) { e._al.cancel(); e._al = null; } const h1 = e.offsetHeight; if (Math.abs(h1 - h0) > 1) e._al = mover(e, [{ height: h0 + 'px', minHeight: '0px', overflow: 'clip' }, { height: h1 + 'px', minHeight: '0px', overflow: 'clip' }], { ms: 360 }); }

/* a cópia do que estava ali encolhe no mesmo lugar, enquanto o novo cresce */
function fantasma(e, lugar = e) {
  const g = despedir(e.cloneNode(true)); if ('value' in e && e.tagName !== 'BUTTON') g.value = e.value;
  Object.assign(g.style, { position: 'absolute', left: e.offsetLeft + 'px', top: e.offsetTop + 'px', width: e.offsetWidth + 'px', height: e.offsetHeight + 'px', minHeight: '0', margin: '0', background: 'none', borderColor: 'transparent', boxShadow: 'none', pointerEvents: 'none' });
  return { g, soltar() { lugar.after(g); depois(mover(g, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-.35em) scale(.6)' }], { ms: 200, curva: SAI, fica: true }), () => g.remove()); } };
}
function trocar(e, fazer, espera = 0) {
  if (!e.isConnected || !e.offsetWidth) { fazer(); return; }
  const h0 = e.offsetHeight, f = fantasma(e), cheio = !/, 0\)|transparent/.test(getComputedStyle(e).backgroundColor); fazer(); f.soltar();
  mover(e, cheio ? [{ transform: 'scale(.93)' }, { transform: 'none' }] : [{ opacity: 0, transform: 'translateY(.35em) scale(.7)' }, { opacity: 1, offset: .5 }, { opacity: 1, transform: 'none' }], { ms: 420, curva: MOLA, espera }); altura(e, h0);
}
const texto = (e, t) => { if (e.textContent !== t) trocar(e, () => { e.textContent = t; }); };
/* as palavras de uma frase deslizam para o lugar novo, até de uma linha para a outra */
function deslizar(cont, fazer, exceto = []) {
  if (!cont.isConnected) { fazer(); return; }
  const itens = () => [...cont.children].filter(n => !n._sai && !n._fixo && !exceto.includes(n)), p = n => { const r = n.getBoundingClientRect(), c = cont.getBoundingClientRect(); return [r.left - c.left, r.top - c.top, r.width]; };
  const antes = new Map(itens().map(n => [n, p(n)])), h0 = cont.offsetHeight; fazer();
  const agora = itens(); for (const n of agora) if (n._fl) { n._fl.cancel(); n._fl = null; }
  const lidos = agora.map(n => [n, p(n)]); for (const [n, b] of lidos) { const a = antes.get(n); if (a && a[2] && b[2] && Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) > 1) n._fl = mover(n, [{ transform: `translate(${a[0] - b[0]}px,${a[1] - b[1]}px)` }, { transform: 'none' }], { ms: 380 }); }
  altura(cont, h0);
}

/* ---------- casar: a tela nova veste a que já está no aparelho, e só o que mudou se mexe ---------- */
const ouvir = (e, tipo, f) => { e._on ||= {}; if (!(tipo in e._on)) e.addEventListener(tipo, ev => { if (e._on[tipo]) return e._on[tipo](ev); }); e._on[tipo] = f; };
const chave = n => n.nodeType === 3 ? '#' : n.dataset && n.dataset.k ? 'k' + n.dataset.k : n.nodeName + '.' + ((n.getAttribute('class') || '').split(' ')[0]);
const vivos = p => [...p.childNodes].filter(n => !n._sai && !n._fixo);
const temTexto = l => l.some(n => n.nodeType === 3);
const cru = l => l.map(n => n.nodeType === 3 ? n.data : n.outerHTML).join('');
function vestir(v, n) {
  if (v === n || n._vivo) return;
  if (n._st) { v._aplicar(n._st); return; }
  const col = n.style && n.style.getPropertyValue('--col'); if (col && col !== v.style.getPropertyValue('--col')) deslizar(v, () => v.style.setProperty('--col', col));
  for (const a of [...v.attributes]) if (!n.hasAttribute(a.name)) v.removeAttribute(a.name);
  for (const a of n.attributes) if (v.getAttribute(a.name) !== a.value) v.setAttribute(a.name, a.value);
  for (const t of Object.keys({ ...v._on, ...n._on })) ouvir(v, t, (n._on || {})[t]);
  if ('disabled' in v) v.disabled = n.disabled; if (v.type === 'range' && v.value !== n.value) v.value = n.value;
  const a = vivos(v), b = [...n.childNodes];
  if (temTexto(a) || temTexto(b)) { if (cru(a) !== cru(b)) { const f = () => { for (const x of a) x.remove(); v.append(...b); }; if (n.dataset.seco != null) f(); else trocar(v, f); } return; }
  casar(v, b);
}
function casar(p, novos) {
  const velhos = vivos(p), fila = {}, g = p.isConnected && grade(p); for (const v of velhos) (fila[chave(v)] ||= []).push(v);
  const pares = novos.map(n => (fila[chave(n)] || []).shift() || null), sobra = velhos.filter(v => !pares.includes(v)), entram = [];
  const por = () => {
    if (g) { const o = p.getBoundingClientRect(), l = sobra.map(e => { const q = e.getBoundingClientRect(); return [e, q.left - o.left, q.top - o.top, q.width, q.height]; }); for (const e of sobra) if (e._fl) { e._fl.cancel(); e._fl = null; } for (const [e, x, y, w, h] of l) Object.assign(e.style, { position: 'absolute', left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px', margin: '0' }); }
    for (const e of sobra) if (e.nodeType === 3) e.remove(); else { despedir(e); sair(e, () => e.remove()); }
    let ref = null; for (let i = novos.length - 1; i >= 0; i--) {
      const e = pares[i] || novos[i]; let s = e.nextSibling; while (s && (s._sai || s._fixo)) s = s.nextSibling;
      if (e.parentNode !== p || s !== ref) p.insertBefore(e, ref); if (!pares[i] && e.nodeType === 1) entram.unshift(e); ref = e;
    }
  };
  if (g && (sobra.length || pares.includes(null))) deslizar(p, por); else por();
  pares.forEach((v, i) => { if (v && v.nodeType === 1) vestir(v, novos[i]); else if (v && v.data !== novos[i].data) v.data = novos[i].data; });
  if (p.isConnected) entram.forEach((e, i) => entrar(e, Math.min(i, 14) * (g ? 16 : 40)));
}

/* o marcador desliza de um item para o outro: a linha das abas, o anel do dia, a ficha do período */
function guiar(raiz = document) {
  for (const c of raiz.querySelectorAll('[data-guia]')) {
    if (!c.offsetWidth) continue; const alvo = c.querySelector(c.dataset.guia); let g = c._g, nasce = false;
    if (!g) { if (!alvo) continue; g = c._g = document.createElement('i'); g.className = 'guia'; g._fixo = true; g.setAttribute('aria-hidden', 'true'); c.prepend(g); nasce = true; }
    if (!alvo) { g.classList.add('fora'); continue; } if (g.classList.contains('fora')) nasce = true;
    if (nasce) g.style.transition = 'none'; Object.assign(g.style, { transform: `translate(${alvo.offsetLeft}px,${alvo.offsetTop}px)`, width: alvo.offsetWidth + 'px', height: alvo.offsetHeight + 'px' });
    if (nasce) { void g.offsetWidth; g.style.transition = ''; } g.classList.remove('fora');
  }
}

/* ---------- troca de tela: a antiga vai embora por um lado, a nova chega em cascata pelo outro ---------- */
function chegar(nos, de) { nos.flatMap(n => n.matches('.palco,.lado,.metas,.pote') ? [...n.children] : [n]).filter(e => e.getBoundingClientRect && e.getBoundingClientRect().top < innerHeight + 200).forEach((e, i) => mover(e, [{ opacity: 0, transform: de }, { opacity: 1, offset: .45 }, { opacity: 1, transform: 'none' }], { ms: 540, curva: MOLA, espera: Math.min(i, 9) * 34 })); }
function mudarTela(raiz, novos, rumo) { // rumo: 1 direita, -1 esquerda, 2 para dentro, -2 para fora
  const ehNav = n => n.nodeName === 'NAV', velhos = vivos(raiz), nav = velhos.find(ehNav), navN = novos.find(ehNav), r = raiz.getBoundingClientRect();
  const g = document.createElement('div'); g.className = 'app fantasma'; Object.assign(g.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', transformOrigin: `50% ${innerHeight / 2 - r.top}px` });
  for (const n of [...raiz.childNodes]) if (!ehNav(n)) g.append(n); document.body.append(despedir(g)); scrollTo(0, 0);
  const some = Math.abs(rumo) === 1 ? `translateX(${rumo * -26}%) scale(.86)` : `scale(${rumo > 0 ? 1.12 : .7})`, vem = Math.abs(rumo) === 1 ? `translateX(${rumo * 46}px) scale(.82)` : `scale(${rumo > 0 ? .5 : 1.12})`;
  depois(mover(g, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: some }], { ms: 260, curva: SAI, fica: true }), () => g.remove());
  const corpo = novos.filter(n => !ehNav(n)); if (nav) nav.before(...corpo); else raiz.append(...corpo); chegar(corpo, vem);
  if (nav && navN) vestir(nav, navN); else if (navN) { raiz.append(navN); mover(navN, [{ opacity: 0, transform: 'translateY(100%)' }, { opacity: 1, transform: 'none' }], { ms: 460, espera: 120 }); }
  else if (nav) { despedir(nav); depois(mover(nav, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(100%)' }], { ms: 260, curva: SAI, fica: true }), () => nav.remove()); }
}

/* ---------- a festa fica para os momentos raros ---------- */
const entreN = (a, b) => a + Math.random() * (b - a);
function festa(quantos, criar, quadros, ms, espera = () => 0) {
  if (POUCO.matches || document.visibilityState !== 'visible') return; const c = document.createElement('div'); c.className = 'festa'; c.setAttribute('aria-hidden', 'true'); document.body.append(c);
  Promise.all([...Array(quantos).keys()].map(i => { const e = criar(i); c.append(e); return e.animate(quadros(i), { duration: ms(), delay: espera(i), easing: 'linear', fill: 'both' }).finished; })).then(() => c.remove(), () => c.remove());
}
function respingar(alvo) {
  const r = alvo.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, cor = ['#FF9F2E', '#D93A55', '#FFC25C', '#FFE9BF'];
  festa(18, i => { const e = document.createElement('i'), t = entreN(8, 18); Object.assign(e.style, { left: x - t / 2 + 'px', top: y - t / 2 + 'px', width: t + 'px', height: t + 'px', background: cor[i % 4] }); return e; },
    i => { const a = i / 18 * 2 * Math.PI + entreN(-.2, .2), d = r.width * entreN(.55, .95), dx = Math.cos(a) * d, dy = Math.sin(a) * d; return [{ transform: 'scale(0)', easing: 'cubic-bezier(.1,.8,.4,1)' }, { transform: `translate(${dx}px,${dy}px) scale(1)`, offset: .45, easing: 'cubic-bezier(.5,0,.9,.6)' }, { transform: `translate(${dx * 1.15}px,${dy + 130}px) scale(0)` }]; }, () => entreN(800, 1150), () => 420);
}
function chover() {
  festa(26, () => { const e = fruta(1, 1), t = entreN(26, 58); Object.assign(e.style, { left: entreN(-4, 96) + 'vw', top: '-70px', width: t + 'px' }); return e; },
    () => { const g = entreN(-540, 540), x = entreN(-60, 60); return [{ transform: 'rotate(0) scale(.4)' }, { transform: `translate(${x}px,${innerHeight * .5}px) rotate(${g / 2}deg) scale(1)`, offset: .5 }, { transform: `translate(${x * .4}px,${innerHeight + 140}px) rotate(${g}deg) scale(1)` }]; }, () => entreN(1900, 2900), () => entreN(0, 900));
}

/* o teclado do celular: a janela desliza para o meio do espaço que sobrou */
if (window.visualViewport) { const vv = visualViewport, f = () => { const t = innerHeight - vv.height * vv.scale > 120 && vv.scale < 1.05, r = document.documentElement.style; r.setProperty('--vt', t ? Math.max(0, vv.offsetTop) + 'px' : '0px'); r.setProperty('--vb', t ? Math.max(0, innerHeight - vv.offsetTop - vv.height) + 'px' : '0px'); }; vv.addEventListener('resize', f); vv.addEventListener('scroll', f); }
