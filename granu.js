// Gerado por montar.mjs. Edite os arquivos da pasta js e rode: npm run montar
(() => {
'use strict';
const C = (() => {
// Regras do Granu: dinheiro (sempre em centavos), datas, contas e importação.
// Nada aqui toca na tela nem no armazenamento, para poder ser testado sozinho.

const CATS = [
  { id: 'mercado', nome: 'Mercado', tipo: 'gasto', chaves: ['mercado', 'supermercado', 'feira', 'acougue', 'padaria', 'hortifruti', 'atacadao', 'assai', 'carrefour'] },
  { id: 'comida', nome: 'Comida fora', tipo: 'gasto', chaves: ['ifood', 'restaurante', 'lanche', 'lanchonete', 'pizza', 'almoco', 'jantar', 'cafe', 'hamburguer', 'acai', 'bar', 'marmita'] },
  { id: 'moradia', nome: 'Moradia', tipo: 'gasto', chaves: ['aluguel', 'condominio', 'luz', 'energia', 'agua', 'gas', 'internet', 'iptu', 'wifi'] },
  { id: 'transporte', nome: 'Transporte', tipo: 'gasto', chaves: ['uber', '99', 'gasolina', 'combustivel', 'posto', 'onibus', 'metro', 'estacionamento', 'pedagio', 'ipva', 'oficina'] },
  { id: 'saude', nome: 'Saúde', tipo: 'gasto', chaves: ['farmacia', 'remedio', 'medico', 'dentista', 'consulta', 'exame', 'academia', 'drogaria'] },
  { id: 'lazer', nome: 'Lazer', tipo: 'gasto', chaves: ['cinema', 'show', 'viagem', 'festa', 'jogo', 'steam', 'passeio', 'hotel'] },
  { id: 'assinaturas', nome: 'Assinaturas', tipo: 'gasto', chaves: ['netflix', 'spotify', 'assinatura', 'youtube', 'disney', 'hbo', 'icloud', 'celular', 'prime'] },
  { id: 'compras', nome: 'Compras', tipo: 'gasto', chaves: ['roupa', 'tenis', 'shopee', 'amazon', 'magalu', 'presente', 'shein', 'barbearia', 'cabelo'] },
  { id: 'educacao', nome: 'Educação', tipo: 'gasto', chaves: ['curso', 'faculdade', 'escola', 'livro', 'mensalidade'] },
  { id: 'outros', nome: 'Outros', tipo: 'gasto', chaves: [] },
  { id: 'salario', nome: 'Salário', tipo: 'renda', chaves: ['salario', 'holerite', 'adiantamento'] },
  { id: 'extra', nome: 'Renda extra', tipo: 'renda', chaves: ['freela', 'freelance', 'bico', 'venda', 'comissao'] },
  { id: 'outras-rendas', nome: 'Outras entradas', tipo: 'renda', chaves: ['reembolso', 'rendimento'] },
];
const POR_ID = new Map(CATS.map(c => [c.id, c]));
const padraoDe = tipo => (tipo === 'renda' ? 'outras-rendas' : 'outros');
const nomeCat = (id, cats = CATS) => cats.find(c => c.id === id)?.nome ?? 'Outros';
const catsIniciais = () => CATS.map(({ id, nome, tipo }) => ({ id, nome, tipo }));
const catFixa = id => id === 'outros' || id === 'outras-rendas'; // para onde vai o que sobra; não some

const normal = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();

/* ---------- dinheiro ---------- */
const fmt = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const reais = c => fmt.format(c / 100);
const paraCampo = c => (c / 100).toFixed(2).replace('.', ',');

// "1.234,56", "1234.56", "R$ 45", "-12,00" -> centavos com sinal, ou null.
function lerDinheiro(txt) {
  let s = String(txt ?? '').replace(/R\$/i, '').replace(/[\s\u00a0]/g, '').replace(/\u2212/g, '-');
  const neg = /^-/.test(s) || /-$/.test(s) || /^\(.*\)$/.test(s);
  s = s.replace(/[-+()]/g, '');
  if (!/^\d[\d.,]*$/.test(s)) return null;
  const v = s.lastIndexOf(','), p = s.lastIndexOf('.');
  if (v >= 0 && p >= 0) s = v > p ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, '');
  else if (v >= 0) s = s.replace(',', '.');
  else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  const n = Number(s);
  if (!Number.isFinite(n) || n > 1e10) return null;
  const c = Math.round(n * 100);
  return neg ? -c : c;
}

/* ---------- datas: sempre texto AAAA-MM-DD, no fuso da pessoa ---------- */
const p2 = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
const diasNoMes = mes => { const [a, m] = mes.split('-').map(Number); return new Date(a, m, 0).getDate(); };
function somaMes(mes, n) {
  const [a, m] = mes.split('-').map(Number);
  const t = a * 12 + (m - 1) + n;
  return `${Math.floor(t / 12)}-${p2((t % 12) + 1)}`;
}
const diaNoMes = (mes, dia) => `${mes}-${p2(Math.min(dia, diasNoMes(mes)))}`;
function somaDias(data, n) {
  const [a, m, d] = data.split('-').map(Number);
  return iso(new Date(a, m - 1, d + n));
}
function dataValida(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s ?? '');
  return !!m && +m[1] >= 1900 && +m[2] >= 1 && +m[2] <= 12 && +m[3] >= 1 && +m[3] <= diasNoMes(`${m[1]}-${m[2]}`);
}
function lerData(txt) {
  const s = String(txt ?? '').trim();
  let m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s), r = null;
  if (m) r = `${m[1]}-${m[2]}-${m[3]}`;
  else if ((m = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4}|\d{2})\b/.exec(s))) r = `${m[3].length === 2 ? '20' + m[3] : m[3]}-${p2(m[2])}-${p2(m[1])}`;
  return dataValida(r) ? r : null;
}

/* ---------- categoria automática ---------- */
function sugereCat(desc, tipo, historico = [], cats = CATS) {
  const n = normal(desc), visiveis = cats.filter(c => c.tipo === tipo && !c.oculta), vale = id => visiveis.some(c => c.id === id);
  if (!n) return padraoDe(tipo);
  for (let i = historico.length - 1; i >= 0; i--) {
    if (historico[i].tipo === tipo && normal(historico[i].desc) === n && vale(historico[i].cat)) return historico[i].cat;
  }
  const palavras = new Set(n.split(/[^a-z0-9]+/));
  // O nome da categoria também vale como palavra-chave: "30 pets ração" cai em Pets.
  const frase = ` ${n.replace(/[^a-z0-9]+/g, ' ').trim()} `;
  const peloNome = visiveis.filter(c => { const k = normal(c.nome).replace(/[^a-z0-9]+/g, ' ').trim(); return k && frase.includes(` ${k} `); })
    .sort((a, b) => b.nome.length - a.nome.length)[0];
  return peloNome?.id ?? visiveis.find(c => POR_ID.get(c.id)?.chaves.some(k => palavras.has(k)))?.id ?? padraoDe(tipo);
}

/* ---------- lançamento rápido: "45 mercado", "tênis 300 em 3x", "+3200 salário" ---------- */
function lerRapido(texto, hoje, historico = [], cats = CATS) {
  let s = ` ${texto} `;
  let tipo = 'gasto', data = hoje, parcelas = 1;
  const tira = (re, fn) => { const m = re.exec(s); if (m && fn(m) !== false) s = s.replace(m[0], ' '); };

  tira(/^\s*\+/, () => { tipo = 'renda'; });
  tira(/\srecebi(?=\s)/i, () => { tipo = 'renda'; });
  tira(/\s(?:gastei|paguei)(?=\s)/i, () => {});
  tira(/\s(?:em\s+)?(\d{1,2})\s?x(?=\s)/i, m => { if (+m[1] < 1) return false; parcelas = +m[1]; });
  tira(/\santeontem(?=\s)/i, () => { data = somaDias(hoje, -2); });
  tira(/\sontem(?=\s)/i, () => { data = somaDias(hoje, -1); });
  tira(/\shoje(?=\s)/i, () => {});
  tira(/\s(?:no\s+)?dia\s+(\d{1,2})(?=\s)/i, m => {
    const d = +m[1];
    if (d < 1 || d > 31) return false;
    const mes = hoje.slice(0, 7);
    data = d > +hoje.slice(8) ? diaNoMes(somaMes(mes, -1), d) : diaNoMes(mes, d);
  });

  const nums = [...s.matchAll(/(?<![\p{L}\d])(R\$\s*)?(\d+(?:[.,]\d+)*)(?:\s*reais)?(?![\p{L}\d])/giu)];
  const val = nums.find(m => m[1]) ?? nums.find(m => /,\d{1,2}$|\.\d{2}$/.test(m[2]))
    ?? (nums[0] && !s.slice(0, nums[0].index).trim() ? nums[0] : nums.at(-1));
  if (!val) return null;
  const cents = lerDinheiro(val[2]);
  if (!cents) return null;
  s = s.slice(0, val.index) + ' ' + s.slice(val.index + val[0].length);
  const desc = s.replace(/\s+/g, ' ').trim().replace(/^(?:n[oa]s?|de|d[oa]|com|em)\s+/i, '');

  if (tipo === 'gasto' && sugereCat(desc, 'renda', [], cats) !== 'outras-rendas') {
    const comoGasto = sugereCat(desc, 'gasto', historico, cats);
    if (comoGasto === 'outros') tipo = 'renda';
  }
  if (tipo === 'renda') parcelas = 1;
  const cat = sugereCat(desc, tipo, historico, cats);
  return { tipo, cents, desc: desc || nomeCat(cat, cats), cat, data, parcelas };
}

