import test from 'node:test';
import assert from 'node:assert/strict';
import * as c from '../js/core.js';
const H = '2026-12-27';
let n = 0; const id = () => `i${++n}`;

test('dinheiro', () => {
  for (const [a, b] of [['45', 4500], ['1.234,56', 123456], ['1234.56', 123456], ['1,234.56', 123456], ['R$ 45,9', 4590], ['1.500', 150000], ['-12,00', -1200], ['abc', null], ['', null], ['1,2,3', null]])
    assert.equal(c.lerDinheiro(a), b, a);
});
test('lançamento rápido', () => {
  const r = s => c.lerRapido(s, H);
  assert.deepEqual(r('45 mercado'), { tipo: 'gasto', cents: 4500, desc: 'mercado', cat: 'mercado', data: H, parcelas: 1 });
  assert.equal(r('gastei 23,50 no uber ontem').desc, 'uber');
  assert.equal(r('uber 23,50 ontem').data, '2026-12-26');
  assert.deepEqual([r('tênis 300 em 3x').cents, r('tênis 300 em 3x').parcelas, r('tênis 300 em 3x').desc], [30000, 3, 'tênis']);
  assert.equal(r('+3200 salário').cat, 'salario');
  assert.equal(r('3200 salário').tipo, 'renda');
  assert.equal(r('recebi 50 da ana').tipo, 'renda');
  assert.equal(r('luz 120 dia 30').data, '2026-11-30');
  assert.equal(r('luz 120 dia 10').data, '2026-12-10');
  assert.equal(r('15 gasolina posto 7').cents, 1500);
  assert.equal(r('mercado'), null);
  assert.equal(r('0 mercado'), null);
  assert.equal(r('12').desc, 'Outros');
});
test('aprende categoria pelo histórico', () => {
  assert.equal(c.lerRapido('30 Zé', H, [{ tipo: 'gasto', desc: 'zé', cat: 'lazer' }]).cat, 'lazer');
});
test('parcelas somam o total e respeitam fim de mês', () => {
  const p = c.parcelar({ cents: 10000, data: '2027-01-31' }, 3, id);
  assert.equal(p.reduce((a, x) => a + x.cents, 0), 10000);
  assert.deepEqual(p.map(x => x.data), ['2027-01-31', '2027-02-28', '2027-03-31']);
});
test('datas', () => {
  assert.equal(c.somaMes('2026-12', 1), '2027-01'); assert.equal(c.somaMes('2026-01', -1), '2025-12');
  assert.equal(c.lerData('31/02/2026'), null); assert.equal(c.lerData('5/3/26'), '2026-03-05');
});
test('contas fixas', () => {
  const conta = { id: 'a', dia: 31, desde: '2026-11' };
  assert.equal(c.contasDoMes([conta], [], '2026-11', H)[0].vence, '2026-11-30');
  assert.equal(c.contasDoMes([conta], [], '2026-11', H)[0].estado, 'atrasada');
  assert.equal(c.contasDoMes([{ ...conta, dia: 29 }], [], '2026-12', H)[0].estado, 'perto');
  assert.equal(c.contasDoMes([conta], [{ contaId: 'a', contaMes: '2026-12' }], '2026-12', H)[0].estado, 'paga');
  assert.equal(c.contasDoMes([conta], [], '2026-10', H).length, 0);
});
test('comparação usa o mesmo período', () => {
  const tx = [{ tipo: 'gasto', cat: 'x', cents: 100, data: '2026-11-27' }, { tipo: 'gasto', cat: 'x', cents: 900, data: '2026-11-28' }];
  assert.equal(c.gastoAnterior(tx, '2026-12', H).gasto, 100);
  assert.equal(c.gastoAnterior(tx, '2026-12', '2027-01-05').gasto, 1000);
});
test('OFX sem tags de fechamento e sem duplicar', () => {
  const e = c.lerExtrato('OFXHEADER:100\n<OFX><STMTTRN>\n<TRNAMT>-45.90\n<DTPOSTED>20261201120000[-3:BRT]\n<FITID>A1\n<MEMO>PADARIA A&amp;B\n</STMTTRN><STMTTRN><TRNAMT>1000.00<DTPOSTED>20261205<FITID>A2<MEMO>PIX</STMTTRN></OFX>');
  assert.equal(e.itens.length, 2); assert.equal(e.itens[0].desc, 'PADARIA A&B');
  const p = c.prepararImportacao(e.itens, false, []);
  assert.deepEqual(p.map(x => [x.tipo, x.cents]), [['gasto', 4590], ['renda', 100000]]);
  assert.ok(c.prepararImportacao(e.itens, false, p).every(x => x.situacao === 'repetido'));
  assert.equal(c.prepararImportacao(e.itens, false, [{ tipo: 'gasto', data: '2026-12-01', cents: 4590, desc: 'pão' }])[0].situacao, 'talvez');
});
test('CSV: fatura, conta, iguais e ida e volta', () => {
  const f = c.lerExtrato('date,title,amount\n2026-12-01,"Loja, X",10.50\n2026-12-01,"Loja, X",10.50\nlixo,a,b');
  assert.equal(f.positivoEhGasto, true); assert.equal(f.ignoradas, 1);
  const p = c.prepararImportacao(f.itens, true, []);
  assert.ok(p.every(x => x.tipo === 'gasto' && x.situacao === 'novo')); assert.notEqual(p[0].chave, p[1].chave);
  const tx = [{ data: H, desc: '=1+1;"a"', cat: 'lazer', tipo: 'gasto', cents: 1234 }];
  const v = c.lerExtrato(c.gerarCSV(tx));
  assert.deepEqual([v.itens[0].desc, v.itens[0].valor], ['=1+1;"a"', -1234]);
  assert.throws(() => c.lerExtrato('nada aqui'));
});
test('validação dos dados salvos', () => {
  assert.ok(c.validarEstado(c.estadoInicial()));
  assert.equal(c.validarEstado({ v: 1 }), null);
  const e = c.estadoInicial(); e.tx.push({ id: 'x', espaco: 'nao-existe' }); assert.equal(c.validarEstado(e), null);
});

