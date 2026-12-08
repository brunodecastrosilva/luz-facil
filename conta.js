/* Luz Fácil · as contas. Funções puras, sem tela: o que está aqui é conferido em tests/conta.test.mjs.
   Convenções: mês de 30 dias; "dias" de um aparelho são dias por semana (1 a 7). */

export const DIAS_MES = 30;
export const KD = 3.6; // Wh por volta do disco (constante típica de medidor residencial monofásico)

/* adicional da bandeira em R$ por kWh (ANEEL; valores conferidos em 07/12/2026) */
export const BANDEIRAS = {
  verde: { nome: 'Verde', extra: 0 },
  amarela: { nome: 'Amarela', extra: 0.01885 },
  vermelha1: { nome: 'Vermelha 1', extra: 0.04463 },
  vermelha2: { nome: 'Vermelha 2', extra: 0.07877 },
};

/* custo de disponibilidade: o mínimo que a distribuidora cobra, em kWh (REN ANEEL 1.000/2021, art. 291) */
export const LIGACOES = {
  mono: { nome: 'Monofásica', minimo: 30 },
  bi: { nome: 'Bifásica', minimo: 50 },
  tri: { nome: 'Trifásica', minimo: 100 },
};

export const PRECO_PADRAO = 0.95;

const num = (v, padrao = 0) => { const n = Number(v); return Number.isFinite(n) ? n : padrao; };
const entre = (v, a, b) => Math.min(b, Math.max(a, v));

/* horas ligado por mês, já com os dias da semana */
export function horasMes(a) {
  if (a.modo === 'mensal') return 0;
  return (entre(num(a.min), 0, 1440) / 60) * (entre(num(a.dias, 7), 0, 7) / 7) * DIAS_MES;
}

/* kWh por mês de um aparelho (todas as unidades) */
export function kwhMes(a) {
  const qtd = Math.max(0, num(a.qtd, 1));
  if (a.modo === 'mensal') return Math.max(0, num(a.kwhMes)) * qtd;
  const fator = entre(num(a.fator, 1), 0, 1);
  return (Math.max(0, num(a.w)) / 1000) * horasMes(a) * fator * qtd;
}

/* potência média ao longo do mês, em W: é ela que faz o disco girar no Início */
export function wattsMedios(kwh) { return (kwh * 1000) / (DIAS_MES * 24); }

/* potência enquanto ligado, em W (todas as unidades) */
export function wattsLigado(a) {
  const qtd = Math.max(0, num(a.qtd, 1));
  if (a.modo === 'mensal') return wattsMedios(num(a.kwhMes)) * qtd;
  return Math.max(0, num(a.w)) * entre(num(a.fator, 1), 0, 1) * qtd;
}

/* segundos por volta do disco para uma potência em W */
export function segundosPorVolta(w) { return w > 0 ? (KD * 3600) / w : Infinity; }

export function precoKwh(t = {}) {
  return Math.max(0, num(t.preco, PRECO_PADRAO)) + (BANDEIRAS[t.bandeira] || BANDEIRAS.verde).extra;
}

export function totalKwh(aparelhos) { return aparelhos.reduce((s, a) => s + kwhMes(a), 0); }

/* a conta do mês para um consumo: respeita o mínimo da ligação e soma a iluminação pública */
export function contaDoMes(kwh, t = {}) {
  const minimo = (LIGACOES[t.ligacao] || LIGACOES.mono).minimo;
  const cobrado = Math.max(kwh, kwh > 0 ? minimo : 0);
  const energia = cobrado * precoKwh(t);
  const cip = Math.max(0, num(t.cip));
  return { kwh, cobrado, minimo, noMinimo: kwh > 0 && kwh < minimo, energia, cip, total: energia + (kwh > 0 ? cip : 0) };
}

/* cada aparelho com o seu kWh, o seu custo e a sua parte; do que mais pesa para o que menos pesa */
export function resumo(aparelhos, t = {}) {
  const preco = precoKwh(t);
  const linhas = aparelhos.map(a => { const k = kwhMes(a); return { a, kwh: k, custo: k * preco }; });
  const kwh = linhas.reduce((s, l) => s + l.kwh, 0);
  for (const l of linhas) l.parte = kwh > 0 ? l.kwh / kwh : 0;
  linhas.sort((x, y) => y.kwh - x.kwh || x.a.nome.localeCompare(y.a.nome, 'pt-BR'));
  return { linhas, kwh, preco, conta: contaDoMes(kwh, t), watts: wattsMedios(kwh) };
}

