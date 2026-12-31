/* Metade da Laranja · as metas do casal: um contador só, que qualquer um dos dois alimenta.
   Cada celular grava só o próprio campo (ma ou mb); a tela junta os dois, e vale a mudança mais recente de cada meta e de cada
   lançamento. Assim ninguém passa por cima do outro, nem sem internet. Trocar de desafio não mexe aqui. */
'use strict';
const IDEIAS = [['ir ao cinema', 12], ['conhecer um lugar novo', 6], ['cozinhar uma receita nova', 24], ['sair só nós dois', 24], ['treinar junto', 50], ['visitar a família', 12]];
const LIMITE_VEZES = 366, ID = /^[a-z0-9]{6,12}$/;
const novoId = () => [...crypto.getRandomValues(new Uint8Array(9))].map(b => (b % 36).toString(36)).join('');
const lancou = l => l === 'b' ? 'b' : 'a';
function limparMetas(o) {
  o = o && typeof o === 'object' ? o : {}; const r = { g: {}, r: {}, n: {} };
  for (const [id, m] of Object.entries(o.g || {}).slice(0, 200)) if (ID.test(id) && m) { if (m.x) r.g[id] = { x: 1, t: T(m.t) }; else if (DATA.test(m.i) && DATA.test(m.f) && m.i <= m.f) r.g[id] = { s: S(m.s, 50) || 'Meta', n: Math.max(1, Math.min(LIMITE_VEZES, Math.round(m.n) || 1)), i: m.i, f: m.f, k: Math.max(0, Math.min(LIMITE_VEZES, Math.round(m.k) || 0)), pm: S(m.pm, 50), pf: S(m.pf, 50), u: [1, 2, 3].includes(m.u) ? m.u : 0, w: m.w ? 1 : 0, t: T(m.t) }; }
  for (const [id, m] of Object.entries(o.r || {}).slice(0, 3000)) if (ID.test(id) && m) { if (m.x) r.r[id] = { x: 1, t: T(m.t) }; else if (ID.test(m.g) && DATA.test(m.d)) { r.r[id] = { g: m.g, d: m.d, l: lancou(m.l), s: S(m.s, 60), t: T(m.t) }; if (m.o) r.r[id].o = 1; if (ID.test(m.j)) r.r[id].j = m.j; if (ID.test(m.p)) r.r[id].p = m.p; } }
  for (const [id, m] of Object.entries(o.n || {}).slice(0, 3000)) if (ID.test(id) && m && m.v >= 1 && m.v <= 5) r.n[id] = { v: Math.round(m.v), t: T(m.t) };
  limparPote(o, r); return r;
}
function juntarMetas(x, y) {
  x = limparMetas(x); y = limparMetas(y); const r = { g: { ...x.g }, r: { ...x.r }, n: { ...x.n }, i: { ...x.i }, e: { ...x.e }, z: { ...x.z } };
  for (const k of ['g', 'r', 'n', 'i', 'e', 'z']) for (const id in y[k]) if (!r[k][id] || y[k][id].t > r[k][id].t) r[k][id] = y[k][id]; return r;
}
/* o que os dois veem */
function metas() {
  const j = juntarMetas(est.ma, est.mb), l = Object.entries(j.g).filter(([, m]) => !m.x).map(([id, m]) => ({ id, ...m, feitos: [] })), por = Object.fromEntries(l.map(m => [m.id, m]));
  for (const [id, r] of Object.entries(j.r)) if (!r.x && por[r.g]) por[r.g].feitos.push({ id, ...r });
  for (const m of l) m.feitos.sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : a.t - b.t);
  return l.sort((a, b) => (a.f < hoje()) - (b.f < hoje()) || (a.f < b.f ? -1 : a.f > b.f ? 1 : a.s < b.s ? -1 : 1));
}
/* a nota é de cada um e mora no campo de quem deu; j é o lançamento que foi juntado a este */
const nota = (l, x) => { const n = (est['m' + l] || {}).n || {}, v = n[x.id] || n[x.j]; return v ? v.v : 0; };
function anotar(k, id, v) { const c = 'm' + est.lado, m = limparMetas(est[c]); m[k][id] = { ...v, t: Math.max(APP.agora(), ((juntarMetas(est.ma, est.mb)[k][id] || {}).t || 0) + 1) }; for (const q of ['r', 'i']) for (const r in m[q]) if ((m.g[m[q][r].g] || {}).x) delete m[q][r]; est[c] = m; sujar(c); }

