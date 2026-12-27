// Regras do Granu: dinheiro (sempre em centavos), datas, contas e importação.
// Nada aqui toca na tela nem no armazenamento, para poder ser testado sozinho.

export const CATS = [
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
export const padraoDe = tipo => (tipo === 'renda' ? 'outras-rendas' : 'outros');
export const nomeCat = (id, cats = CATS) => cats.find(c => c.id === id)?.nome ?? 'Outros';
export const catsIniciais = () => CATS.map(({ id, nome, tipo }) => ({ id, nome, tipo }));
export const catFixa = id => id === 'outros' || id === 'outras-rendas'; // para onde vai o que sobra; não some

export const normal = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();

/* ---------- dinheiro ---------- */
const fmt = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
export const reais = c => fmt.format(c / 100);
export const paraCampo = c => (c / 100).toFixed(2).replace('.', ',');

// "1.234,56", "1234.56", "R$ 45", "-12,00" -> centavos com sinal, ou null.
export function lerDinheiro(txt) {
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
export const iso = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
export const diasNoMes = mes => { const [a, m] = mes.split('-').map(Number); return new Date(a, m, 0).getDate(); };
export function somaMes(mes, n) {
  const [a, m] = mes.split('-').map(Number);
  const t = a * 12 + (m - 1) + n;
  return `${Math.floor(t / 12)}-${p2((t % 12) + 1)}`;
}
export const diaNoMes = (mes, dia) => `${mes}-${p2(Math.min(dia, diasNoMes(mes)))}`;
export function somaDias(data, n) {
  const [a, m, d] = data.split('-').map(Number);
  return iso(new Date(a, m - 1, d + n));
}
export function dataValida(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s ?? '');
  return !!m && +m[1] >= 1900 && +m[2] >= 1 && +m[2] <= 12 && +m[3] >= 1 && +m[3] <= diasNoMes(`${m[1]}-${m[2]}`);
}
export function lerData(txt) {
  const s = String(txt ?? '').trim();
  let m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s), r = null;
  if (m) r = `${m[1]}-${m[2]}-${m[3]}`;
  else if ((m = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4}|\d{2})\b/.exec(s))) r = `${m[3].length === 2 ? '20' + m[3] : m[3]}-${p2(m[2])}-${p2(m[1])}`;
  return dataValida(r) ? r : null;
}