/* ---------- metas de economia ---------- */
const guardadoEm = meta => (meta.inicial ?? 0) + meta.aportes.reduce((a, x) => a + x.cents, 0);
const guardadoNoMes = (metas, mes) => metas.reduce((a, m) => a + doMes(m.aportes, mes).reduce((b, x) => b + x.cents, 0), 0);
// O valor por mês é fechado no começo do mês, para não mudar a cada vez que a pessoa guarda.
function resumoMeta(meta, hoje) {
  const mes = hoje.slice(0, 7), guardado = guardadoEm(meta), falta = Math.max(0, meta.alvo - guardado);
  const r = { guardado, falta, pct: Math.min(100, Math.floor(guardado / meta.alvo * 100)), porMes: null, faltaNoMes: null, estado: falta ? 'aberta' : 'pronta' };
  if (!falta || !meta.prazo) return r;
  if (meta.prazo < mes) return { ...r, estado: 'vencida' };
  const [a, m] = mes.split('-').map(Number), [pa, pm] = meta.prazo.split('-').map(Number);
  const meses = (pa * 12 + pm) - (a * 12 + m) + 1, neste = guardadoNoMes([meta], mes);
  r.porMes = Math.max(0, Math.ceil((falta + neste) / meses));
  r.faltaNoMes = Math.max(0, Math.min(falta, r.porMes - neste));
  return r;
}
// "guardei 200 viagem" -> depósito na meta. Devolve null se a frase não for sobre guardar.
function lerGuardar(texto, hoje, metas) {
  const m = /^\s*guardei\s+(.*)$/i.exec(texto);
  if (!m) return null;
  const l = lerRapido(m[1], hoje);
  if (!l) return { cents: 0, meta: null, data: hoje };
  const frase = ` ${normal(m[1])} `;
  const meta = metas.filter(x => frase.includes(` ${normal(x.nome)} `)).sort((a, b) => b.nome.length - a.nome.length)[0]
    ?? (metas.length === 1 && l.desc === nomeCat(l.cat) ? metas[0] : null);
  return { cents: l.cents, meta, data: l.data };
}

// Divide sem perder centavo: a diferença vai nas primeiras parcelas.
function parcelar(base, n, novoId) {
  if (n <= 1) return [{ ...base, id: novoId() }];
  const grupo = novoId(), cada = Math.floor(base.cents / n), sobra = base.cents - cada * n;
  const dia = +base.data.slice(8);
  return Array.from({ length: n }, (_, i) => ({
    ...base, id: novoId(), grupo, parcela: i + 1, parcelas: n,
    cents: cada + (i < sobra ? 1 : 0),
    data: diaNoMes(somaMes(base.data.slice(0, 7), i), dia),
  }));
}

/* ---------- contas do mês ---------- */
const doMes = (tx, mes) => tx.filter(t => t.data.startsWith(mes));
function totais(tx) {
  const r = { renda: 0, gasto: 0, porCat: {} };
  for (const t of tx) {
    r[t.tipo] += t.cents;
    if (t.tipo === 'gasto') r.porCat[t.cat] = (r.porCat[t.cat] ?? 0) + t.cents;
  }
  return r;
}
function contasDoMes(contas, tx, mes, hoje) {
  return contas.filter(c => c.desde <= mes).map(c => {
    const pago = tx.find(t => t.contaId === c.id && t.contaMes === mes) ?? null;
    const vence = diaNoMes(mes, c.dia);
    const estado = pago ? 'paga' : vence < hoje ? 'atrasada' : vence <= somaDias(hoje, 3) ? 'perto' : 'aberta';
    return { ...c, vence, pago, estado };
  }).sort((a, b) => a.vence.localeCompare(b.vence));
}
// Mês em andamento compara só até o mesmo dia do mês anterior.
function gastoAnterior(tx, mes, hoje) {
  const ant = somaMes(mes, -1), parcial = mes === hoje.slice(0, 7);
  const ate = parcial ? diaNoMes(ant, +hoje.slice(8)) : `${ant}-31`;
  const lista = doMes(tx, ant);
  return { parcial, mes: ant, ate, temDados: lista.length > 0, ...totais(lista.filter(t => t.data <= ate)) };
}

// Quanto dá para gastar por dia até o fim do mês. O gasto de hoje volta para a conta,
// para o valor do dia não encolher a cada lançamento. Contas fixas ficam fora: já estão reservadas.
function ritmoDiario(tx, livre, hoje) {
  const mes = hoje.slice(0, 7), dias = diasNoMes(mes) - +hoje.slice(8) + 1;
  const gastoHoje = tx.filter(t => t.tipo === 'gasto' && t.data === hoje && !t.contaId).reduce((a, t) => a + t.cents, 0);
  const porDia = Math.max(0, Math.floor((livre + gastoHoje) / dias));
  return { dias, gastoHoje, porDia, restaHoje: porDia - gastoHoje };
}
function resumoMes(tx, mes) {
  const agora = totais(doMes(tx, mes)), listaAnt = doMes(tx, somaMes(mes, -1)), ant = totais(listaAnt);
  const difs = listaAnt.length ? [...new Set([...Object.keys(agora.porCat), ...Object.keys(ant.porCat)])]
    .map(cat => ({ cat, dif: (agora.porCat[cat] ?? 0) - (ant.porCat[cat] ?? 0) })).sort((a, b) => b.dif - a.dif) : [];
  const maior = doMes(tx, mes).filter(t => t.tipo === 'gasto').sort((a, b) => b.cents - a.cents)[0] ?? null;
  return { subiu: difs[0]?.dif > 0 ? difs[0] : null, caiu: difs.at(-1)?.dif < 0 ? difs.at(-1) : null, maior };
}
// Soma de uma busca em vários meses. Parcelas que ainda não chegaram ficam separadas.
function somaBusca(lista, hoje) {
  const ja = lista.filter(t => t.data <= hoje), t = totais(ja), meses = ja.filter(x => x.tipo === 'gasto').map(x => x.data.slice(0, 7)).sort();
  let n = 0;
  if (meses.length) { const [a, m] = meses[0].split('-').map(Number), [b, k] = hoje.split('-').map(Number); n = (b * 12 + k) - (a * 12 + m) + 1; }
  return { ...t, futuro: totais(lista.filter(x => x.data > hoje)).gasto, meses: n, media: n ? Math.round(t.gasto / n) : 0 };
}