test('categorias próprias', () => {
  const cats = [...c.catsIniciais(), { id: 'p1', nome: 'Pets', tipo: 'gasto', propria: true }, { id: 'p2', nome: 'Mesada', tipo: 'renda', propria: true }];
  const r = s => c.lerRapido(s, H, [], cats);
  assert.equal(r('30 pets ração').cat, 'p1'); assert.equal(r('30 petshop').cat, 'outros');
  assert.deepEqual([r('100 mesada').tipo, r('100 mesada').cat], ['renda', 'p2']);
  assert.equal(r('45 mercado').cat, 'mercado');
  assert.equal(r('20 reembolso').tipo, 'gasto');
  cats.find(x => x.id === 'mercado').oculta = true;
  assert.equal(c.lerRapido('45 mercado', H, [{ tipo: 'gasto', desc: 'mercado', cat: 'mercado' }], cats).cat, 'outros');
});
test('metas', () => {
  const m = { nome: 'Viagem', alvo: 120000, inicial: 0, prazo: '2027-03', aportes: [] };
  assert.deepEqual([c.resumoMeta(m, H).porMes, c.resumoMeta(m, H).faltaNoMes], [30000, 30000]);
  m.aportes.push({ cents: 10000, data: '2026-12-10' });
  assert.deepEqual([c.resumoMeta(m, H).porMes, c.resumoMeta(m, H).faltaNoMes, c.resumoMeta(m, H).falta], [30000, 20000, 110000]);
  assert.equal(c.resumoMeta(m, '2027-04-01').estado, 'vencida');
  assert.equal(c.resumoMeta({ ...m, inicial: 110000 }, H).estado, 'pronta');
  assert.equal(c.resumoMeta({ ...m, prazo: null }, H).porMes, null);
  assert.equal(c.guardadoNoMes([m], '2026-12'), 10000);
  const g = s => c.lerGuardar(s, H, [m, { nome: 'Reserva', aportes: [] }]);
  assert.deepEqual([g('guardei 200 viagem ontem').cents, g('guardei 200 viagem ontem').meta.nome, g('guardei 200 viagem ontem').data], [20000, 'Viagem', '2026-12-26']);
  assert.equal(g('guardei 200').meta, null); assert.equal(g('45 mercado'), null);
  assert.equal(c.lerGuardar('guardei 200', H, [m]).meta, m);
});
test('dados da versão anterior continuam abrindo', () => {
  const { cats, metas, ...antigo } = c.estadoInicial();
  const e = c.validarEstado(antigo);
  assert.equal(e.cats.length, c.CATS.length); assert.deepEqual(e.metas, []);
});

test('valor por dia', () => {
  const g = (cents, extra = {}) => ({ tipo: 'gasto', cat: 'x', cents, data: H, ...extra });
  assert.deepEqual(c.ritmoDiario([], 50000, H), { dias: 5, gastoHoje: 0, porDia: 10000, restaHoje: 10000 });
  assert.deepEqual(c.ritmoDiario([g(3000)], 47000, H), { dias: 5, gastoHoje: 3000, porDia: 10000, restaHoje: 7000 });
  assert.equal(c.ritmoDiario([g(3000, { contaId: 'a' })], 50000, H).gastoHoje, 0);
  assert.equal(c.ritmoDiario([], -100, H).porDia, 0);
  assert.equal(c.ritmoDiario([], 900, '2026-12-31').dias, 1);
});
test('resumo do mês', () => {
  const g = (cat, cents, data) => ({ tipo: 'gasto', cat, cents, data, desc: cat });
  const tx = [g('a', 100, '2026-10-01'), g('b', 500, '2026-10-02'), g('a', 400, '2026-11-01'), g('b', 200, '2026-11-02')];
  const r = c.resumoMes(tx, '2026-11');
  assert.deepEqual([r.subiu, r.caiu, r.maior.cents], [{ cat: 'a', dif: 300 }, { cat: 'b', dif: -300 }, 400]);
  assert.deepEqual([c.resumoMes(tx, '2026-10').subiu, c.resumoMes([], '2026-10').maior], [null, null]);
});
test('soma da busca separa o que ainda vem', () => {
  const g = (cents, data) => ({ tipo: 'gasto', cat: 'a', cents, data });
  const s = c.somaBusca([g(1000, '2026-10-05'), g(2000, H), g(700, '2027-01-05')], H);
  assert.deepEqual([s.gasto, s.futuro, s.meses, s.media], [3000, 700, 3, 1000]);
  assert.equal(c.somaBusca([], H).media, 0);
});