/* ---------- categoria automática ---------- */
export function sugereCat(desc, tipo, historico = [], cats = CATS) {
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
export function lerRapido(texto, hoje, historico = [], cats = CATS) {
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
export const guardadoEm = meta => (meta.inicial ?? 0) + meta.aportes.reduce((a, x) => a + x.cents, 0);
export const guardadoNoMes = (metas, mes) => metas.reduce((a, m) => a + doMes(m.aportes, mes).reduce((b, x) => b + x.cents, 0), 0);
// O valor por mês é fechado no começo do mês, para não mudar a cada vez que a pessoa guarda.
export function resumoMeta(meta, hoje) {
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
export function lerGuardar(texto, hoje, metas) {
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
export function parcelar(base, n, novoId) {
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
export const doMes = (tx, mes) => tx.filter(t => t.data.startsWith(mes));
export function totais(tx) {
  const r = { renda: 0, gasto: 0, porCat: {} };
  for (const t of tx) {
    r[t.tipo] += t.cents;
    if (t.tipo === 'gasto') r.porCat[t.cat] = (r.porCat[t.cat] ?? 0) + t.cents;
  }
  return r;
}
export function contasDoMes(contas, tx, mes, hoje) {
  return contas.filter(c => c.desde <= mes).map(c => {
    const pago = tx.find(t => t.contaId === c.id && t.contaMes === mes) ?? null;
    const vence = diaNoMes(mes, c.dia);
    const estado = pago ? 'paga' : vence < hoje ? 'atrasada' : vence <= somaDias(hoje, 3) ? 'perto' : 'aberta';
    return { ...c, vence, pago, estado };
  }).sort((a, b) => a.vence.localeCompare(b.vence));
}
// Mês em andamento compara só até o mesmo dia do mês anterior.
export function gastoAnterior(tx, mes, hoje) {
  const ant = somaMes(mes, -1), parcial = mes === hoje.slice(0, 7);
  const ate = parcial ? diaNoMes(ant, +hoje.slice(8)) : `${ant}-31`;
  const lista = doMes(tx, ant);
  return { parcial, mes: ant, ate, temDados: lista.length > 0, ...totais(lista.filter(t => t.data <= ate)) };
}

// Quanto dá para gastar por dia até o fim do mês. O gasto de hoje volta para a conta,
// para o valor do dia não encolher a cada lançamento. Contas fixas ficam fora: já estão reservadas.
export function ritmoDiario(tx, livre, hoje) {
  const mes = hoje.slice(0, 7), dias = diasNoMes(mes) - +hoje.slice(8) + 1;
  const gastoHoje = tx.filter(t => t.tipo === 'gasto' && t.data === hoje && !t.contaId).reduce((a, t) => a + t.cents, 0);
  const porDia = Math.max(0, Math.floor((livre + gastoHoje) / dias));
  return { dias, gastoHoje, porDia, restaHoje: porDia - gastoHoje };
}
export function resumoMes(tx, mes) {
  const agora = totais(doMes(tx, mes)), listaAnt = doMes(tx, somaMes(mes, -1)), ant = totais(listaAnt);
  const difs = listaAnt.length ? [...new Set([...Object.keys(agora.porCat), ...Object.keys(ant.porCat)])]
    .map(cat => ({ cat, dif: (agora.porCat[cat] ?? 0) - (ant.porCat[cat] ?? 0) })).sort((a, b) => b.dif - a.dif) : [];
  const maior = doMes(tx, mes).filter(t => t.tipo === 'gasto').sort((a, b) => b.cents - a.cents)[0] ?? null;
  return { subiu: difs[0]?.dif > 0 ? difs[0] : null, caiu: difs.at(-1)?.dif < 0 ? difs.at(-1) : null, maior };
}
// Soma de uma busca em vários meses. Parcelas que ainda não chegaram ficam separadas.
export function somaBusca(lista, hoje) {
  const ja = lista.filter(t => t.data <= hoje), t = totais(ja), meses = ja.filter(x => x.tipo === 'gasto').map(x => x.data.slice(0, 7)).sort();
  let n = 0;
  if (meses.length) { const [a, m] = meses[0].split('-').map(Number), [b, k] = hoje.split('-').map(Number); n = (b * 12 + k) - (a * 12 + m) + 1; }
  return { ...t, futuro: totais(lista.filter(x => x.data > hoje)).gasto, meses: n, media: n ? Math.round(t.gasto / n) : 0 };
}

/* ---------- importação ---------- */
export function decodifica(buf) {
  try { return new TextDecoder('utf-8', { fatal: true }).decode(buf); }
  catch { return new TextDecoder('windows-1252').decode(buf); }
}
export function lerCSV(texto) {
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
export function lerExtrato(texto) {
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
export function prepararImportacao(itens, positivoEhGasto, tx, cats = CATS) {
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
export function gerarCSV(tx, cats = CATS) {
  const cel = s => { s = String(s); if (/^[=+\-@\t]/.test(s)) s = `'${s}`; return /[;"\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  const ord = [...tx].sort((a, b) => a.data.localeCompare(b.data));
  return '\ufeff' + ['Data;Descrição;Categoria;Tipo;Valor', ...ord.map(t => [
    t.data.split('-').reverse().join('/'), cel(t.desc), cel(nomeCat(t.cat, cats)), t.tipo === 'renda' ? 'Entrada' : 'Gasto',
    (t.tipo === 'gasto' ? '-' : '') + paraCampo(t.cents)].join(';'))].join('\r\n');
}

/* ---------- formato dos dados salvos ---------- */
export const estadoInicial = () => ({ v: 1, atual: 'pessoal', espacos: [{ id: 'pessoal', nome: 'Pessoal' }], tx: [], contas: [], limites: {}, cats: catsIniciais(), metas: [] });
export function validarEstado(e) {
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