/* ---------- importação ---------- */
function decodifica(buf) {
  try { return new TextDecoder('utf-8', { fatal: true }).decode(buf); }
  catch { return new TextDecoder('windows-1252').decode(buf); }
}
function lerCSV(texto) {
  const t = texto.replace(/^\ufeff/, '');
  const cab = t.split(/\r?\n/).find(l => /data|date/i.test(l)) ?? '';
  const sep = [';', '\t', ','].reduce((a, b) => (cab.split(b).length > cab.split(a).length ? b : a));
  const linhas = []; let linha = [], cel = '', asp = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (asp) { if (c === '"') { if (t[i + 1] === '"') { cel += '"'; i++; } else asp = false; } else cel += c; }
    else if (c === '"' && cel === '') asp = true;
    else if (c === sep) { linha.push(cel); cel = ''; }
    else if (c === '\n') { linha.push(cel); linhas.push(linha); linha = []; cel = ''; }
    else if (c !== '\r') cel += c;
  }
  if (cel || linha.length) { linha.push(cel); linhas.push(linha); }
  return linhas;
}
const acha = (cab, re) => cab.findIndex(c => re.test(c));
function lerExtrato(texto) {
  const ofx = /<OFX>/i.test(texto) || /OFXHEADER/i.test(texto);
  const itens = []; let ignoradas = 0, positivoEhGasto = false;
  if (ofx) {
    for (const bloco of texto.split(/<STMTTRN>/i).slice(1)) {
      const b = bloco.split(/<\/STMTTRN>|<\/BANKTRANLIST>/i)[0];
      const campo = k => (new RegExp(`<${k}>([^<\\r\\n]*)`, 'i').exec(b)?.[1] ?? '').trim()
        .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
      const d = campo('DTPOSTED'), data = lerData(`${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6, 8)}`);
      const valor = lerDinheiro(campo('TRNAMT'));
      if (!data || !valor) { ignoradas++; continue; }
      itens.push({ data, valor, desc: campo('MEMO') || campo('NAME') || 'Sem descrição', ref: campo('FITID') });
    }
  } else {
    const linhas = lerCSV(texto);
    let cab, ci = -1, d, v, ds;
    for (let i = 0; i < Math.min(linhas.length, 30); i++) {
      cab = linhas[i].map(normal);
      d = acha(cab, /^(data|date|dt)\b/); v = acha(cab, /^(valor|amount|value|quantia)\b/);
      if (d >= 0 && v >= 0) { ci = i; break; }
    }
    if (ci < 0) throw new Error('Não encontrei as colunas de data e valor nesse arquivo.');
    ds = acha(cab, /^(descricao|title|titulo|historico|lancamento|estabelecimento|memo|description)\b/);
    const id = acha(cab, /^(identificador|id)\b/);
    positivoEhGasto = cab.includes('title') && cab.includes('amount'); // fatura de cartão do Nubank
    for (const l of linhas.slice(ci + 1)) {
      if (l.every(c => !c.trim())) continue;
      const data = lerData(l[d]), valor = lerDinheiro(l[v]);
      if (!data || !valor) { ignoradas++; continue; }
      itens.push({ data, valor, desc: (l[ds] ?? '').trim().replace(/^'(?=[=+\-@])/, '') || 'Sem descrição', ref: id >= 0 ? (l[id] ?? '').trim() : '' });
    }
  }
  return { itens, ignoradas, positivoEhGasto };
}
// Transforma em lançamentos e marca o que já existe. Compras iguais no mesmo arquivo continuam separadas.
function prepararImportacao(itens, positivoEhGasto, tx, cats = CATS) {
  const existentes = new Set(tx.map(t => t.chave).filter(Boolean));
  const manuais = new Map();
  for (const t of tx) if (!t.chave) { const k = `${t.tipo}|${t.data}|${t.cents}`; manuais.set(k, (manuais.get(k) ?? 0) + 1); }
  const vezes = new Map();
  return itens.map(i => {
    const tipo = (i.valor < 0) !== positivoEhGasto ? 'gasto' : 'renda', cents = Math.abs(i.valor);
    const base = `${i.ref}|${i.data}|${i.valor}|${normal(i.desc)}`;
    const n = (vezes.get(base) ?? 0) + 1; vezes.set(base, n);
    const chave = `${base}|${n}`, k = `${tipo}|${i.data}|${cents}`;
    let situacao = 'novo';
    if (existentes.has(chave)) situacao = 'repetido';
    else if (manuais.get(k) > 0) { situacao = 'talvez'; manuais.set(k, manuais.get(k) - 1); }
    return { tipo, cents, data: i.data, desc: i.desc.slice(0, 120), cat: sugereCat(i.desc, tipo, tx, cats), chave, situacao };
  });
}
function gerarCSV(tx, cats = CATS) {
  const cel = s => { s = String(s); if (/^[=+\-@\t]/.test(s)) s = `'${s}`; return /[;"\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  const ord = [...tx].sort((a, b) => a.data.localeCompare(b.data));
  return '\ufeff' + ['Data;Descrição;Categoria;Tipo;Valor', ...ord.map(t => [
    t.data.split('-').reverse().join('/'), cel(t.desc), cel(nomeCat(t.cat, cats)), t.tipo === 'renda' ? 'Entrada' : 'Gasto',
    (t.tipo === 'gasto' ? '-' : '') + paraCampo(t.cents)].join(';'))].join('\r\n');
}

/* ---------- formato dos dados salvos ---------- */
const estadoInicial = () => ({ v: 1, atual: 'pessoal', espacos: [{ id: 'pessoal', nome: 'Pessoal' }], tx: [], contas: [], limites: {}, cats: catsIniciais(), metas: [] });
function validarEstado(e) {
  const txt = x => typeof x === 'string' && x.length > 0, din = x => Number.isSafeInteger(x) && x > 0;
  const tipo = x => x === 'gasto' || x === 'renda';
  if (!e || e.v !== 1 || !Array.isArray(e.espacos) || !e.espacos.length || !Array.isArray(e.tx) || !Array.isArray(e.contas)) return null;
  if (!e.espacos.every(s => s && txt(s.id) && txt(s.nome))) return null;
  const ids = new Set(e.espacos.map(s => s.id));
  if (!e.tx.every(t => t && txt(t.id) && ids.has(t.espaco) && tipo(t.tipo) && din(t.cents) && dataValida(t.data) && txt(t.desc) && txt(t.cat))) return null;
  if (!e.contas.every(c => c && txt(c.id) && ids.has(c.espaco) && txt(c.nome) && din(c.cents) && c.dia >= 1 && c.dia <= 31 && txt(c.cat) && /^\d{4}-\d{2}$/.test(c.desde))) return null;
  // Versões antigas não tinham categorias próprias nem metas.
  const cats = e.cats ?? catsIniciais(), metas = e.metas ?? [];
  if (!Array.isArray(cats) || !cats.every(c => c && txt(c.id) && txt(c.nome) && tipo(c.tipo))) return null;
  for (const c of catsIniciais()) if (!cats.some(x => x.id === c.id)) cats.push(c);
  if (!Array.isArray(metas) || !metas.every(m => m && txt(m.id) && ids.has(m.espaco) && txt(m.nome) && din(m.alvo) && (m.inicial === 0 || din(m.inicial))
    && (m.prazo === null || /^\d{4}-\d{2}$/.test(m.prazo)) && Array.isArray(m.aportes) && m.aportes.every(x => x && txt(x.id) && Number.isSafeInteger(x.cents) && x.cents !== 0 && dataValida(x.data)))) return null;
  const limites = {};
  for (const [s, l] of Object.entries(e.limites ?? {})) if (ids.has(s)) limites[s] = Object.fromEntries(Object.entries(l ?? {}).filter(([k, v]) => cats.some(c => c.id === k) && din(v)));
  return { ...e, cats, metas, limites, atual: ids.has(e.atual) ? e.atual : e.espacos[0].id };
}

return { CATS, padraoDe, nomeCat, catsIniciais, catFixa, normal, reais, paraCampo, lerDinheiro, iso, diasNoMes, somaMes, diaNoMes, somaDias, dataValida, lerData, sugereCat, lerRapido, guardadoEm, guardadoNoMes, resumoMeta, lerGuardar, parcelar, doMes, totais, contasDoMes, gastoAnterior, ritmoDiario, resumoMes, somaBusca, decodifica, lerCSV, lerExtrato, prepararImportacao, gerarCSV, estadoInicial, validarEstado };
})();
const { carregar, salvar, aoMudarEmOutraAba } = (() => {
const { estadoInicial, validarEstado } = C;
// Único lugar que sabe onde os dados moram. Para ter contas e nuvem, troca-se só este arquivo.
const CHAVE = 'granu.v1';
function carregar() {
  const cru = localStorage.getItem(CHAVE);
  if (cru === null) return { estado: estadoInicial(), problema: false };
  let e = null;
  try { e = validarEstado(JSON.parse(cru)); } catch { /* tratado abaixo */ }
  if (e) return { estado: e, problema: false };
  localStorage.setItem(`${CHAVE}.danificado.${Date.now()}`, cru); // nunca joga fora o que a pessoa anotou
  return { estado: estadoInicial(), problema: true };
}
function salvar(estado) {
  try { localStorage.setItem(CHAVE, JSON.stringify(estado)); return true; } catch { return false; }
}
const aoMudarEmOutraAba = fn => addEventListener('storage', e => { if (e.key === CHAVE) fn(); });

return { carregar, salvar, aoMudarEmOutraAba };
})();

const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const novoId = () => (crypto.randomUUID ? crypto.randomUUID() : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`);
const hoje = () => C.iso(new Date());

let { estado, problema } = carregar();
let mes = hoje().slice(0, 7);
const semFiltro = () => ({ busca: '', cat: '', tudo: false, ate: 200 });
let filtro = semFiltro();
let importacao = null, aoEnviar = null, desfazer = null, relogio;

/* ---------- atalhos ---------- */
const txs = () => estado.tx.filter(t => t.espaco === estado.atual);
const contas = () => estado.contas.filter(c => c.espaco === estado.atual);
const metas = () => estado.metas.filter(m => m.espaco === estado.atual);
const nomeCat = id => C.nomeCat(id, estado.cats);
const ler = texto => C.lerRapido(texto, hoje(), txs(), estado.cats);
const limites = () => estado.limites[estado.atual] ?? {};
const espacoAtual = () => estado.espacos.find(s => s.id === estado.atual);
const nomeMes = (m, f = { month: 'long', year: 'numeric' }) => { const [a, n] = m.split('-').map(Number); return new Date(a, n - 1, 1).toLocaleDateString('pt-BR', f); };
const curto = m => nomeMes(m, { month: 'short' }).replace('.', '');
const dataBr = d => d.split('-').reverse().join('/');
const diaBr = d => { const [a, m, x] = d.split('-').map(Number); return d === hoje() ? 'Hoje' : d === C.somaDias(hoje(), -1) ? 'Ontem' : new Date(a, m - 1, x).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', ...(d.slice(0, 4) !== hoje().slice(0, 4) && { year: 'numeric' }) }); };
const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;

function avisar(texto, volta = null) {
  desfazer = volta; clearTimeout(relogio);
  const a = $('#aviso');
  a.innerHTML = `<span>${esc(texto)}</span>${volta ? '<button class="link" data-act="desfazer">Desfazer</button>' : ''}`;
  a.hidden = false;
  relogio = setTimeout(() => { a.hidden = true; desfazer = null; }, volta ? 9000 : 5000);
}
// Toda mudança passa por aqui: salva, redesenha e permite voltar atrás.
function mudar(fn, texto) {
  const antes = structuredClone(estado);
  fn();
  if (!salvar(estado)) { estado = antes; desenhar(); avisar('Não deu para salvar: o armazenamento do navegador está cheio ou bloqueado.'); return false; }
  desenhar();
  if (texto) avisar(texto, () => { estado = antes; salvar(estado); desenhar(); avisar('Desfeito.'); });
  return true;
}

/* ---------- instalar como aplicativo ---------- */
let convite = null;
const instalado = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const ehApple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const naWeb = location.protocol.startsWith('http');
let dispensou = false; try { dispensou = localStorage.getItem('granu.semconvite') === '1'; } catch { /* segue sem lembrar */ }
const faixa = (texto, botoes) => `<div class="faixa"><p>${texto}</p><div>${botoes}</div></div>`;
const faixas = () => {
  let s = '';
  if (espacoAtual().nome === 'Exemplo' && estado.espacos.length > 1) s += faixa('Estes são dados de exemplo, não os seus.', `<button class="bt" data-act="apagar-espaco" data-id="${esc(estado.atual)}">Apagar exemplo</button>`);
  const ant = C.somaMes(hoje().slice(0, 7), -1);
  if (mes === hoje().slice(0, 7) && +hoje().slice(8) <= 10 && estado.resumoVisto?.[estado.atual] !== ant && C.doMes(txs(), ant).length) s += faixa(`${esc(nomeMes(ant, { month: 'long' }).replace(/^./, c => c.toUpperCase()))} fechou. Veja como foi.`, '<button class="bt" data-act="ver-resumo">Ver resumo</button><button class="link" data-act="fechar-resumo">Agora não</button>');
  if (naWeb && !instalado() && !dispensou && (convite || ehApple)) s += faixa('Tenha o Granu na tela inicial, como um aplicativo.', '<button class="bt" data-act="instalar">Instalar</button><button class="link" data-act="sem-convite">Agora não</button>');
  return s;
};
const blocoInstalar = () => instalado() ? '' : `<section class="cartao bloco"><h2>Instalar no celular</h2>${naWeb
  ? '<p>O Granu fica na tela inicial e abre sem internet. Por enquanto, as anotações do celular e do computador são separadas.</p><div class="acoes"><button class="bt forte" data-act="instalar">Instalar</button></div>'
  : '<p>Você abriu o Granu por um arquivo deste computador. Para instalar no celular, abra nele o endereço do Granu na internet.</p>'}</section>`;

/* ---------- telas ---------- */
const navMes = () => `<div class="nav-mes"><button class="bt seta" id="mes-ant" data-act="mes" data-n="-1" aria-label="Mês anterior">‹</button><h1>${esc(nomeMes(mes))}</h1><button class="bt seta" id="mes-prox" data-act="mes" data-n="1" aria-label="Próximo mês">›</button>${mes !== hoje().slice(0, 7) ? '<button class="link" data-act="mes-hoje">Voltar para hoje</button>' : ''}</div>`;

function graos(renda, gasto, reservado, guardado) {
  const g = Math.min(100, Math.round(gasto / renda * 100)), r = Math.min(100 - g, Math.round(reservado / renda * 100)), p = Math.min(100 - g - r, Math.max(0, Math.round(guardado / renda * 100)));
  let s = '';
  for (let i = 0; i < 100; i++) {
    const x = (i % 20) * 20 + 10 + (Math.floor(i / 20) % 2 ? 4 : 0), y = Math.floor(i / 20) * 27 + 14;
    s += `<ellipse class="${i < g ? 'ido' : i < g + r ? 'res' : i < g + r + p ? 'gua' : 'livre'}" cx="${x}" cy="${y}" rx="6" ry="9.5" transform="rotate(${(i * 37) % 50 - 25} ${x} ${y})"/>`;
  }
  return `<div><svg class="graos" viewBox="0 0 404 137" role="img" aria-label="De cada 100 reais que entraram, ${Math.round(gasto / renda * 100)} foram gastos, ${r} estão reservados para contas e ${p} foram guardados">${s}</svg>
  <ul class="legenda"><li><i class="ido"></i>Gasto</li><li><i class="res"></i>Contas a pagar</li>${p ? '<li><i class="gua"></i>Guardado</li>' : ''}<li><i class="livre"></i>Livre</li></ul></div>`;
}

const marcarResumo = () => { (estado.resumoVisto ??= {})[estado.atual] = C.somaMes(hoje().slice(0, 7), -1); salvar(estado); };
function blocoResumo(todos) {
  const r = C.resumoMes(todos, mes), ant = curto(C.somaMes(mes, -1)), l = [];
  if (r.subiu) l.push(['O que mais subiu', nomeCat(r.subiu.cat), `+ ${C.reais(r.subiu.dif)} que ${ant}`]);
  if (r.caiu) l.push(['O que mais caiu', nomeCat(r.caiu.cat), `− ${C.reais(-r.caiu.dif)} que ${ant}`]);
  if (r.maior) l.push(['Maior gasto', r.maior.desc, `${C.reais(r.maior.cents)} em ${dataBr(r.maior.data).slice(0, 5)}`]);
  return l.length ? `<section class="cartao resumo-mes"><h2>Como foi o mês</h2><dl>${l.map(([a, b, c]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd><p>${c}</p></div>`).join('')}</dl></section>` : '';
}
function linhaDiaria(todos, livre) {
  const r = C.ritmoDiario(todos, livre, hoje()), fim = C.diasNoMes(mes);
  if (!r.porDia) return `<p class="diario">Sem folga até o dia ${fim}. O que entrou no mês já está comprometido.</p>`;
  const h = !r.gastoHoje ? 'Hoje você ainda não gastou.' : r.restaHoje >= 0 ? `Hoje já foram ${C.reais(r.gastoHoje)}, ainda cabem ${C.reais(r.restaHoje)}.` : `Hoje já foram ${C.reais(r.gastoHoje)}, ${C.reais(-r.restaHoje)} acima do dia.`;
  return `<p class="diario"><b>${C.reais(r.porDia)} por dia</b> até o dia ${fim}. ${h}</p>`;
}
function telaMes() {
  const todos = txs(), lista = C.doMes(todos, mes), t = C.totais(lista), h = hoje();
  const cs = C.contasDoMes(contas(), todos, mes, h), abertas = cs.filter(c => !c.pago);
  const reservado = abertas.reduce((a, c) => a + c.cents, 0), ms = metas(), guardado = C.guardadoNoMes(ms, mes), livre = t.renda - t.gasto - reservado - guardado;
  if (!todos.length && !contas().length && !ms.length) return navMes() + `<section class="cartao vazio"><h2>Comece pelo último gasto que você lembra</h2><p>Escreva como falaria: <b>45 mercado</b>, <b>uber 23,50 ontem</b>, <b>tênis 300 em 3x</b> ou <b>+3200 salário</b>. O Granu entende o valor, a data e a categoria.</p><div class="acoes"><button class="bt" data-act="exemplo">Ver com dados de exemplo</button><button class="bt" data-act="importar">Importar extrato</button></div></section>`;

  const passado = mes < h.slice(0, 7);
  const descontos = [reservado && `${C.reais(reservado)} em contas a pagar`, guardado > 0 && `${C.reais(guardado)} guardados`].filter(Boolean);
  const ant = C.gastoAnterior(todos, mes, h), dif = t.gasto - ant.gasto;
  const comp = !ant.temDados ? `Sem dados de ${curto(ant.mes)} para comparar`
    : `${dif === 0 ? 'Igual a' : `${C.reais(Math.abs(dif))} ${dif > 0 ? 'a mais' : 'a menos'} que`} ${curto(ant.mes)}${ant.parcial ? ` até o dia ${+ant.ate.slice(8)}` : ''}`;
  const cats = Object.entries(t.porCat).sort((a, b) => b[1] - a[1]), max = cats[0]?.[1] ?? 1, lim = limites();
  const seis = Array.from({ length: 6 }, (_, i) => { const m = C.somaMes(mes, i - 5); return { m, v: C.totais(C.doMes(todos, m)).gasto }; }), top = Math.max(1, ...seis.map(x => x.v));
  const curtoR = c => (c / 100).toLocaleString('pt-BR', { notation: 'compact', maximumFractionDigits: 1 });

  return navMes() + `
  <section class="mes-heroi">
    <div><p class="rotulo">${t.renda ? (passado ? (livre >= 0 ? 'Sobrou neste mês' : 'Faltou neste mês') : livre >= 0 ? 'Livre neste mês' : 'Falta neste mês') : 'Gasto neste mês'}</p>
      <p class="numerao">${C.reais(t.renda ? Math.abs(livre) : t.gasto)}</p>
      <p class="sub">${t.renda ? (descontos.length ? `Já descontando ${descontos.join(' e ')}` : 'Entradas menos gastos') : 'Anote sua renda, como “+3200 salário”, para ver quanto sobra'}</p>${t.renda && mes === h.slice(0, 7) ? linhaDiaria(todos, livre) : ''}</div>
    ${t.renda ? graos(t.renda, t.gasto, reservado, guardado) : ''}
  </section>
  <dl class="tres"><div><dt>Entrou</dt><dd>${C.reais(t.renda)}</dd></div><div><dt>Saiu</dt><dd>${C.reais(t.gasto)}</dd><p>${comp}</p></div><div><dt>Contas a pagar</dt><dd>${C.reais(reservado)}</dd><p>${abertas.length ? plural(abertas.length, 'conta em aberto', 'contas em aberto') : 'Nada em aberto'}</p></div></dl>
  ${passado ? blocoResumo(todos) : ''}
  <div class="duas">
    <section class="cartao"><h2>Para onde foi</h2>${cats.length ? `<ul class="barras">${cats.map(([k, v]) => {
      const passou = lim[k] && v > lim[k];
      return `<li><button data-act="ver-cat" data-cat="${esc(k)}" title="${esc(nomeCat(k))}: ${Math.round(v / t.gasto * 100)}% dos gastos do mês"><span>${esc(nomeCat(k))}</span><b>${C.reais(v)}</b><i class="trilho"><i style="width:${Math.max(1, v / max * 100)}%"></i></i>${passou ? `<small class="ruim">▲ Passou ${C.reais(v - lim[k])} do limite</small>` : ''}</button></li>`; }).join('')}</ul>` : '<p class="nada">Nenhum gasto neste mês.</p>'}</section>
    <div class="pilha">
    <section class="cartao"><h2>Próximas contas</h2>${abertas.length ? listaContas(abertas.slice(0, 5)) : `<p class="nada">${cs.length ? 'Tudo pago neste mês.' : 'Cadastre aluguel, luz e internet para não esquecer do vencimento.'}</p><a class="link" href="#contas">${cs.length ? 'Ver contas' : 'Cadastrar conta'}</a>`}</section>
    ${ms.length ? `<section class="cartao"><h2>Metas</h2><ul class="barras">${ms.slice(0, 3).map(m => { const x = C.resumoMeta(m, h); return `<li><button data-act="ir" data-r="metas"><span>${esc(m.nome)}</span><b>${x.pct}%</b>${trilhoMeta(x)}<small>${x.falta ? `Faltam ${C.reais(x.falta)}` : '✓ Meta alcançada'}</small></button></li>`; }).join('')}</ul></section>` : ''}
    <section class="cartao"><h2>Gastos em 6 meses</h2><div class="colunas">${seis.map(x => `<button data-act="ir-mes" data-mes="${x.m}" ${x.m === mes ? 'aria-current="true"' : ''} title="${esc(nomeMes(x.m))}: ${C.reais(x.v)}" aria-label="${esc(nomeMes(x.m))}: ${C.reais(x.v)}"><small>${x.v ? curtoR(x.v) : '–'}</small><i style="height:${x.v ? Math.max(3, x.v / top * 100) : 0}px"></i><span>${esc(curto(x.m))}</span></button>`).join('')}</div></section>
    </div>
  </div>`;
}

const linhaTx = t => `<li><button class="linha" data-act="editar" data-id="${esc(t.id)}"><span><b>${esc(t.desc)}</b><small>${esc(nomeCat(t.cat))}${t.parcelas ? ` · ${t.parcela}/${t.parcelas}` : ''}</small></span><span class="valor ${t.tipo}">${t.tipo === 'renda' ? '+' : '−'} ${C.reais(t.cents)}</span></button></li>`;
function telaLancamentos() {
  const usadas = new Set((filtro.tudo ? txs() : C.doMes(txs(), mes)).map(t => t.cat));
  if (filtro.cat) usadas.add(filtro.cat);
  return (filtro.tudo ? '<div class="nav-mes"><h1>Todos os meses</h1></div>' : navMes()) + `<div class="filtros"><label><span class="so-leitor">Buscar</span><input id="busca" type="search" placeholder="Buscar" value="${esc(filtro.busca)}"></label>
  <label><span class="so-leitor">Período</span><select id="filtro-periodo"><option value="">Só este mês</option><option value="1" ${filtro.tudo ? 'selected' : ''}>Todos os meses</option></select></label>
  <label><span class="so-leitor">Categoria</span><select id="filtro-cat"><option value="">Todas as categorias</option>${estado.cats.filter(c => usadas.has(c.id)).map(c => `<option value="${esc(c.id)}" ${filtro.cat === c.id ? 'selected' : ''}>${esc(c.nome)}</option>`).join('')}</select></label><button class="bt" data-act="importar">Importar extrato</button></div><div id="lista">${listaTx()}</div>`;
}
function listaTx() {
  const q = C.normal(filtro.busca), h = hoje();
  const l = (filtro.tudo ? txs() : C.doMes(txs(), mes)).map((t, i) => [t, i]).filter(([t]) => (!filtro.cat || t.cat === filtro.cat) && (!q || C.normal(t.desc).includes(q)))
    .sort(([a, i], [b, j]) => (filtro.tudo ? (a.data > h) - (b.data > h) : 0) || (filtro.tudo && a.data > h ? a.data.localeCompare(b.data) : b.data.localeCompare(a.data)) || j - i).map(x => x[0]); // parcelas futuras vão para o fim
  if (!l.length) return `<section class="cartao vazio"><p>${q || filtro.cat ? 'Nada encontrado com esse filtro.' : filtro.tudo ? 'Nenhum lançamento ainda.' : 'Nenhum lançamento neste mês.'}</p>${(q || filtro.cat) && !filtro.tudo ? '<button class="bt forte" data-act="buscar-tudo">Buscar em todos os meses</button> ' : ''}${q || filtro.cat ? '<button class="bt" data-act="limpar-filtro">Limpar filtro</button>' : ''}</section>`;
  const t = filtro.tudo ? C.somaBusca(l, hoje()) : C.totais(l), mostra = l.slice(0, filtro.ate), dias = Map.groupBy ? Map.groupBy(mostra, x => x.data) : mostra.reduce((m, x) => m.set(x.data, [...(m.get(x.data) ?? []), x]), new Map());
  return `<p class="resumo">${plural(l.length, 'lançamento', 'lançamentos')} · saiu ${C.reais(t.gasto)}${t.renda ? ` · entrou ${C.reais(t.renda)}` : ''}${t.meses > 1 ? ` · média de ${C.reais(t.media)} por mês em ${t.meses} meses` : ''}${t.futuro ? ` · ainda vêm ${C.reais(t.futuro)}` : ''}</p>` + [...dias].map(([d, xs]) => `<section class="dia"><h2>${esc(diaBr(d))}</h2><ul class="cartao lista">${xs.map(linhaTx).join('')}</ul></section>`).join('') + (l.length > filtro.ate ? '<button class="bt" data-act="mostrar-mais">Mostrar mais</button>' : '');
}

const ESTADOS = { paga: '✓ Paga', atrasada: '! Atrasada', perto: '◷ Vence logo', aberta: 'Em aberto' };
const listaContas = l => `<ul class="lista contas">${l.map(c => `<li><button class="linha" data-act="editar-conta" data-id="${esc(c.id)}"><span><b>${esc(c.nome)}</b><small>dia ${+c.vence.slice(8)} · <em class="${c.estado}">${ESTADOS[c.estado]}</em></small></span><span class="valor">${C.reais(c.pago ? c.pago.cents : c.cents)}</span></button><button class="bt mini" id="pg-${esc(c.id)}" data-act="${c.pago ? 'despagar' : 'pagar'}" data-id="${esc(c.id)}" aria-label="${c.pago ? 'Reabrir' : 'Pagar'} ${esc(c.nome)}">${c.pago ? 'Reabrir' : 'Pagar'}</button></li>`).join('')}</ul>`;
function telaContas() {
  const cs = C.contasDoMes(contas(), txs(), mes, hoje());
  return navMes() + `<div class="cabeca"><p>Contas que se repetem todo mês. Ao marcar como paga, o gasto entra sozinho nos lançamentos.</p><button class="bt forte" data-act="nova-conta">Nova conta</button></div>` +
    (cs.length ? `<section class="cartao">${listaContas(cs)}</section>` : `<section class="cartao vazio"><p>${contas().length ? 'Nenhuma conta cadastrada para este mês.' : 'Nenhuma conta fixa ainda. Aluguel, luz e internet são um bom começo.'}</p></section>`);
}

function telaLimites() {
  const g = C.totais(C.doMes(txs(), mes)).porCat, l = limites();
  return navMes() + `<div class="cabeca"><p>Quanto você quer gastar, no máximo, em cada categoria por mês. Deixe vazio para não limitar.</p></div><section class="cartao"><ul class="limites">${estado.cats.filter(c => c.tipo === 'gasto' && (!c.oculta || l[c.id])).map(c => {
    const v = g[c.id] ?? 0, m = l[c.id], p = m ? v / m : 0, est = !m ? '' : p > 1 ? 'ruim' : p >= .8 ? 'quase' : '';
    return `<li><label for="lim-${esc(c.id)}">${esc(c.nome)}</label><span class="campo-din">R$ <input id="lim-${esc(c.id)}" data-lim="${esc(c.id)}" inputmode="decimal" placeholder="sem limite" value="${m ? C.paraCampo(m) : ''}"></span>
    ${m ? `<i class="trilho ${est}"><i style="width:${Math.min(100, p * 100)}%"></i></i>` : ''}<small class="${est}">${!m ? (v ? `Gasto no mês: ${C.reais(v)}` : '') : p > 1 ? `▲ Passou ${C.reais(v - m)}` : `${est ? '! ' : ''}${C.reais(v)} gastos, restam ${C.reais(m - v)}`}</small></li>`; }).join('')}</ul></section>`;
}

const trilhoMeta = x => `<i class="trilho meta"><i style="width:${x.pct}%"></i></i>`;
function telaMetas() {
  const h = hoje(), ms = metas(), topo = `<div class="nav-mes"><h1>Metas</h1></div><div class="cabeca"><p>Junte para uma viagem, uma compra ou uma reserva. O que você guarda sai do valor livre do mês, mas não conta como gasto.</p><button class="bt forte" data-act="nova-meta">Nova meta</button></div>`;
  if (!ms.length) return topo + '<section class="cartao vazio"><p>Nenhuma meta ainda. Crie uma e depois anote com <b>guardei 200 viagem</b>.</p></section>';
  return topo + `<div class="metas">${ms.map(m => {
    const x = C.resumoMeta(m, h), prazo = m.prazo ? nomeMes(m.prazo) : '';
    const nota = x.estado === 'pronta' ? '✓ Meta alcançada' : x.estado === 'vencida' ? `! O prazo era ${prazo}. Faltam ${C.reais(x.falta)}`
      : x.porMes === null ? `Faltam ${C.reais(x.falta)}` : `Faltam ${C.reais(x.falta)} até ${prazo}`;
    const ritmo = x.porMes === null ? '' : x.faltaNoMes ? `<p>Guarde <b>${C.reais(x.faltaNoMes)}</b> ${x.faltaNoMes < x.porMes ? 'a mais ' : ''}neste mês. O ritmo é ${C.reais(x.porMes)} por mês.</p>` : '<p>Você já guardou o necessário deste mês.</p>';
    return `<section class="cartao"><div class="meta-topo"><h2>${esc(m.nome)}</h2><button class="link" data-act="editar-meta" data-id="${esc(m.id)}" aria-label="Editar ${esc(m.nome)}">Editar</button></div>
    <p class="meta-valor"><b>${C.reais(x.guardado)}</b> de ${C.reais(m.alvo)}</p>${trilhoMeta(x)}<p class="meta-nota ${x.estado}">${nota}</p>${ritmo}
    <div class="acoes"><button class="bt forte" id="gua-${esc(m.id)}" data-act="guardar" data-id="${esc(m.id)}">Guardar</button>${x.guardado > 0 ? `<button class="bt" data-act="retirar" data-id="${esc(m.id)}">Retirar</button>` : ''}</div>
    ${m.aportes.length ? `<details><summary>${plural(m.aportes.length, 'movimento', 'movimentos')}</summary><ul class="lista">${[...m.aportes].sort((a, b) => b.data.localeCompare(a.data)).map(a => `<li><span class="linha"><span>${dataBr(a.data)}</span><span class="valor">${a.cents > 0 ? '+' : '−'} ${C.reais(Math.abs(a.cents))}</span></span><button class="link" data-act="apagar-aporte" data-id="${esc(m.id)}" data-aporte="${esc(a.id)}" aria-label="Apagar movimento de ${dataBr(a.data)}">Apagar</button></li>`).join('')}</ul></details>` : ''}</section>`; }).join('')}</div>`;
}

const fichas = tipo => `<ul class="fichas">${estado.cats.filter(c => c.tipo === tipo).map(c => `<li><button class="bt mini ${c.oculta ? 'oculta' : ''}" data-act="editar-cat" data-id="${esc(c.id)}" aria-label="Editar categoria ${esc(c.nome)}">${esc(c.nome)}${c.oculta ? ' (escondida)' : ''}</button></li>`).join('')}</ul>`;
function telaAjustes() {
  return `<div class="nav-mes"><h1>Ajustes</h1></div>
  <section class="cartao bloco"><h2>Categorias</h2><p>Toque em uma para mudar o nome ou tirar da lista. Valem para todos os espaços.</p><h3>Gastos</h3>${fichas('gasto')}<h3>Entradas</h3>${fichas('renda')}<div class="acoes"><button class="bt forte" data-act="nova-cat">Nova categoria</button></div></section>
  ${blocoInstalar()}
  <section class="cartao bloco"><h2>Extratos e planilhas</h2><p>Traga o extrato do banco em OFX ou CSV, ou leve os lançamentos deste espaço para o Excel.</p><div class="acoes"><button class="bt" data-act="importar">Importar extrato</button><button class="bt" data-act="csv">Exportar planilha (CSV)</button></div></section>
  <section class="cartao bloco"><h2>Espaços</h2><p>Cada espaço tem lançamentos, contas e limites próprios. Use para separar Casa, Viagem ou Trabalho.</p><ul class="lista">${estado.espacos.map(s => `<li><span class="linha"><span><b>${esc(s.nome)}</b><small>${plural(estado.tx.filter(t => t.espaco === s.id).length, 'lançamento', 'lançamentos')}</small></span></span><button class="bt mini" data-act="editar-espaco" data-id="${esc(s.id)}" aria-label="Editar ${esc(s.nome)}">Editar</button></li>`).join('')}</ul><div class="acoes"><button class="bt" data-act="novo-espaco">Novo espaço</button></div></section>
  <section class="cartao bloco"><h2>Onde ficam suas anotações</h2><p>Só neste navegador, neste aparelho. Se você limpar os dados do navegador, elas somem.</p></section>`;
}

const TELAS = { mes: telaMes, lancamentos: telaLancamentos, contas: telaContas, limites: telaLimites, metas: telaMetas, ajustes: telaAjustes };
const rota = () => (Object.hasOwn(TELAS, location.hash.slice(1)) ? location.hash.slice(1) : 'mes');
function desenhar() {
  const foco = document.activeElement?.id, r = rota();
  $('#espaco').innerHTML = estado.espacos.map(s => `<option value="${esc(s.id)}" ${s.id === estado.atual ? 'selected' : ''}>${esc(s.nome)}</option>`).join('') + '<option value="+">Novo espaço…</option>';
  document.querySelectorAll('.abas a, .engrenagem').forEach(a => (a.hash === `#${r}` ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
  $('#rapido').hidden = r === 'ajustes' || r === 'limites';
  $('#tela').innerHTML = (r === 'mes' ? faixas() : '') + TELAS[r]();
  if (foco && document.activeElement?.id !== foco) document.getElementById(foco)?.focus({ preventScroll: true });
}

/* ---------- janelas ---------- */
const opcoes = (tipo, sel) => estado.cats.filter(c => c.tipo === tipo && (!c.oculta || c.id === sel)).map(c => `<option value="${esc(c.id)}" ${c.id === sel ? 'selected' : ''}>${esc(c.nome)}</option>`).join('') + '<option value="+">Nova categoria…</option>';
const campoCat = (tipo, sel) => `<label>Categoria<select name="cat">${opcoes(tipo, sel)}</select></label><label class="nova-cat" hidden>Nome da nova categoria<input name="novaCat" maxlength="40" placeholder="Pets"></label>`;
const mesmaCat = (nome, tipo, menos) => estado.cats.find(c => c.tipo === tipo && c.id !== menos && C.normal(c.nome) === C.normal(nome));
// Lê a categoria da janela. "aplicar" cria a nova, dentro da mesma mudança, para o Desfazer levar tudo.
function catDoForm(f, tipo) {
  const id = f.get('cat');
  if (id !== '+') return { id, nome: nomeCat(id), aplicar() {} };
  const nome = f.get('novaCat').trim();
  if (!nome) return null;
  const ja = mesmaCat(nome, tipo), nova = ja ?? { id: novoId(), nome, tipo, propria: true };
  return { id: nova.id, nome: nova.nome, aplicar() { if (ja) delete estado.cats.find(c => c.id === ja.id).oculta; else estado.cats.push(nova); } };
}
function abrir(titulo, corpo, botao, enviar, extra = '') {
  aoEnviar = enviar;
  $('#dlg').innerHTML = `<form method="dialog" novalidate><h2 id="dlg-titulo">${esc(titulo)}</h2>${corpo}<p class="erro" role="alert"></p><div class="acoes fim">${extra}<button class="bt" type="button" data-act="fechar">Cancelar</button><button class="bt forte">${esc(botao)}</button></div></form>`;
  if (!$('#dlg').open) $('#dlg').showModal();
}
const erro = t => { $('#dlg .erro').textContent = t; return false; };
const campoValor = (v, r = 'Valor') => `<label>${r}<span class="campo-din">R$ <input name="valor" inputmode="decimal" value="${v ? C.paraCampo(v) : ''}" placeholder="0,00"></span></label>`;

function janelaTx(t, novo) {
  abrir(novo ? 'Novo lançamento' : 'Editar lançamento', `
    <fieldset class="tipos"><legend class="so-leitor">Tipo</legend><label><input type="radio" name="tipo" value="gasto" ${t.tipo === 'gasto' ? 'checked' : ''}>Gasto</label><label><input type="radio" name="tipo" value="renda" ${t.tipo === 'renda' ? 'checked' : ''}>Entrada</label></fieldset>
    ${campoValor(t.cents, novo ? 'Valor total' : 'Valor')}<label>Descrição<input name="desc" maxlength="120" value="${esc(t.desc)}"></label>
    ${campoCat(t.tipo, t.cat)}<label>Data<input type="date" name="data" value="${t.data}"></label>
    ${novo ? `<label class="so-gasto" ${t.tipo === 'renda' ? 'hidden' : ''}>Parcelas<input type="number" name="parcelas" min="1" max="99" value="${t.parcelas}"></label>` : ''}`,
  novo ? 'Anotar' : 'Salvar', f => {
    const cents = C.lerDinheiro(f.get('valor')), tipo = f.get('tipo'), ct = catDoForm(f, tipo), data = f.get('data');
    if (!cents || cents < 0) return erro('Escreva um valor maior que zero, como 45,90.');
    if (!C.dataValida(data)) return erro('Escolha uma data válida.');
    if (!ct) return erro('Escreva o nome da nova categoria.');
    const cat = ct.id, desc = f.get('desc').trim() || ct.nome, n = tipo === 'gasto' ? Number(f.get('parcelas') ?? 1) : 1;
    if (!Number.isInteger(n) || n < 1 || n > 99) return erro('As parcelas vão de 1 a 99.');
    if (novo) return anotar({ tipo, cents, desc, cat, data, parcelas: n }, ct.aplicar);
    return mudar(() => { ct.aplicar(); Object.assign(estado.tx.find(x => x.id === t.id), { tipo, cents, desc, cat, data }); }, 'Lançamento salvo.');
  }, novo ? '' : `<button class="bt perigo" type="button" data-act="apagar" data-id="${esc(t.id)}">Apagar</button>${t.grupo ? `<button class="bt perigo" type="button" data-act="apagar-grupo" data-id="${esc(t.grupo)}">Apagar todas as parcelas</button>` : ''}`);
}
function anotar(r, antes = () => {}) {
  const { parcelas, ...base } = r;
  if (Math.floor(r.cents / parcelas) < 1) { avisar('Valor pequeno demais para tantas parcelas.'); return false; }
  const outro = r.data.slice(0, 7) !== mes ? ` em ${nomeMes(r.data.slice(0, 7))}` : '';
  return mudar(() => { antes(); estado.tx.push(...C.parcelar({ ...base, espaco: estado.atual }, parcelas, novoId)); }, `${r.desc}: ${C.reais(r.cents)} anotado${outro}.`);
}
function janelaConta(c) {
  const m = mes < hoje().slice(0, 7) ? hoje().slice(0, 7) : mes;
  abrir(c ? 'Editar conta' : 'Nova conta', `<label>Nome<input name="nome" maxlength="60" value="${esc(c?.nome ?? '')}" placeholder="Aluguel"></label>${campoValor(c?.cents)}<label>Dia do vencimento<input type="number" name="dia" min="1" max="31" value="${c?.dia ?? ''}"></label>${campoCat('gasto', c?.cat ?? (estado.cats.find(x => x.id === 'moradia')?.oculta ? 'outros' : 'moradia'))}`, 'Salvar', f => {
    const nome = f.get('nome').trim(), cents = C.lerDinheiro(f.get('valor')), dia = Number(f.get('dia'));
    if (!nome) return erro('Dê um nome para a conta.');
    if (!cents || cents < 0) return erro('Escreva um valor maior que zero.');
    if (!Number.isInteger(dia) || dia < 1 || dia > 31) return erro('O dia vai de 1 a 31.');
    const ct = catDoForm(f, 'gasto');
    if (!ct) return erro('Escreva o nome da nova categoria.');
    const d = { nome, cents, dia, cat: ct.id };
    return mudar(() => { ct.aplicar(); if (c) Object.assign(estado.contas.find(x => x.id === c.id), d); else estado.contas.push({ ...d, id: novoId(), espaco: estado.atual, desde: m }); }, 'Conta salva.');
  }, c ? `<button class="bt perigo" type="button" data-act="apagar-conta" data-id="${esc(c.id)}">Apagar</button>` : '');
}
function janelaCat(c) {
  const extra = !c || C.catFixa(c.id) ? '' : c.propria ? `<button class="bt perigo" type="button" data-act="apagar-cat" data-id="${esc(c.id)}">Apagar</button>` : `<button class="bt" type="button" data-act="${c.oculta ? 'mostrar-cat' : 'esconder-cat'}" data-id="${esc(c.id)}">${c.oculta ? 'Mostrar' : 'Esconder'}</button>`;
  const n = c?.propria ? estado.tx.filter(t => t.cat === c.id).length : 0;
  abrir(c ? 'Editar categoria' : 'Nova categoria', `${c ? '' : '<fieldset class="tipos"><legend class="so-leitor">Tipo</legend><label><input type="radio" name="tipo" value="gasto" checked>Gasto</label><label><input type="radio" name="tipo" value="renda">Entrada</label></fieldset>'}<label>Nome<input name="nome" maxlength="40" value="${esc(c?.nome ?? '')}" placeholder="Pets"></label>${n ? `<p>Se apagar, ${plural(n, 'lançamento vai', 'lançamentos vão')} para ${esc(nomeCat(C.padraoDe(c.tipo)))}.</p>` : ''}`, c ? 'Salvar' : 'Criar', f => {
    const nome = f.get('nome').trim(), tipo = c?.tipo ?? f.get('tipo');
    if (!nome) return erro('Dê um nome para a categoria.');
    const ja = mesmaCat(nome, tipo, c?.id);
    if (ja) return erro(`Já existe ${ja.nome}${ja.oculta ? ', mas está escondida' : ''}.`);
    return mudar(() => { if (c) estado.cats.find(x => x.id === c.id).nome = nome; else estado.cats.push({ id: novoId(), nome, tipo, propria: true }); }, c ? 'Categoria salva.' : `Categoria ${nome} criada.`);
  }, extra);
}
const ocultar = (id, sim) => { fechar(); mudar(() => { const c = estado.cats.find(x => x.id === id); if (sim) c.oculta = true; else delete c.oculta; }, sim ? 'Categoria escondida. O que já foi anotado nela continua igual.' : 'Categoria de volta à lista.'); };

const acharMeta = id => estado.metas.find(m => m.id === id);
function janelaMeta(m) {
  abrir(m ? 'Editar meta' : 'Nova meta', `<label>Nome<input name="nome" maxlength="40" value="${esc(m?.nome ?? '')}" placeholder="Viagem"></label>${campoValor(m?.alvo, 'Quanto você quer juntar')}
    <label>Quanto já tem guardado<span class="campo-din">R$ <input name="inicial" inputmode="decimal" value="${m?.inicial ? C.paraCampo(m.inicial) : ''}" placeholder="0,00"></span></label><label>Até quando (opcional)<input type="month" name="prazo" value="${m?.prazo ?? ''}" placeholder="2027-06"></label>`, 'Salvar', f => {
    const nome = f.get('nome').trim(), alvo = C.lerDinheiro(f.get('valor')), ini = f.get('inicial').trim(), inicial = ini ? C.lerDinheiro(ini) : 0, prazo = f.get('prazo').trim() || null;
    if (!nome) return erro('Dê um nome para a meta.');
    if (!alvo || alvo < 0) return erro('Escreva quanto quer juntar, como 3000.');
    if (inicial === null || inicial < 0) return erro('Escreva o que já tem guardado como 500 ou 500,00.');
    if (prazo && !C.dataValida(`${prazo}-01`)) return erro('Escreva o prazo como ano e mês: 2027-06.');
    if (prazo && prazo !== m?.prazo && prazo < hoje().slice(0, 7)) return erro('Esse prazo já passou.');
    if (m && C.guardadoEm({ ...m, inicial }) < 0) return erro('Você já retirou mais do que isso desta meta.');
    const d = { nome, alvo, inicial, prazo };
    return mudar(() => { if (m) Object.assign(acharMeta(m.id), d); else estado.metas.push({ ...d, id: novoId(), espaco: estado.atual, aportes: [] }); }, m ? 'Meta salva.' : `Meta ${nome} criada.`);
  }, m ? `<button class="bt perigo" type="button" data-act="apagar-meta" data-id="${esc(m.id)}">Apagar</button>` : '');
}
function aportar(m, cents, data) {
  if (C.guardadoEm(m) + cents < 0) return false;
  return mudar(() => acharMeta(m.id).aportes.push({ id: novoId(), cents, data }), `${C.reais(Math.abs(cents))} ${cents > 0 ? 'guardados em' : 'retirados de'} ${m.nome}.`);
}
function janelaAporte(m, sinal) {
  const x = C.resumoMeta(m, hoje());
  abrir(sinal > 0 ? `Guardar em ${m.nome}` : `Retirar de ${m.nome}`, `${campoValor(sinal > 0 ? x.faltaNoMes : 0)}<label>Data<input type="date" name="data" value="${hoje()}" max="${hoje()}"></label>`, sinal > 0 ? 'Guardar' : 'Retirar', f => {
    const cents = C.lerDinheiro(f.get('valor')), data = f.get('data');
    if (!cents || cents < 0) return erro('Escreva um valor maior que zero.');
    if (!C.dataValida(data) || data > hoje()) return erro('Escolha uma data até hoje.');
    if (sinal < 0 && cents > x.guardado) return erro(`Você tem ${C.reais(x.guardado)} nesta meta.`);
    return aportar(m, sinal * cents, data);
  });
}
function janelaEspaco(s) {
  abrir(s ? 'Editar espaço' : 'Novo espaço', `<label>Nome<input name="nome" maxlength="40" value="${esc(s?.nome ?? '')}" placeholder="Casa"></label>`, s ? 'Salvar' : 'Criar', f => {
    const nome = f.get('nome').trim();
    if (!nome) return erro('Dê um nome para o espaço.');
    return mudar(() => { if (s) estado.espacos.find(x => x.id === s.id).nome = nome; else { const id = novoId(); estado.espacos.push({ id, nome }); estado.atual = id; } }, s ? 'Espaço salvo.' : `Espaço ${nome} criado.`);
  }, s && estado.espacos.length > 1 ? `<button class="bt perigo" type="button" data-act="apagar-espaco" data-id="${esc(s.id)}">Apagar com tudo dentro</button>` : '');
}
function janelaImportar() {
  const { itens, ignoradas, positivoEhGasto, arquivo } = importacao;
  const l = importacao.linhas = C.prepararImportacao(itens, positivoEhGasto, txs(), estado.cats);
  const rot = { repetido: 'Já importado', talvez: 'Talvez já anotado' };
  abrir('Importar extrato', `<p>${esc(arquivo)}: ${plural(l.length, 'lançamento', 'lançamentos')} para o espaço <b>${esc(espacoAtual().nome)}</b>.${ignoradas ? ` ${plural(ignoradas, 'linha ignorada', 'linhas ignoradas')} por não ter data ou valor.` : ''}</p>
  <label class="check"><input type="checkbox" id="inverter" ${positivoEhGasto ? 'checked' : ''}>É fatura de cartão: valores positivos são gastos</label>
  <ul class="previa-imp">${l.map((x, i) => `<li><label class="check"><input type="checkbox" name="i" value="${i}" ${x.situacao === 'novo' ? 'checked' : ''} ${x.situacao === 'repetido' ? 'disabled' : ''}><span><b>${esc(x.desc)}</b><small>${dataBr(x.data)} · ${esc(nomeCat(x.cat))}${rot[x.situacao] ? ` · <em>${rot[x.situacao]}</em>` : ''}</small></span></label><span class="valor ${x.tipo}">${x.tipo === 'renda' ? '+' : '−'} ${C.reais(x.cents)}</span></li>`).join('')}</ul>`, 'Importar marcados', f => {
    const esc_ = f.getAll('i').map(Number).map(i => importacao.linhas[i]);
    if (!esc_.length) return erro('Marque pelo menos um lançamento.');
    mes = esc_.map(x => x.data).sort().at(-1).slice(0, 7);
    return mudar(() => estado.tx.push(...esc_.map(({ situacao, ...x }) => ({ ...x, id: novoId(), espaco: estado.atual }))), `${plural(esc_.length, 'lançamento importado', 'lançamentos importados')}.`);
  });
}

function baixar(nome, conteudo, tipo) {
  const url = URL.createObjectURL(new Blob([conteudo], { type: tipo })), a = Object.assign(document.createElement('a'), { href: url, download: nome });
  a.click(); setTimeout(() => URL.revokeObjectURL(url), 2000);
}
function criarExemplo() {
  const id = novoId(), h = hoje(), m0 = h.slice(0, 7), tx = [], add = (m, dia, tipo, desc, cents, cat) => { const data = C.diaNoMes(m, dia); if (data <= h) tx.push({ id: novoId(), espaco: id, tipo, desc, cents, cat, data }); };
  for (let k = -5; k <= 0; k++) {
    const m = C.somaMes(m0, k), v = (b, p) => b + ((k + 6) * p * 37) % (p * 100);
    add(m, 1, 'renda', 'Salário', 320000, 'salario'); add(m, 1, 'gasto', 'Mercado do mês', v(38000, 90), 'mercado'); add(m, 1, 'gasto', 'Almoço', v(3200, 12), 'comida');
    add(m, 2, 'gasto', 'Uber', v(2100, 9), 'transporte'); add(m, 6, 'gasto', 'Farmácia', v(4300, 40), 'saude'); add(m, 9, 'gasto', 'iFood', v(5400, 30), 'comida');
    add(m, 12, 'gasto', 'Gasolina', v(15000, 50), 'transporte'); add(m, 15, 'gasto', 'Cinema', v(4200, 25), 'lazer'); add(m, 19, 'gasto', 'Feira', v(9600, 35), 'mercado'); add(m, 22, 'gasto', 'Presente', v(8000, 70), 'compras');
  }
  mudar(() => {
    estado.espacos.push({ id, nome: 'Exemplo' }); estado.atual = id; estado.tx.push(...tx);
    for (const [nome, cents, dia, cat] of [['Aluguel', 95000, 5, 'moradia'], ['Internet', 9990, 15, 'moradia'], ['Academia', 8990, 28, 'saude']]) estado.contas.push({ id: novoId(), espaco: id, nome, cents, dia, cat, desde: m0 });
    estado.metas.push({ id: novoId(), espaco: id, nome: 'Viagem', alvo: 240000, inicial: 60000, prazo: C.somaMes(m0, 5), aportes: [{ id: novoId(), cents: 20000, data: `${m0}-01` }] });
    estado.limites[id] = { mercado: 45000, comida: 20000, transporte: 25000 };
  }, 'Criei um espaço chamado Exemplo. Seu espaço Pessoal continua vazio.');
}

/* ---------- ações ---------- */
const fechar = () => $('#dlg').close();
const A = {
  desfazer: () => { const f = desfazer; desfazer = null; f?.(); },
  fechar, exemplo: criarExemplo,
  mes: d => { mes = C.somaMes(mes, +d.n); desenhar(); },
  'mes-hoje': () => { mes = hoje().slice(0, 7); desenhar(); },
  'ir-mes': d => { mes = d.mes; desenhar(); },
  'ver-cat': d => { filtro = { ...semFiltro(), cat: d.cat }; location.hash = 'lancamentos'; },
  'limpar-filtro': () => { filtro = semFiltro(); desenhar(); },
  'buscar-tudo': () => { filtro.tudo = true; desenhar(); $('#busca').focus(); },
  'mostrar-mais': () => { filtro.ate += 200; $('#lista').innerHTML = listaTx(); },
  'ver-resumo': () => { marcarResumo(); mes = C.somaMes(hoje().slice(0, 7), -1); desenhar(); },
  'fechar-resumo': () => { marcarResumo(); desenhar(); },
  novo: () => { const r = ler($('#texto').value); janelaTx(r ?? { tipo: 'gasto', cents: 0, desc: $('#texto').value.trim(), cat: 'outros', data: hoje(), parcelas: 1 }, true); },
  editar: d => janelaTx(estado.tx.find(t => t.id === d.id), false),
  apagar: d => { fechar(); mudar(() => { estado.tx = estado.tx.filter(t => t.id !== d.id); }, 'Lançamento apagado.'); },
  'apagar-grupo': d => { fechar(); mudar(() => { estado.tx = estado.tx.filter(t => t.grupo !== d.id); }, 'Parcelas apagadas.'); },
  'nova-conta': () => janelaConta(null),
  'editar-conta': d => janelaConta(estado.contas.find(c => c.id === d.id)),
  'apagar-conta': d => { fechar(); mudar(() => { estado.contas = estado.contas.filter(c => c.id !== d.id); }, 'Conta apagada. Os pagamentos já feitos continuam nos lançamentos.'); },
  pagar: d => {
    const c = estado.contas.find(x => x.id === d.id), h = hoje(), data = mes === h.slice(0, 7) ? h : C.diaNoMes(mes, c.dia);
    mudar(() => estado.tx.push({ id: novoId(), espaco: c.espaco, tipo: 'gasto', cents: c.cents, desc: c.nome, cat: c.cat, data, contaId: c.id, contaMes: mes }), `${c.nome} paga.`);
  },
  despagar: d => mudar(() => { estado.tx = estado.tx.filter(t => !(t.contaId === d.id && t.contaMes === mes)); }, 'Conta reaberta.'),
  ir: d => { location.hash = d.r; },
  'nova-cat': () => janelaCat(null),
  'editar-cat': d => janelaCat(estado.cats.find(c => c.id === d.id)),
  'esconder-cat': d => ocultar(d.id, true), 'mostrar-cat': d => ocultar(d.id, false),
  'apagar-cat': d => { fechar(); mudar(() => {
    const c = estado.cats.find(x => x.id === d.id), para = C.padraoDe(c.tipo);
    for (const x of [...estado.tx, ...estado.contas]) if (x.cat === c.id) x.cat = para;
    for (const l of Object.values(estado.limites)) delete l[c.id];
    estado.cats = estado.cats.filter(x => x.id !== c.id); if (filtro.cat === c.id) filtro.cat = ''; }, 'Categoria apagada.'); },
  'nova-meta': () => janelaMeta(null),
  'editar-meta': d => janelaMeta(acharMeta(d.id)),
  'apagar-meta': d => { fechar(); mudar(() => { estado.metas = estado.metas.filter(m => m.id !== d.id); }, 'Meta apagada.'); },
  guardar: d => janelaAporte(acharMeta(d.id), 1), retirar: d => janelaAporte(acharMeta(d.id), -1),
  'apagar-aporte': d => {
    const m = acharMeta(d.id), resto = m.aportes.filter(a => a.id !== d.aporte);
    if (C.guardadoEm({ ...m, aportes: resto }) < 0) { avisar('Não dá para apagar: a meta ficaria negativa. Apague a retirada antes.'); return; }
    mudar(() => { acharMeta(d.id).aportes = resto; }, 'Movimento apagado.');
  },
  'novo-espaco': () => janelaEspaco(null),
  'editar-espaco': d => janelaEspaco(estado.espacos.find(s => s.id === d.id)),
  'apagar-espaco': d => { fechar(); mudar(() => {
    estado.espacos = estado.espacos.filter(s => s.id !== d.id); estado.tx = estado.tx.filter(t => t.espaco !== d.id); estado.contas = estado.contas.filter(c => c.espaco !== d.id); estado.metas = estado.metas.filter(m => m.espaco !== d.id); delete estado.limites[d.id];
    if (estado.atual === d.id) estado.atual = estado.espacos[0].id; }, 'Espaço apagado.'); },
  instalar: async () => {
    if (convite) { const c = convite; convite = null; await c.prompt(); desenhar(); return; }
    abrir('Instalar o Granu', ehApple
      ? '<ol><li>Abra esta página no Safari.</li><li>Toque em <b>Compartilhar</b>.</li><li>Escolha <b>Adicionar à Tela de Início</b>.</li></ol>'
      : '<ol><li>Abra esta página no Chrome do celular.</li><li>Toque no menu <b>⋮</b>.</li><li>Escolha <b>Instalar aplicativo</b> ou <b>Adicionar à tela inicial</b>.</li></ol>', 'Entendi', () => true);
  },
  'sem-convite': () => { dispensou = true; try { localStorage.setItem('granu.semconvite', '1'); } catch { /* vale só nesta visita */ } desenhar(); },
  importar: () => $('#arq-extrato').click(),
  csv: () => (txs().length ? baixar(`granu-${C.normal(espacoAtual().nome).replace(/[^a-z0-9]+/g, '-')}-${hoje()}.csv`, C.gerarCSV(txs(), estado.cats), 'text/csv;charset=utf-8') : avisar('Este espaço ainda não tem lançamentos.')),
};
document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b) A[b.dataset.act]?.(b.dataset); });

$('#dlg').addEventListener('submit', e => { e.preventDefault(); if (aoEnviar?.(new FormData(e.target)) !== false) { if (e.target.elements.parcelas) limparRapido(); fechar(); } });
$('#dlg').addEventListener('change', e => {
  if (e.target.id === 'inverter') { importacao.positivoEhGasto = e.target.checked; janelaImportar(); $('#inverter').focus(); }
  const nc = $('#dlg .nova-cat');
  if (e.target.name === 'cat') { nc.hidden = e.target.value !== '+'; if (!nc.hidden) nc.querySelector('input').focus(); }
  if (e.target.name === 'tipo' && nc) { const f = e.target.form; nc.hidden = true; f.elements.cat.innerHTML = opcoes(e.target.value, C.sugereCat(f.elements.desc.value, e.target.value, txs(), estado.cats)); const p = f.querySelector('.so-gasto'); if (p) p.hidden = e.target.value === 'renda'; }
});

const textoGuardar = g => !g.cents ? 'Falta o valor. Exemplo: guardei 200 viagem' : !g.meta ? (metas().length ? `Qual meta? Use o nome dela: ${metas().map(m => m.nome).join(', ')}` : 'Crie uma meta na aba Metas para guardar dinheiro nela.') : `Guardar · ${C.reais(g.cents)} · ${g.meta.nome} · ${diaBr(g.data).toLowerCase()}`;
function previa() {
  const v = $('#texto').value.trim(), g = C.lerGuardar(v, hoje(), metas()), r = v ? ler(v) : null;
  if (g) { $('#previa').textContent = textoGuardar(g); return; }
  $('#previa').textContent = !v ? 'Também funciona: uber 23,50 ontem · tênis 300 em 3x · +3200 salário'
    : !r ? 'Falta o valor. Exemplo: 45 mercado'
    : [r.tipo === 'renda' ? 'Entrada' : 'Gasto', r.parcelas > 1 ? `${C.reais(r.cents)} em ${r.parcelas}x` : C.reais(r.cents), r.desc, nomeCat(r.cat), diaBr(r.data).toLowerCase()].join(' · ');
}
function limparRapido() { $('#texto').value = ''; previa(); }
$('#texto').addEventListener('input', previa);
$('#rapido').addEventListener('submit', e => { e.preventDefault(); const g = C.lerGuardar($('#texto').value, hoje(), metas()); if (g) { if (g.cents && g.meta && aportar(g.meta, g.cents, g.data)) limparRapido(); else previa(); $('#texto').focus(); return; } const r = ler($('#texto').value); if (!r) { previa(); $('#texto').focus(); if (!$('#texto').value.trim()) $('#previa').textContent = 'Escreva o valor e o que foi. Exemplo: 45 mercado'; return; } if (anotar(r)) limparRapido(); $('#texto').focus(); });

$('#espaco').addEventListener('change', e => { if (e.target.value === '+') { desenhar(); janelaEspaco(null); return; } const v = e.target.value; filtro = semFiltro(); mudar(() => { estado.atual = v; }); previa(); });
$('#tela').addEventListener('input', e => { if (e.target.id === 'busca') { filtro.busca = e.target.value; $('#lista').innerHTML = listaTx(); } });
$('#tela').addEventListener('change', e => {
  if (e.target.id === 'filtro-periodo') { filtro.tudo = !!e.target.value; filtro.ate = 200; desenhar(); }
  if (e.target.id === 'filtro-cat') { filtro.cat = e.target.value; $('#lista').innerHTML = listaTx(); }
  const k = e.target.dataset.lim;
  if (k) {
    const s = e.target.value.trim(), v = s ? C.lerDinheiro(s) : null;
    if (s && (!v || v < 0)) { avisar('Escreva o limite como 400 ou 400,00.'); return; }
    setTimeout(() => mudar(() => { const l = (estado.limites[estado.atual] ??= {}); if (v) l[k] = v; else delete l[k]; }, v ? 'Limite salvo.' : 'Limite removido.')); // depois do Tab mover o foco
  }
});

$('#arq-extrato').addEventListener('change', async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try {
    if (f.size > 5e6) throw new Error('Arquivo grande demais (máximo de 5 MB).');
    const r = C.lerExtrato(C.decodifica(await f.arrayBuffer()));
    if (!r.itens.length) throw new Error('Não encontrei lançamentos nesse arquivo.');
    importacao = { ...r, arquivo: f.name }; janelaImportar();
  } catch (x) { avisar(x.message); }
});
addEventListener('hashchange', () => { desenhar(); scrollTo(0, 0); });
aoMudarEmOutraAba(() => { estado = carregar().estado; desfazer = null; $('#aviso').hidden = true; if ($('#dlg').open) fechar(); desenhar(); });
desenhar(); previa();
if (problema) avisar('Os dados salvos estavam danificados. Guardei uma cópia deles neste navegador e abri do zero.');
if (matchMedia('(pointer: fine)').matches) $('#texto').focus({ preventScroll: true });
if (naWeb) {
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); convite = e; if (!$('#dlg').open) desenhar(); });
  addEventListener('appinstalled', () => { convite = null; desenhar(); avisar('Granu instalado.'); });
  navigator.storage?.persist?.().catch(() => {}); // pede para o navegador não apagar as anotações
  document.head.append(Object.assign(document.createElement('link'), { rel: 'manifest', href: 'manifest.webmanifest' }));
  navigator.serviceWorker?.register('sw.js').catch(() => {});
}

})();