const diaMes = s => data(s).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' }) + (s.slice(0, 4) === hoje().slice(0, 4) ? '' : ' de ' + s.slice(0, 4));
function prazo(m) {
  const h = hoje(); if (m.feitos.length >= m.n) return 'Meta cumprida. Essa é de vocês.';
  return h < m.i ? (h === mais(m.i, -1) ? 'Começa amanhã.' : `Começa em ${diaMes(m.i)}.`) : h > m.f ? `O prazo acabou em ${diaMes(m.f)}.` : `Até ${diaMes(m.f)}.`;
}
/* os prêmios combinados: o do meio e o do fim; u guarda os que o casal já aproveitou (1 = meio, 2 = fim) */
const premios = m => [m.pm && m.k && m.k < m.n && { b: 1, em: m.k, t: m.pm }, m.pf && { b: 2, em: m.n, t: m.pf }].filter(Boolean).map(p => ({ ...p, ganho: m.feitos.length >= p.em, usado: !!(m.u & p.b) }));
const metaPura = m => { const { id, feitos, ...v } = m; return v; };
/* um de cada lado, no mesmo dia: pode ser a mesma vez lançada em dobro */
const emDobro = m => { for (let i = 0; i < m.feitos.length; i++) for (let j = i + 1; j < m.feitos.length && m.feitos[j].d === m.feitos[i].d; j++) { const x = m.feitos[i], y = m.feitos[j]; if (x.l !== y.l && !x.o && !y.o) return [x, y]; } return null; };

/* ---------- tela ---------- */
function abas(qual) {
  return el('nav.abas', { 'aria-label': 'Partes do app' }, [['desafio', 'Desafio'], ['metas', 'Metas']].map(([k, t]) => el('button', { type: 'button', 'data-k': 'aba-' + k, 'aria-current': qual === k ? 'page' : null, onclick: () => { aba = k; foco = ''; verPote = ''; pintar(); scrollTo(0, 0); } }, t)));
}
function frutas(m) {
  if (m.n > 60) { const b = el('div.barra', { 'aria-hidden': 'true' }, el('i')); b.firstChild.style.width = Math.min(100, m.feitos.length / m.n * 100) + '%'; return b; }
  const c = el('div.caixote.frutas', { 'aria-hidden': 'true' }, [...Array(Math.max(m.n, m.feitos.length)).keys()].map(i => el('div' + (m.pm && m.k === i + 1 ? '.premio' : ''), {}, m.feitos[i] ? fruta(1, 1) : fruta())));
  c.style.setProperty('--col', m.n <= 12 ? 6 : m.n <= 28 ? 7 : 10); return c;
}
function cartaoMeta(m) {
  const h = hoje(), D = emDobro(m), pode = h >= m.i;
  return el('article.meta', {}, el('header', {}, el('h2', {}, maiuscula(m.s)), el('p.conta', {}, el('b', {}, String(m.feitos.length)), ` de ${m.n}`)), frutas(m), el('p', {}, prazo(m)),
    premios(m).map(p => p.ganho && !p.usado ? el('div.faixa', {}, el('p', {}, el('b', {}, `Prêmio da ${p.em}ª vez: `), `${p.t}. É de vocês.`), el('button.leve', { type: 'button', 'data-k': 'usei' + p.b + m.id, onclick: () => anotar('g', m.id, { ...metaPura(m), u: m.u | p.b }) }, 'Já aproveitamos')) : el('p.sub', {}, `Na ${p.em}ª vez: ${p.t}${p.usado ? ', já aproveitado' : ''}.`)),
    D && el('div.faixa', {}, el('p', {}, `Vocês dois lançaram em ${diaMes(D[0].d)}. Foi a mesma vez?`), el('div.fichas', {},
      el('button', { type: 'button', 'data-k': 'mesma' + m.id, onclick: () => { const [x, y] = D, p = x.p || y.p ? { p: x.p || y.p } : {}; if (y.s && x.s !== y.s) anotar('r', x.id, { ...so(x), ...p, s: (x.s ? x.s + ' / ' : '') + y.s, o: 1, j: y.id }); else anotar('r', x.id, { ...so(x), ...p, o: 1, j: y.id }); anotar('r', y.id, { x: 1 }); } }, 'Foi, conte uma'), el('button', { type: 'button', 'data-k': 'duas' + m.id, onclick: () => anotar('r', D[1].id, { ...so(D[1]), o: 1 }) }, 'Foram duas'))),
    !acabou(m) && proxima(m),
    el('div.par', {}, pode && el('button.fiz', { type: 'button', 'data-k': 'fiz' + m.id, onclick: () => janelaLancar(m.id) }, 'Fizemos'), !acabou(m) && el('button', { type: 'button', 'data-k': 'vez' + m.id, onclick: () => { verPote = m.id; pintar(); scrollTo(0, 0); } }, vez(m) === est.lado ? 'Sua vez de escolher' : `Vez de ${nome(vez(m))}`)),
    el('button.leve', { type: 'button', 'data-k': 'ver' + m.id, onclick: () => janelaMeta(m.id) }, m.feitos.length ? (acabou(m) ? 'Ver a retrospectiva' : 'Ver as lembranças') : 'Mudar a meta'));
}
const acabou = m => m.feitos.length >= m.n || hoje() > m.f;
const so = r => { const { id, ...v } = r; return v; };
function telaMetas() {
  const l = metas();
  return [el('div.metas', {}, topo('Metas de vocês'), !l.length && el('p.sub', {}, 'Uma meta é dos dois: um contador só, e qualquer um lança. Ela não some quando o desafio muda.'),
    el('div.grade', {}, l.map(cartaoMeta)), el(l.length ? 'button.medio' : 'button.forte', { type: 'button', 'data-k': 'nova', onclick: () => janelaNova() }, 'Nova meta')), abas('metas')];
}
/* na tela do desafio, uma linha leva às metas */
function lembrete() {
  const h = hoje(), m = metas().find(m => m.feitos.length < m.n && h >= m.i && h <= m.f); if (!m) return null;
  return el('button.lembrete', { type: 'button', 'data-k': 'lembrete', onclick: () => { aba = 'metas'; pintar(); scrollTo(0, 0); } }, `${maiuscula(m.s)}: ${m.feitos.length} de ${m.n}.`);
}

