/* Metade da Laranja · as metas do casal: um contador só, que qualquer um dos dois alimenta.
   Cada celular grava só o próprio campo (ma ou mb); a tela junta os dois, e vale a mudança mais recente de cada meta e de cada
   lançamento. Assim ninguém passa por cima do outro, nem sem internet. Trocar de desafio não mexe aqui. */
'use strict';
const IDEIAS = [['ir ao cinema', 12], ['conhecer um lugar novo', 6], ['cozinhar uma receita nova', 24], ['sair só nós dois', 24], ['treinar junto', 50], ['visitar a família', 12]];
const LIMITE_VEZES = 366, ID = /^[a-z0-9]{6,12}$/;
const novoId = () => [...crypto.getRandomValues(new Uint8Array(9))].map(b => (b % 36).toString(36)).join('');
const lancou = l => l === 'b' ? 'b' : 'a';
function limparMetas(o) {
  o = o && typeof o === 'object' ? o : {}; const r = { g: {}, r: {} };
  for (const [id, m] of Object.entries(o.g || {}).slice(0, 200)) if (ID.test(id) && m) { if (m.x) r.g[id] = { x: 1, t: T(m.t) }; else if (DATA.test(m.i) && DATA.test(m.f) && m.i <= m.f) r.g[id] = { s: S(m.s, 50) || 'Meta', n: Math.max(1, Math.min(LIMITE_VEZES, Math.round(m.n) || 1)), i: m.i, f: m.f, t: T(m.t) }; }
  for (const [id, m] of Object.entries(o.r || {}).slice(0, 3000)) if (ID.test(id) && m) { if (m.x) r.r[id] = { x: 1, t: T(m.t) }; else if (ID.test(m.g) && DATA.test(m.d)) { r.r[id] = { g: m.g, d: m.d, l: lancou(m.l), s: S(m.s, 60), t: T(m.t) }; if (m.o) r.r[id].o = 1; } }
  return r;
}
function juntarMetas(x, y) {
  x = limparMetas(x); y = limparMetas(y); const r = { g: { ...x.g }, r: { ...x.r } };
  for (const k of ['g', 'r']) for (const id in y[k]) if (!r[k][id] || y[k][id].t > r[k][id].t) r[k][id] = y[k][id]; return r;
}
/* o que os dois veem */
function metas() {
  const j = juntarMetas(est.ma, est.mb), l = Object.entries(j.g).filter(([, m]) => !m.x).map(([id, m]) => ({ id, ...m, feitos: [] })), por = Object.fromEntries(l.map(m => [m.id, m]));
  for (const [id, r] of Object.entries(j.r)) if (!r.x && por[r.g]) por[r.g].feitos.push({ id, ...r });
  for (const m of l) m.feitos.sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : a.t - b.t);
  return l.sort((a, b) => (a.f < hoje()) - (b.f < hoje()) || (vence(a) < vence(b) ? -1 : 1));
}
function anotar(k, id, v) { const c = 'm' + est.lado, m = limparMetas(est[c]); m[k][id] = { ...v, t: Math.max(APP.agora(), ((juntarMetas(est.ma, est.mb)[k][id] || {}).t || 0) + 1) }; for (const r in m.r) if ((m.g[m.r[r].g] || {}).x) delete m.r[r]; est[c] = m; sujar(c); }

/* ---------- ritmo: até quando vai a próxima ---------- */
const vence = m => mais(m.i, Math.max(0, Math.ceil((entre(m.i, m.f) + 1) * Math.min(m.n, m.feitos.length + 1) / m.n) - 1));
const diaMes = s => data(s).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' }) + (s.slice(0, 4) === hoje().slice(0, 4) ? '' : ' de ' + s.slice(0, 4));
function ritmo(m) {
  const h = hoje(), falta = m.n - m.feitos.length, v = vence(m);
  if (falta <= 0) return 'Meta cumprida. Essa é de vocês.';
  if (h < m.i) return h === mais(m.i, -1) ? 'Começa amanhã.' : `Começa em ${diaMes(m.i)}.`;
  if (h > m.f) return `O prazo acabou em ${diaMes(m.f)}.`;
  if (h <= v) return `No ritmo. A próxima vai até ${v === h ? 'hoje' : diaMes(v)}.`;
  const cada = Math.floor((entre(h, m.f) + 1) / falta), c = cada >= 14 ? `uma a cada ${Math.floor(cada / 7)} semanas` : cada > 1 ? `uma a cada ${cada} dias` : cada === 1 ? 'uma por dia' : 'mais de uma por dia';
  return `Atrasou um pouco. ${falta === 1 ? 'Falta 1' : 'Faltam ' + falta} até ${diaMes(m.f)}: ${falta === 1 ? 'ainda dá' : c}.`;
}
/* um de cada lado, no mesmo dia: pode ser a mesma vez lançada em dobro */
const emDobro = m => { for (let i = 0; i < m.feitos.length; i++) for (let j = i + 1; j < m.feitos.length && m.feitos[j].d === m.feitos[i].d; j++) { const x = m.feitos[i], y = m.feitos[j]; if (x.l !== y.l && !x.o && !y.o) return [x, y]; } return null; };

