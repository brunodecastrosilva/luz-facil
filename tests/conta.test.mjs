/* As contas do Luz Fácil, conferidas à mão. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../conta.js';

const perto = (a, b, tol = 1e-6) => assert.ok(Math.abs(a - b) <= tol, `${a} ≠ ${b}`);
const ap = (mais = {}) => ({ id: 'a', nome: 'Aparelho', tipo: 'tomada', w: 1000, min: 60, dias: 7, qtd: 1, modo: 'tempo', fator: 1, ...mais });

test('chuveiro de 5.500 W por 24 min todo dia gasta 66 kWh no mês', () => {
  perto(C.kwhMes(ap({ w: 5500, min: 24 })), 66);
});
test('dias por semana entram na proporção de 30 dias', () => {
  perto(C.kwhMes(ap({ w: 500, min: 60, dias: 3 })), 0.5 * 30 * 3 / 7);
});
test('quantidade multiplica e o fator do compressor reduz', () => {
  perto(C.kwhMes(ap({ w: 9, min: 300, qtd: 6 })), 8.1);
  perto(C.kwhMes(ap({ w: 1000, min: 480, fator: 0.7 })), 168);
});
test('consumo da etiqueta vale direto', () => {
  perto(C.kwhMes({ modo: 'mensal', kwhMes: 45, qtd: 2 }), 90);
});
test('valores estranhos não quebram a conta', () => {
  assert.equal(C.kwhMes(ap({ w: 'abc' })), 0);
  assert.equal(C.kwhMes(ap({ w: -50 })), 0);
  perto(C.kwhMes(ap({ min: 5000 })), 720);
});
test('preço do kWh a partir da conta separa a iluminação pública', () => {
  perto(C.precoDaConta(289.9, 262, 18.4), 271.5 / 262);
  assert.equal(C.precoDaConta(100, 0), null);
  assert.equal(C.precoDaConta(10, 50, 20), null);
});
test('bandeira soma ao preço', () => {
  perto(C.precoKwh({ preco: 1, bandeira: 'vermelha2' }), 1.07877);
  perto(C.precoKwh({ preco: 1, bandeira: 'nada' }), 1);
});
test('conta do mês respeita o mínimo da ligação e soma a iluminação pública', () => {
  const c = C.contaDoMes(20, { preco: 1, ligacao: 'bi', cip: 15 });
  assert.equal(c.cobrado, 50); assert.equal(c.noMinimo, true); perto(c.total, 65);
  const d = C.contaDoMes(200, { preco: 0.9, ligacao: 'mono', cip: 10 });
  perto(d.total, 190); assert.equal(d.noMinimo, false);
  assert.equal(C.contaDoMes(0, { preco: 1, cip: 10 }).total, 0);
});
test('resumo ordena do que mais pesa e as partes somam 1', () => {
  const r = C.resumo([ap({ id: '1', nome: 'B', w: 100 }), ap({ id: '2', nome: 'A', w: 5500, min: 24 }), ap({ id: '3', nome: 'C', w: 100 })], { preco: 1 });
  assert.deepEqual(r.linhas.map(l => l.a.id), ['2', '1', '3']);
  perto(r.linhas.reduce((s, l) => s + l.parte, 0), 1);
  perto(r.kwh, 72);
});
test('o disco gira como num medidor de 3,6 Wh por volta', () => {
  perto(C.segundosPorVolta(3600), 3.6);
  assert.equal(C.segundosPorVolta(0), Infinity);
  perto(C.wattsMedios(720), 1000);
});
test('acompanhar: precisa de duas leituras em dias diferentes', () => {
  assert.equal(C.acompanhar([], {}), null);
  const um = C.acompanhar([{ data: '2026-12-01', kwh: 1000, conta: true }], {}, '2026-12-05');
  assert.equal(um.pronto, false); assert.equal(um.fim, '2026-12-31'); assert.equal(um.faltam, 26);
});
test('acompanhar: projeta pela média desde a leitura da conta', () => {
  const l = [{ data: '2026-11-20', kwh: 900 }, { data: '2026-12-01', kwh: 1000, conta: true }, { data: '2026-12-06', kwh: 1040 }, { data: '2026-12-11', kwh: 1100 }];
  const r = C.acompanhar(l, { preco: 1, ciclo: 30, cip: 10 }, '2026-12-11');
  assert.equal(r.pronto, true); assert.equal(r.dias, 10); assert.equal(r.consumo, 100);
  perto(r.media, 10); perto(r.recente, 12); perto(r.projecao, 300); perto(r.conta.total, 310); perto(r.andou, 1 / 3);
});
test('acompanhar: o relógio que vira de 99.999 para 0 continua contando', () => {
  const r = C.acompanhar([{ data: '2026-12-01', kwh: 99990, conta: true }, { data: '2026-12-03', kwh: 12 }], { preco: 1 }, '2026-12-03');
  assert.equal(r.consumo, 22);
});
test('ideias: só aparecem quando economizam, da maior para a menor', () => {
  const casa = [ap({ id: 'c', nome: 'Chuveiro', tipo: 'chuveiro', w: 5500, min: 24 }), ap({ id: 'l', nome: 'Lâmpada', tipo: 'lampada', w: 60, min: 300, qtd: 2 }), ap({ id: 'g', nome: 'Geladeira', modo: 'mensal', kwhMes: 45 }), ap({ id: 'led', nome: 'LED', tipo: 'lampada', w: 9, min: 60 })];
  const i = C.ideias(casa, { preco: 1 });
  assert.ok(i.length >= 2); assert.ok(i.every(x => x.kwh > 0));
  assert.deepEqual([...i].sort((a, b) => b.kwh - a.kwh), i);
  const banho = i.find(x => x.id === 'c:banho'); perto(banho.kwh, 16.5);
  const led = i.find(x => x.id === 'l:led'); perto(led.kwh, (60 - 9) / 1000 * 5 * 30 * 2);
  assert.ok(!i.some(x => x.aparelho === 'g' || x.aparelho === 'led' && x.id.endsWith(':led')));
});
test('remendos não mexem na lista original', () => {
  const casa = [ap({ id: 'c', min: 24 })], depois = C.comRemendos(casa, { c: { min: 12 } });
  assert.equal(casa[0].min, 24); assert.equal(depois[0].min, 12);
});
test('formatos em português', () => {
  assert.equal(C.minutos(24), '24 min'); assert.equal(C.minutos(60), '1 h'); assert.equal(C.minutos(75), '1 h 15');
  assert.equal(C.reais(1234.5).replace(/\s/g, ' '), 'R$ 1.234,50');
  assert.equal(C.lerNumero('1.234,5'), 1234.5); assert.equal(C.lerNumero('0,95'), 0.95); assert.equal(C.lerNumero('5.500'), 5500); assert.equal(C.lerNumero('0.95'), 0.95); assert.equal(C.lerNumero('12.345'), 12345);
  assert.ok(Number.isNaN(C.lerNumero('')));
  assert.equal(C.dataLonga('2026-12-08'), '8 de dezembro');
});

test('contas fechadas: de uma leitura da conta até a seguinte, da mais nova para a mais antiga', () => {
  const t = { preco: 1, ligacao: 'mono', cip: 10 };
  const f = C.fechadas([
    { data: '2026-09-10', kwh: 99900, conta: true }, { data: '2026-10-10', kwh: 100, conta: true },
    { data: '2026-10-20', kwh: 180, conta: false }, { data: '2026-11-09', kwh: 340, conta: true },
  ], t);
  assert.equal(f.length, 2);
  assert.deepEqual([f[0].kwh, f[0].dias, f[0].total], [240, 30, 250]);
  assert.deepEqual([f[1].kwh, f[1].dias], [200, 30]); // o relógio virou de 99.999 para 0
  assert.deepEqual(C.fechadas([{ data: '2026-10-10', kwh: 100, conta: true }], t), []);
});
