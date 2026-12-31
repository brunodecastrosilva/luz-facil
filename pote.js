/* Metade da Laranja · o pote de ideias e a vez de escolher, em cada meta.
   A vez sai da conta de lançamentos: um escolhe, o outro escolhe o seguinte. Tirar um lançamento devolve a vez e a ideia.
   Quem está na vez sorteia três ideias e fica com uma. As ideias do par ficam fechadas até saírem no sorteio. */
'use strict';
function limparPote(o, r) {
  r.i = {}; r.e = {}; r.z = {};
  for (const [id, m] of Object.entries(o.i || {}).slice(0, 600)) if (ID.test(id) && m) { if (m.x) r.i[id] = { x: 1, t: T(m.t) }; else if (ID.test(m.g) && S(m.s, 60)) r.i[id] = { g: m.g, s: S(m.s, 60), l: lancou(m.l), t: T(m.t) }; }
  for (const [id, m] of Object.entries(o.e || {}).slice(0, 200)) if (ID.test(id) && m && Array.isArray(m.o)) r.e[id] = { v: Math.max(0, Math.round(m.v) || 0), o: m.o.filter(x => typeof x === 'string' && ID.test(x)).slice(0, 3), c: typeof m.c === 'string' && ID.test(m.c) ? m.c : '', t: T(m.t) };
  for (const [id, m] of Object.entries(o.z || {}).slice(0, 200)) if (ID.test(id) && m) { if (m.x) r.z[id] = { x: 1, t: T(m.t) }; else if (ID.test(m.g) && ID.test(m.p) && /^\d{4}-\d{2}$/.test(m.m)) r.z[id] = { g: m.g, p: m.p, m: m.m, v: Math.max(0, Math.round(m.v) || 0), l: lancou(m.l), t: T(m.t) }; }
}
/* um veto por mês para cada um, somando todas as metas; a ideia vetada volta para o pote e fica fora só desta vez */
const mesDe = s => s.slice(0, 7), vetos = () => Object.values(juntarMetas(est.ma, est.mb).z).filter(z => !z.x);
const gastouVeto = l => vetos().some(z => z.l === l && z.m === mesDe(hoje()));
/* o pote como está agora: ideias que ainda não foram feitas, o sorteio desta vez e a escolhida */
function pote(m) {
  const j = juntarMetas(est.ma, est.mb), usadas = new Set(m.feitos.map(r => r.p).filter(Boolean)), l = Object.entries(j.i).filter(([id, i]) => !i.x && i.g === m.id && !usadas.has(id)).map(([id, i]) => ({ id, ...i })).sort((a, b) => a.t - b.t);
  const fora = Object.values(j.z).filter(z => !z.x && z.g === m.id && z.v === m.feitos.length), livres = l.filter(i => !fora.some(z => z.p === i.id));
  const e = j.e[m.id], vale = e && e.v === m.feitos.length, tres = vale ? e.o.map(id => livres.find(i => i.id === id)).filter(Boolean) : [];
  const u = fora.sort((a, b) => b.t - a.t)[0], vetada = u && l.find(i => i.id === u.p);
  return { l, livres, tres, vetada: vetada ? { ...vetada, por: u.l } : null, escolhida: tres.find(i => i.id === e.c) || null };
}
/* a primeira vez é sorteada pelo código da meta; w guarda se a vez foi passada */
const vez = m => ([...m.id].reduce((s, c) => s + c.charCodeAt(0), 0) + m.feitos.length + (m.w || 0)) % 2 ? 'b' : 'a';
function sortear(l) { // três, com pelo menos uma de cada um quando houver
  const acaso = v => { const r = [...v]; for (let i = r.length - 1; i > 0; i--) { const k = crypto.getRandomValues(new Uint32Array(1))[0] % (i + 1); [r[i], r[k]] = [r[k], r[i]]; } return r; };
  const v = acaso(l), a = v.find(i => i.l === 'a'), b = v.find(i => i.l === 'b'), base = [a, b].filter(Boolean); return acaso([...base, ...v.filter(i => !base.includes(i))].slice(0, 3));
}
function vetar(m, i) {
  const id = novoId(), v = { g: m.id, p: i.id, m: mesDe(hoje()), v: m.feitos.length, l: est.lado };
  anotar('z', id, v); avisar(`Vetado. ${nome(outro(est.lado))} escolhe outra.`, 'Desfazer', () => anotar('z', id, { x: 1 }));
}
const deQuem = i => i.l === est.lado ? 'ideia sua' : `ideia de ${nome(i.l)}`;
const proxima = m => { const e = pote(m).escolhida; return e && el('p', {}, 'Próxima: ', el('b', {}, e.s), `, ${deQuem(e)}.`); };
/* a tela da vez: três laranjas pela metade, a de quem teve a ideia */
function telaPote() {
  const m = verPote && metas().find(x => x.id === verPote); if (!m || acabou(m)) { verPote = ''; return null; }
  const P = pote(m), q = vez(m), minha = q === est.lado, N = nome(q), guardarE = (o, c) => anotar('e', m.id, { v: m.feitos.length, o, c });
  const titulo = topo(minha ? 'Sua vez de escolher' : `Vez de ${N} escolher`), corpo = [], item = i => [fruta(i.l === 'a' ? 1 : null, i.l === 'b' ? 1 : null), el('span', {}, el('b', {}, i.s), el('small', {}, deQuem(i)))];
  if (P.vetada && !P.escolhida) corpo.push(el('p', {}, `${P.vetada.por === est.lado ? 'Você vetou' : nome(P.vetada.por) + ' vetou'} “${P.vetada.s}”. A ideia volta para o pote e fica fora desta vez.`));
  if (P.escolhida) corpo.push(el('p', {}, 'A próxima é:'), el('ul.saidas', {}, el('li', {}, item(P.escolhida))), minha && P.tres.length > 1 && el('button.leve', { type: 'button', 'data-k': 'muda' + m.id, onclick: () => guardarE(P.tres.map(i => i.id), '') }, 'Mudar a escolha'), !minha && (gastouVeto(est.lado) ? el('p.nota', {}, 'Você já usou o seu veto deste mês.') : el('button.leve', { type: 'button', 'data-k': 'veta' + m.id, onclick: () => vetar(m, P.escolhida) }, 'Usar meu veto do mês')));
  else if (P.tres.length) corpo.push(el('p', {}, minha ? 'Saíram do pote. Fique com uma:' : `Saíram do pote. ${N} vai ficar com uma:`), minha ? el('div.saidas', {}, P.tres.map((i, k) => el('button', { type: 'button', 'data-k': 'saiu' + k + m.id, onclick: () => guardarE(P.tres.map(x => x.id), i.id) }, item(i)))) : el('ul.saidas', {}, P.tres.map(i => el('li', {}, item(i)))));
  else if (!P.l.length) corpo.push(el('p.sub', {}, 'O pote está vazio. Cada um põe as suas ideias, e o app sorteia três.'));
  else if (!P.livres.length) corpo.push(el('p.sub', {}, 'Só sobrou a ideia vetada. Ponha outra no pote.'));
  else if (minha) corpo.push(el('button.forte', { type: 'button', 'data-k': 'sorteia' + m.id, onclick: () => guardarE(sortear(P.livres).map(i => i.id), '') }, P.livres.length > 2 ? 'Sortear três do pote' : 'Sortear do pote'));
  else corpo.push(el('p.sub', {}, `${N} sorteia três ideias do pote e fica com uma.`));
  return [el('div.pote', {}, titulo, el('p.sub', {}, `${maiuscula(m.s)}, ${m.feitos.length + 1}ª vez.`), corpo, el('div.acoes', {}, el('button.leve', { type: 'button', 'data-k': 'pote' + m.id, onclick: () => janelaPote(m.id) }, P.l.length ? `Abrir o pote (${P.l.length})` : 'Abrir o pote'),
    minha && !P.escolhida && el('button.leve', { type: 'button', 'data-k': 'passa' + m.id, onclick: () => { anotar('g', m.id, { ...metaPura(m), w: m.w ? 0 : 1 }); avisar(`A vez passou para ${nome(outro(est.lado))}.`); } }, 'Passar a vez')),
    el('button.medio', { type: 'button', 'data-k': 'metas', onclick: () => { verPote = ''; pintar(); scrollTo(0, 0); } }, 'Voltar para as metas')), abas('metas')];
}
function janelaPote(id) {
  const achar = () => metas().find(x => x.id === id), m0 = achar(); if (!m0) return; const o = nome(outro(est.lado));
  const conta = el('p.sub'), lista = el('ul.lembrancas'), campo = el('input', { 'aria-label': 'Sua ideia', placeholder: 'um filme, um lugar, um plano', maxlength: '60', autocomplete: 'off' });
  const encher = () => { const m = achar(); if (!m) return; const l = pote(m).l, minhas = l.filter(i => i.l === est.lado), d = l.length - minhas.length;
    texto(conta, d ? `${o} pôs ${d} ${d === 1 ? 'ideia' : 'ideias'}. ${d === 1 ? 'Ela fica fechada' : 'Elas ficam fechadas'} até sair no sorteio.` : `${o} ainda não pôs ideias.`);
    casar(lista, [...minhas].reverse().map(i => el('li.ideia', { 'data-k': 'i' + i.id }, el('span', {}, i.s), el('button.leve', { type: 'button', 'aria-label': `Tirar ${i.s}`, onclick: () => { anotar('i', i.id, { x: 1 }); encher(); } }, 'Tirar')))); };
  janela(`Pote: ${m0.s}`, el('form', { onsubmit: e => {
    e.preventDefault(); const s = campo.value.trim(); if (!s) { avisar('Falta escrever a ideia.'); campo.focus(); return; }
    if (pote(achar()).l.some(i => i.l === est.lado && i.s.toLowerCase() === s.toLowerCase())) { avisar('Essa você já pôs.'); return; }
    anotar('i', novoId(), { g: id, s, l: est.lado }); campo.value = ''; encher(); campo.focus();
  } }, campo, el('button.forte', { type: 'submit' }, 'Pôr no pote')), conta, lista); encher();
}