/* ---------- tela ---------- */
function abas(qual) {
  return el('nav.abas', { 'aria-label': 'Partes do app' }, [['desafio', 'Desafio'], ['metas', 'Metas']].map(([k, t]) => el('button', { type: 'button', 'data-k': 'aba-' + k, 'aria-current': qual === k ? 'page' : null, onclick: () => { aba = k; foco = ''; pintar(); scrollTo(0, 0); } }, t)));
}
function frutas(m) {
  if (m.n > 60) { const b = el('div.barra', { 'aria-hidden': 'true' }, el('i')); b.firstChild.style.width = Math.min(100, m.feitos.length / m.n * 100) + '%'; return b; }
  return el('div.frutas', { 'aria-hidden': 'true' }, [...Array(Math.max(m.n, m.feitos.length)).keys()].map(i => el('i' + (m.feitos[i] ? '.f-' + m.feitos[i].l : ''))));
}
function cartaoMeta(m) {
  const h = hoje(), D = emDobro(m), pode = h >= m.i;
  return el('article.meta', {}, el('h2', {}, maiuscula(m.s)), el('p.conta', {}, el('b', {}, String(m.feitos.length)), ` de ${m.n}`), frutas(m), el('p', {}, ritmo(m)),
    D && el('div.faixa', {}, el('p', {}, `Vocês dois lançaram em ${diaMes(D[0].d)}. Foi a mesma vez?`), el('div.fichas', {},
      el('button', { type: 'button', 'data-k': 'mesma' + m.id, onclick: () => { const [x, y] = D; if (y.s && x.s !== y.s) anotar('r', x.id, { ...so(x), s: (x.s ? x.s + ' / ' : '') + y.s, o: 1 }); anotar('r', y.id, { x: 1 }); } }, 'Foi, conte uma'), el('button', { type: 'button', 'data-k': 'duas' + m.id, onclick: () => anotar('r', D[1].id, { ...so(D[1]), o: 1 }) }, 'Foram duas'))),
    pode && el('button.forte', { type: 'button', 'data-k': 'fiz' + m.id, onclick: () => janelaLancar(m.id) }, 'Fizemos'),
    el('button.leve', { type: 'button', 'data-k': 'ver' + m.id, onclick: () => janelaMeta(m.id) }, m.feitos.length ? 'Ver as lembranças' : 'Mudar a meta'));
}
const so = r => { const { id, ...v } = r; return v; };
function telaMetas() {
  const l = metas();
  return [abas('metas'), el('div.metas', {}, topo('Metas de vocês'), !l.length && el('p.sub', {}, 'Uma meta é dos dois: um contador só, e qualquer um lança. Ela não some quando o desafio muda.'),
    el('div.grade', {}, l.map(cartaoMeta)), el(l.length ? 'button.medio' : 'button.forte', { type: 'button', 'data-k': 'nova', onclick: () => janelaNova() }, 'Nova meta'))];
}
/* na tela do desafio, uma linha lembra a meta que vence primeiro */
function lembrete() {
  const h = hoje(), m = metas().find(m => m.feitos.length < m.n && h >= m.i && h <= m.f); if (!m) return null;
  return el('button.lembrete', { type: 'button', 'data-k': 'lembrete', onclick: () => { aba = 'metas'; pintar(); scrollTo(0, 0); } }, `${maiuscula(m.s)}: ${m.feitos.length} de ${m.n}. ${h <= vence(m) ? 'A próxima vai até ' + (vence(m) === h ? 'hoje' : diaMes(vence(m))) : 'Hora de marcar a próxima'}.`);
}