/* preço do kWh a partir de uma conta paga: (total − iluminação pública) ÷ kWh */
export function precoDaConta(total, kwh, cip = 0) {
  total = num(total); kwh = num(kwh); cip = num(cip);
  if (kwh <= 0 || total - cip <= 0) return null;
  return (total - cip) / kwh;
}

/* ---------- leituras do relógio ---------- */
const DIA = 86400000;
export const emDia = iso => { const [y, m, d] = String(iso).split('-').map(Number); return Date.UTC(y, m - 1, d); };
export const isoDe = ms => new Date(ms).toISOString().slice(0, 10);
export const hojeIso = (agora = new Date()) => `${agora.getFullYear()}-${String(agora.getMonth() + 1).padStart(2, '0')}-${String(agora.getDate()).padStart(2, '0')}`;
export const diasEntre = (a, b) => Math.round((emDia(b) - emDia(a)) / DIA);

/* o relógio de cinco dígitos volta a zero depois de 99.999 */
export function diferenca(de, ate, voltas = 100000) { const d = num(ate) - num(de); return d < 0 ? d + voltas : d; }

/* meses fechados: de uma leitura que veio na conta até a leitura da conta seguinte, do mais novo para o mais antigo */
export function fechadas(leituras, t = {}) {
  const c = (leituras || []).filter(l => l && l.conta).sort((x, y) => emDia(x.data) - emDia(y.data));
  const r = [];
  for (let i = 1; i < c.length; i++) {
    const dias = diasEntre(c[i - 1].data, c[i].data); if (dias < 1) continue;
    const kwh = diferenca(c[i - 1].kwh, c[i].kwh);
    r.push({ de: c[i - 1].data, ate: c[i].data, dias, kwh, porDia: kwh / dias, total: contaDoMes(kwh, t).total });
  }
  return r.reverse();
}

/* acompanha o mês pelas leituras.
   O ciclo começa na leitura mais recente marcada como "da conta" (a da distribuidora); sem ela, na primeira leitura.
   Devolve null quando ainda não dá para dizer nada. */
export function acompanhar(leituras, t = {}, hoje = hojeIso()) {
  const l = [...leituras].filter(x => x && x.data && Number.isFinite(Number(x.kwh))).sort((a, b) => emDia(a.data) - emDia(b.data) || num(a.kwh) - num(b.kwh));
  if (!l.length) return null;
  let i0 = -1;
  for (let i = 0; i < l.length; i++) if (l[i].conta) i0 = i;
  if (i0 < 0) i0 = 0;
  const inicio = l[i0], ultima = l[l.length - 1];
  const ciclo = entre(Math.round(num(t.ciclo, 30)) || 30, 15, 45);
  const fim = isoDe(emDia(inicio.data) + ciclo * DIA);
  const base = { inicio, ultima, ciclo, fim, faltam: Math.max(0, diasEntre(hoje, fim)) };
  const dias = diasEntre(inicio.data, ultima.data);
  if (ultima === inicio || dias < 1) return { ...base, pronto: false };
  const consumo = diferenca(inicio.kwh, ultima.kwh);
  const media = consumo / dias;
  const projecao = media * ciclo;
  /* ritmo recente: entre as duas últimas leituras */
  let recente = null;
  if (l.length - 1 - i0 >= 2) {
    const p = l[l.length - 2], d = diasEntre(p.data, ultima.data);
    if (d >= 1) recente = diferenca(p.kwh, ultima.kwh) / d;
  }
  return { ...base, pronto: true, dias, consumo, media, recente, projecao, conta: contaDoMes(projecao, t), ate: contaDoMes(consumo, t), andou: entre(dias / ciclo, 0, 1) };
}

/* ---------- simulações ---------- */
const copia = (a, p) => ({ ...a, ...p });