/* ---------- janelas ---------- */
const prazos = () => {
  const h = hoje(), a = +h.slice(0, 4), fimMes = iso(new Date(a, +h.slice(5, 7), 0, 12)), p = [[a + '', h, a + '-12-31'], [a + 1 + '', a + 1 + '-01-01', a + 1 + '-12-31'], ['este mês', h, fimMes], ['3 meses', h, mais(h, 90)], ['6 meses', h, mais(h, 181)]];
  return h.slice(5, 7) === '12' ? [p[1], ...p.filter(x => x !== p[1])] : p;
};
function janelaNova(id) {
  const m = id && metas().find(x => x.id === id), P = prazos().map(([t, i, f]) => ['Em ' + t, i, f]); if (m) P.unshift([`Até ${diaMes(m.f)}`, m.i, m.f]);
  const quando = el('select', { id: 'm-prazo', 'aria-label': 'Prazo' }, P.map(([t], i) => el('option', { value: String(i) }, t)));
  const oque = el('input', { id: 'm-oque', 'aria-label': 'A meta', placeholder: 'ir ao cinema', maxlength: '50', autocomplete: 'off', autocapitalize: 'none', value: m ? m.s : '' }), vezes = el('input', { id: 'm-vezes', 'aria-label': 'Quantas vezes', inputmode: 'numeric', placeholder: '12', maxlength: '3', autocomplete: 'off', value: m ? String(m.n) : '', oninput: () => meiar() });
  const premio = (id, rotulo, dica, v) => el('input', { id, 'aria-label': rotulo, placeholder: dica, maxlength: '50', autocomplete: 'off', autocapitalize: 'none', value: v || '' });
  const meio = premio('m-meio', 'Prêmio do meio do caminho', 'uma pizza no sofá', m && m.pm), fim = premio('m-fim', 'Prêmio do fim', 'uma viagem curta', m && m.pf);
  let mexeu = !!(m && m.k); const qual = el('input', { id: 'm-k', 'aria-label': 'Em qual vez vem o prêmio do meio', inputmode: 'numeric', placeholder: '6', maxlength: '3', autocomplete: 'off', value: m && m.k ? String(m.k) : '', oninput: () => { mexeu = true; } });
  const linhaMeio = el('p'), meiar = () => { const n = +vezes.value || 12; if (!mexeu) qual.value = n > 1 ? Math.ceil(n / 2) : ''; linhaMeio.hidden = n < 2; };
  linhaMeio.append('Na vez ', qual, ' a gente ganha ', meio); meiar();
  const d = janela(m ? 'Mudar a meta' : 'Nova meta', el('form.frase', { novalidate: true, onsubmit: e => {
    e.preventDefault(); const s = oque.value.trim(), n = /^\d+$/.test(vezes.value.trim()) ? +vezes.value : 0;
    if (!s) { avisar('Falta dizer qual é a meta.'); oque.focus(); return; } if (n < 1 || n > LIMITE_VEZES) { avisar(`Quantas vezes? Use um número de 1 a ${LIMITE_VEZES}.`); vezes.focus(); return; }
    const pm = n > 1 ? meio.value.trim() : '', k = n > 1 ? Math.round(+qual.value) || 0 : 0; if (pm && (k < 1 || k >= n)) { avisar(`O prêmio do meio vem entre a 1ª e a ${n - 1}ª vez.`); qual.focus(); return; }
    const [, i, f] = P[+quando.value]; d.close(); anotar('g', id || novoId(), { s, n, i, f, k: pm ? k : 0, pm, pf: fim.value.trim(), u: m ? m.u : 0, w: m ? m.w : 0 }); avisar(m ? 'Meta mudada para os dois.' : 'Meta criada para os dois.');
  } }, el('p', {}, quando, ' a gente vai ', oque, ' ', vezes, ' vezes'),
    !m && el('div.fichas.ideias', { role: 'group', 'aria-label': 'Ideias' }, IDEIAS.map(([s, n]) => el('button', { type: 'button', onclick: () => { oque.value = s; vezes.value = n; meiar(); } }, `${s}, ${n}`))),
    linhaMeio, el('p', {}, 'E, no fim, ', fim), el('button.forte', { type: 'submit' }, m ? 'Salvar' : 'Criar a meta')));
}
function botoesNota(v, ao) { return el('div.notas', { role: 'group', 'aria-label': 'Sua nota, de 1 a 5' }, [1, 2, 3, 4, 5].map(n => el('button', { type: 'button', 'aria-pressed': String(v === n), onclick: () => ao(n) }, String(n)))); }
function janelaLancar(id) {
  const m = metas().find(x => x.id === id); if (!m) return; const ideia = pote(m).escolhida, h = hoje(), teto = h < m.f ? h : m.f, o = outro(est.lado);
  const dia = el('input', { type: 'date', id: 'l-dia', value: teto, min: m.i, max: teto }), frase = el('input', { id: 'l-frase', placeholder: 'o que vocês viram, onde foi, quem riu mais', maxlength: '60', autocomplete: 'off', value: ideia ? ideia.s : '' }), aviso = el('p.nota', { role: 'status', hidden: true }), bt = el('button.forte', { type: 'submit' }, 'Lançar');
  let ciente = '', minha = 0; const tira = el('div'), notar = () => tira.replaceChildren(botoesNota(minha, v => { minha = v; notar(); })); notar(); const igual = () => { const n = metas().find(x => x.id === id); return n && n.feitos.find(r => r.d === dia.value); };
  dia.addEventListener('change', () => { ciente = ''; aviso.hidden = true; bt.textContent = 'Lançar'; });
  const d = janela(maiuscula(m.s), el('form.lancar', { novalidate: true, onsubmit: e => {
    e.preventDefault(); if (!DATA.test(dia.value) || dia.value < m.i || dia.value > teto) { avisar(`Escolha um dia entre ${diaMes(m.i)} e ${diaMes(teto)}.`); return; }
    const ja = igual(); if (ja && ciente !== dia.value) { ciente = dia.value; aviso.textContent = `${ja.l === est.lado ? 'Você' : nome(o)} já lançou em ${diaMes(ja.d)}${ja.s ? `: “${ja.s}”` : ''}. Se foi outra vez, lance mesmo assim.`; aviso.hidden = false; bt.textContent = 'Foi outra, lançar'; return; }
    const rid = novoId(); d.close(); anotar('r', rid, { g: id, d: dia.value, l: est.lado, s: frase.value.trim(), ...(ideia && frase.value.toLowerCase().includes(ideia.s.toLowerCase()) ? { p: ideia.id } : {}), ...(ja ? { o: 1 } : {}) }); if (minha) anotar('n', rid, { v: minha }); const n = metas().find(x => x.id === id), g = premios(n).find(p => p.em === n.feitos.length); avisar(g ? `${n.feitos.length} de ${n.n}. Prêmio: ${g.t}!` : n.feitos.length === n.n ? 'Meta cumprida!' : `${n.feitos.length} de ${n.n}.`);
  } }, el('label', {}, 'Quando foi', dia), el('label', {}, 'Para lembrar depois', frase), el('div', {}, el('p.rot', {}, 'Sua nota'), tira), aviso, bt));
}
function janelaMeta(id) {
  const m = metas().find(x => x.id === id); if (!m) return;
  const lista = el('ul.lembrancas'), l = est.lado, o = outro(l); let aberta = '';
  const encher = () => { const n = metas().find(x => x.id === id); lista.replaceChildren(...[...(n ? n.feitos : [])].reverse().map(r => {
    const a = nota(l, r), b = nota(o, r), notas = [a && `Você deu ${a}`, b && `${nome(o)} deu ${b}`].filter(Boolean).join(', ');
    return el('li', {}, el('div', {}, el('b', {}, diaMes(r.d)), r.s && el('span', {}, r.s), notas && el('span', {}, notas + '.'), el('span.nota', {}, `Quem lançou: ${r.l === l ? 'você' : nome(r.l)}`)),
      el('div.acoes', {}, el('button.leve', { type: 'button', 'aria-label': `Nota de ${diaMes(r.d)}`, 'aria-expanded': String(aberta === r.id), onclick: () => { aberta = aberta === r.id ? '' : r.id; encher(); } }, a ? 'Mudar nota' : 'Dar nota'), el('button.leve', { type: 'button', 'aria-label': `Tirar o lançamento de ${diaMes(r.d)}`, onclick: () => { anotar('r', r.id, { x: 1 }); encher(); avisar('Lançamento tirado.', 'Desfazer', () => { anotar('r', r.id, so(r)); if (lista.isConnected) encher(); }); } }, 'Tirar')),
      aberta === r.id && botoesNota(a, v => { anotar('n', r.id, { v }); aberta = ''; encher(); }));
  })); };
  encher();
  const d = janela(maiuscula(m.s), acabou(m) && m.feitos.length > 0 && retrospectiva(m), m.feitos.length ? lista : el('p', {}, 'A primeira lembrança aparece aqui.'), el('button.medio', { type: 'button', onclick: () => { d.close(); janelaNova(id); } }, 'Mudar a meta'),
    el('button.medio', { type: 'button', onclick: () => { d.close(); const c = janela('Apagar a meta?', el('p', {}, `“${maiuscula(m.s)}” e as lembranças dela somem dos dois celulares. Não tem volta.`), el('button.perigo', { type: 'button', onclick: () => { c.close(); anotar('g', id, { x: 1 }); avisar('Meta apagada.'); } }, 'Apagar para os dois')); } }, 'Apagar a meta'));
}
/* no fim da meta ou do prazo, o resumo do que os dois viveram */
function retrospectiva(m) {
  const f = m.feitos, conta = l => f.filter(r => r.l === l).length, soma = r => nota('a', r) + nota('b', r), dadas = f.filter(r => nota('a', r) && nota('b', r)), melhor = dadas.reduce((x, r) => !x || soma(r) > soma(x) ? r : x, null), brigou = dadas.reduce((x, r) => { const k = r => Math.abs(nota('a', r) - nota('b', r)); return k(r) >= 2 && (!x || k(r) > k(x)) ? r : x; }, null);
  const cita = r => `${r.s ? `“${r.s}”, em ` : 'o dia '}${diaMes(r.d)}`;
  return el('div.retro', {}, el('p', {}, el('b', {}, `${f.length} de ${m.n}. `), f.length > 1 ? `Da primeira, em ${diaMes(f[0].d)}, à última, em ${diaMes(f[f.length - 1].d)}.` : `Foi em ${diaMes(f[0].d)}.`),
    melhor && el('p', {}, `A preferida dos dois: ${cita(melhor)}.`), brigou && brigou !== melhor && el('p', {}, `A que mais dividiu vocês: ${cita(brigou)}.`), el('p', {}, `${nome('a')} lançou ${conta('a')}, ${nome('b')} lançou ${conta('b')}.`));
}