/* ---------- janelas ---------- */
const prazos = () => {
  const h = hoje(), a = +h.slice(0, 4), fimMes = iso(new Date(a, +h.slice(5, 7), 0, 12)), p = [[a + '', h, a + '-12-31'], [a + 1 + '', a + 1 + '-01-01', a + 1 + '-12-31'], ['este mês', h, fimMes], ['3 meses', h, mais(h, 90)], ['6 meses', h, mais(h, 181)]];
  return h.slice(5, 7) === '12' ? [p[1], ...p.filter(x => x !== p[1])] : p;
};
function janelaNova(id) {
  const m = id && metas().find(x => x.id === id), P = prazos().map(([t, i, f]) => ['Em ' + t, i, f]); if (m) P.unshift([`Até ${diaMes(m.f)}`, m.i, m.f]);
  const quando = el('select', { id: 'm-prazo', 'aria-label': 'Prazo' }, P.map(([t], i) => el('option', { value: String(i) }, t)));
  const oque = el('input', { id: 'm-oque', 'aria-label': 'A meta', placeholder: 'ir ao cinema', maxlength: '50', autocomplete: 'off', autocapitalize: 'none', value: m ? m.s : '' }), vezes = el('input', { id: 'm-vezes', 'aria-label': 'Quantas vezes', inputmode: 'numeric', placeholder: '12', maxlength: '3', autocomplete: 'off', value: m ? String(m.n) : '' });
  const d = janela(m ? 'Mudar a meta' : 'Nova meta', el('form.frase', { novalidate: true, onsubmit: e => {
    e.preventDefault(); const s = oque.value.trim(), n = /^\d+$/.test(vezes.value.trim()) ? +vezes.value : 0;
    if (!s) { avisar('Falta dizer qual é a meta.'); oque.focus(); return; } if (n < 1 || n > LIMITE_VEZES) { avisar(`Quantas vezes? Use um número de 1 a ${LIMITE_VEZES}.`); vezes.focus(); return; }
    const [, i, f] = P[+quando.value]; d.close(); anotar('g', id || novoId(), { s, n, i, f }); avisar(m ? 'Meta mudada para os dois.' : 'Meta criada para os dois.');
  } }, el('p', {}, quando, ' a gente vai ', oque, ' ', vezes, ' vezes'),
    !m && el('div.fichas.ideias', { role: 'group', 'aria-label': 'Ideias' }, IDEIAS.map(([s, n]) => el('button', { type: 'button', onclick: () => { oque.value = s; vezes.value = n; } }, `${s}, ${n}`))),
    el('button.forte', { type: 'submit' }, m ? 'Salvar' : 'Criar a meta')));
}
function janelaLancar(id) {
  const m = metas().find(x => x.id === id); if (!m) return; const h = hoje(), teto = h < m.f ? h : m.f, o = outro(est.lado);
  const dia = el('input', { type: 'date', id: 'l-dia', value: teto, min: m.i, max: teto }), frase = el('input', { id: 'l-frase', placeholder: 'o que vocês viram, onde foi, quem riu mais', maxlength: '60', autocomplete: 'off' }), aviso = el('p.nota', { role: 'status', hidden: true }), bt = el('button.forte', { type: 'submit' }, 'Lançar');
  let ciente = ''; const igual = () => { const n = metas().find(x => x.id === id); return n && n.feitos.find(r => r.d === dia.value); };
  dia.addEventListener('change', () => { ciente = ''; aviso.hidden = true; bt.textContent = 'Lançar'; });
  const d = janela(maiuscula(m.s), el('form.lancar', { novalidate: true, onsubmit: e => {
    e.preventDefault(); if (!DATA.test(dia.value) || dia.value < m.i || dia.value > teto) { avisar(`Escolha um dia entre ${diaMes(m.i)} e ${diaMes(teto)}.`); return; }
    const ja = igual(); if (ja && ciente !== dia.value) { ciente = dia.value; aviso.textContent = `${ja.l === est.lado ? 'Você' : nome(o)} já lançou em ${diaMes(ja.d)}${ja.s ? `: “${ja.s}”` : ''}. Se foi outra vez, lance mesmo assim.`; aviso.hidden = false; bt.textContent = 'Foi outra, lançar'; return; }
    d.close(); anotar('r', novoId(), { g: id, d: dia.value, l: est.lado, s: frase.value.trim(), ...(ja ? { o: 1 } : {}) }); const n = metas().find(x => x.id === id); avisar(n.feitos.length === n.n ? 'Meta cumprida!' : `${n.feitos.length} de ${n.n}.`);
  } }, el('label', {}, 'Quando foi', dia), el('label', {}, 'Para lembrar depois', frase), aviso, bt));
}
function janelaMeta(id) {
  const m = metas().find(x => x.id === id); if (!m) return;
  const lista = el('ul.lembrancas', {}, [...m.feitos].reverse().map(r => { const li = el('li', {}, el('div', {}, el('b', {}, diaMes(r.d)), r.s && el('span', {}, r.s), el('span.nota', {}, `Quem lançou: ${nome(r.l)}`)), el('button.leve', { type: 'button', 'aria-label': `Tirar o lançamento de ${diaMes(r.d)}`, onclick: () => { anotar('r', r.id, { x: 1 }); li.remove(); avisar('Lançamento tirado.'); } }, 'Tirar')); return li; }));
  const d = janela(maiuscula(m.s), m.feitos.length ? lista : el('p', {}, 'A primeira lembrança aparece aqui.'), el('button.medio', { type: 'button', onclick: () => { d.close(); janelaNova(id); } }, 'Mudar a meta'),
    el('button.medio', { type: 'button', onclick: () => { d.close(); const c = janela('Apagar a meta?', el('p', {}, `“${maiuscula(m.s)}” e as lembranças dela somem dos dois celulares. Não tem volta.`), el('button.perigo', { type: 'button', onclick: () => { c.close(); anotar('g', id, { x: 1 }); avisar('Meta apagada.'); } }, 'Apagar para os dois')); } }, 'Apagar a meta'));
}