/* ideias de mudança, calculadas com os aparelhos da pessoa; cada uma traz o remendo e a economia por mês */
export function ideias(aparelhos, t = {}) {
  const preco = precoKwh(t), out = [];
  const add = (a, id, titulo, texto, remendo) => {
    const eco = kwhMes(a) - kwhMes(copia(a, remendo));
    if (eco > 0.05) out.push({ id: a.id + ':' + id, aparelho: a.id, titulo, texto, remendo, kwh: eco, valor: eco * preco });
  };
  for (const a of aparelhos) {
    const q = num(a.qtd, 1), min = num(a.min);
    if (a.modo === 'mensal') continue;
    if (a.tipo === 'chuveiro' && min >= 4) {
      /* com os banhos contados, a ideia tira 2 minutos de cada um; sem eles, um quarto do tempo */
      const b = num(a.banhos), mb = num(a.minBanho);
      if (b > 0 && mb > 3 && b * mb === min) add(a, 'banho', 'Banhos 2 minutos mais curtos', `${a.nome}: ${b} ${b === 1 ? 'banho' : 'banhos'} de ${mb - 2} min em vez de ${mb} min.`, { min: b * (mb - 2), minBanho: mb - 2 });
      else { const novo = Math.max(1, Math.round(min * 0.75)); add(a, 'banho', 'Banhos um pouco mais curtos', `${a.nome}: de ${minutos(min)} para ${minutos(novo)} por dia.`, { min: novo }); }
    }
    if (a.tipo === 'lampada' && num(a.w) >= 15) {
      const led = num(a.w) >= 80 ? 15 : num(a.w) >= 30 ? 9 : 9;
      if (led < num(a.w)) add(a, 'led', q > 1 ? `Trocar ${q} lâmpadas por LED` : 'Trocar a lâmpada por LED', `${a.nome}: de ${a.w} W para ${led} W cada, com luz parecida.`, { w: led });
    }
    if (a.tipo === 'ar' && min >= 120) add(a, 'ar', 'Ar ligado 1 hora a menos', `${a.nome}: de ${minutos(min)} para ${minutos(min - 60)} por dia.`, { min: min - 60 });
    if (a.tipo === 'standby') add(a, 'tomada', 'Tirar da tomada o que fica em espera', `${a.nome}: desligado na régua quando ninguém usa.`, { min: Math.round(min / 3) });
    if (['tv', 'videogame', 'computador', 'ventilador', 'som', 'lampada', 'aquecedor'].includes(a.tipo) && min >= 180) add(a, 'hora', `${a.nome}: 1 hora a menos por dia`, `De ${minutos(min)} para ${minutos(min - 60)} por dia.`, { min: min - 60 });
    if (['ferro', 'lavadora'].includes(a.tipo) && num(a.dias, 7) >= 2) add(a, 'junta', a.tipo === 'ferro' ? 'Passar roupa de uma vez só' : 'Juntar mais roupa por lavagem', `${a.nome}: de ${a.dias} para ${num(a.dias, 7) - 1} ${num(a.dias, 7) - 1 === 1 ? 'dia' : 'dias'} por semana.`, { dias: num(a.dias, 7) - 1 });
    if (a.tipo === 'torneira' && min >= 6) { const novo = Math.max(1, Math.round(min * 0.7)); add(a, 'torneira', 'Água quente só no que precisa', `${a.nome}: de ${minutos(min)} para ${minutos(novo)} por dia.`, { min: novo }); }
  }
  return out.sort((x, y) => y.kwh - x.kwh);
}

/* aplica os remendos de um cenário e devolve a lista nova, sem mexer na original */
export function comRemendos(aparelhos, remendos = {}) {
  return aparelhos.map(a => remendos[a.id] ? copia(a, remendos[a.id]) : a);
}

/* ---------- formatos ---------- */
export function minutos(m) {
  m = Math.round(num(m));
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60), r = m % 60;
  return r ? `${h} h ${String(r).padStart(2, '0')}` : `${h} h`;
}
export const reais = (v, casas = 2) => 'R$ ' + num(v).toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas });
export const numero = (v, casas = 0) => num(v).toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas });
export const kwhTxt = v => `${numero(v, v < 10 && v % 1 ? 1 : 0)} kWh`;
export function dataCurta(iso) { const [y, m, d] = iso.split('-'); return `${d}/${m}`; }
export function dataLonga(iso) {
  const meses = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  const [y, m, d] = iso.split('-').map(Number); return `${d} de ${meses[m - 1]}`;
}
/* "1.234,5", "5.500" ou "0.95" → número, do jeito que se escreve no Brasil */
export function lerNumero(txt) {
  let s = String(txt ?? '').trim().replace(/[^\d.,-]/g, '');
  if (!s) return NaN;
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
  else if (/^-?\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, ''); // 5.500 é cinco mil e quinhentos
  return Number(s);
}
