// Explorador de documentos: pastas do Drive, quem cita quem, renomear, mover, juntar e dividir com os links junto, versões e modelos.
// Nada é apagado: o que sai vai para "_Arquivados" ou "_Lixeira", e a última mudança pode ser desfeita.
import { readdir, stat, readFile, writeFile, mkdir, rename } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { createHash, randomUUID } from 'node:crypto';
import { join, dirname, sep, resolve, posix } from 'node:path';
import { FORA, semAcento } from './acervo.mjs';
import { BARRADO } from './nuvem.mjs';

const SQD = '00-Agentes/xquads-squads/', DOC = /\.(md|txt)$/i, MD = /\.md$/i;
export const IMAGEM = /\.(png|jpe?g|webp|gif|avif)$/i;
/** O que pode ser aberto no programa do Windows com um toque. Programa e página com código ficam de fora. */
export const ABRE = /\.(pdf|docx?|xlsx?|pptx?|odt|ods|odp|csv|png|jpe?g|webp|gif|avif|mp4|mov|m4v|mp3|wav|m4a|md|txt|gdoc|gsheet|gslides|psd|ai)$/i;
const base = (r) => r.split('/').pop(), pasta = (r) => r.split('/').slice(0, -1).join('/'), semExt = (r) => r.replace(/\.(md|txt)$/i, '');
const nfc = (s) => String(s).normalize('NFC'), liso = (s) => nfc(s).toLowerCase(), selo = (t) => createHash('sha1').update(t).digest('hex');
/** O Vertex procura estes lugares pelo nome. Mudar o nome aqui pararia a equipe. */
const FIXAS = ['00-Agentes', '00-Skills', '00-Estado', 'Entrevistas da Íris', 'D27 no celular', 'Referências para entrar', '04 — Banco de ideias e pesquisas/Fichas de referências'], FIXOS = /^(?:VOZ-E-LINGUAGEM\.md|INDEX\.md|CLAUDE\.md|AGENTS\.md|D27_CHECKPOINT\.md)$/i;
export const preso = (rel) => { const r = nfc(rel); return FIXAS.some((p) => liso(r) === liso(p) || liso(r).startsWith(liso(p) + '/')) || FIXOS.test(base(r)); };

export const CAB = /^(\uFEFF?---\r?\n)([\s\S]*?)(\r?\n---[ \t]*(?:\r?\n|$))/;
const tira = (s) => s.trim().replace(/^["']|["']$/g, '').trim();
/** Lê o cabeçalho simples: "chave: valor" e listas curtas. */
export function propriedades(t) {
  const m = CAB.exec(t), o = {}; if (!m) return o; let k = '';
  for (const l of m[2].split(/\r?\n/)) { const a = /^([\p{L}_][\p{L}\p{N}_ -]*):\s*(.*)$/u.exec(l), b = /^\s+-\s+(.+)$/.exec(l);
    if (a) { k = a[1].trim().toLowerCase(); const v = a[2].trim(); o[k] = /^\[.*\]$/.test(v) ? v.slice(1, -1).split(',').map(tira).filter(Boolean) : tira(v); } else if (b && k) { if (!Array.isArray(o[k])) o[k] = o[k] ? [o[k]] : []; o[k].push(tira(b[1])); } }
  return o;
}
/** Troca ou acrescenta uma linha do cabeçalho. O resto do documento não muda. */
export function comPropriedade(t, k, v) {
  const nl = /\r\n/.test(t) ? '\r\n' : '\n', val = Array.isArray(v) ? '[' + v.join(', ') + ']' : /[:#"'[\]{}]/.test(v) ? JSON.stringify(v) : v, linha = `${k}: ${val}`, m = CAB.exec(t);
  if (!m) return v.length ? `---${nl}${linha}${nl}---${nl}${nl}${t.replace(/^\uFEFF/, '')}` : t;
  const L = m[2].split(/\r?\n/), i = L.findIndex((x) => x.toLowerCase().startsWith(k + ':')); let n = i < 0 ? 0 : 1; if (i >= 0) while (i + n < L.length && /^\s+-\s/.test(L[i + n])) n++;
  if (i < 0) { if (v.length) L.push(linha); } else L.splice(i, n, ...(v.length ? [linha] : []));
  return m[1] + L.join(nl) + m[3] + t.slice(m[0].length);
}
export const titulos = (t) => { let cod = false, n = -1; const o = []; for (const l of t.replace(CAB, '').split('\n')) { if (/^\s*(```|~~~)/.test(l)) { cod = !cod; continue; } if (cod) continue; const m = /^(#{1,6})\s+(.+?)\s*#*\s*$/.exec(l); if (m) o.push({ i: ++n, n: m[1].length, t: m[2].replace(/[*_`]/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1') }); } return o; };

/** Os três jeitos de citar outro documento: [[nota]], [texto](nota.md) e NOTA.md solto no texto. Bloco de código não conta. */
const LINK = /(!?\[\[)([^\]|#\n]+)(#[^\]|\n]*)?(\|[^\]\n]*)?\]\]|(\]\()(<[^>\n]+>|[^)\s\n]+)(\))|(?<![\p{L}\p{N}_./-])((?:[\p{L}\p{N}_.-]+\/)*[\p{L}\p{N}_-][\p{L}\p{N}_.-]*\.md)(?![\p{L}\p{N}_-])/gu;
function foraDeCodigo(t, f) { let cod = false; return t.split('\n').map((l) => { if (/^\s*(```|~~~)/.test(l)) { cod = !cod; return l; } return cod ? l : f(l); }).join('\n'); }
const solta = (s) => { try { return decodeURIComponent(s); } catch { return s; } };
/** Acha o arquivo que um link quer dizer. Nome repetido em duas pastas só vale com o caminho. */
export function achador(todos) {
  const exato = new Map(), nome = new Map(); for (const r of todos) { exato.set(liso(r), r); for (const k of new Set([liso(base(r)), liso(semExt(base(r)))])) nome.set(k, [...(nome.get(k) || []), r]); }
  return (alvo, de) => { let a = nfc(solta(String(alvo).trim())).replace(/\\/g, '/').replace(/^<|>$/g, '').split('#')[0].trim(); if (!a || /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(a)) return null;
    const rel = posix.normalize(posix.join(pasta(de), a)); for (const c of [rel, a.replace(/^\.?\//, '')]) for (const x of [c, c + '.md']) { const e = exato.get(liso(x)); if (e) return e; }
    const l = nome.get(liso(base(a))) || []; if (l.length === 1) return l[0]; if (a.includes('/')) { const f = l.filter((x) => liso(x).endsWith('/' + liso(a.replace(/^(\.\.?\/)+/, ''))) || liso(semExt(x)).endsWith('/' + liso(a.replace(/^(\.\.?\/)+/, '')))); return f.length === 1 ? f[0] : null; }
    const perto = l.filter((x) => pasta(x) === pasta(de)); return perto.length === 1 ? perto[0] : null; };
}
export function linksDe(t, de, acha) { const o = new Map(); foraDeCodigo(t, (l) => { for (const m of l.matchAll(LINK)) { const r = acha(m[2] ?? m[6] ?? m[8], de); if (r && r !== de && !o.has(r)) o.set(r, l.trim().replace(/\s+/g, ' ').slice(0, 170)); } return l; }); return o; }
/** Reescreve os links de um texto. `novo` diz para onde cada arquivo foi; `daqui` é onde este texto vai morar. */
export function trocaLinks(t, de, daqui, acha, novo, unico) {
  let n = 0; const texto = foraDeCodigo(t, (l) => l.replace(LINK, (tudo, a, wiki, sec = '', apel = '', b, md, c, solto) => {
    const alvo = wiki ?? md ?? solto, r = acha(alvo, de); if (!r) return tudo; const p = novo.get(r) || r; if (p === r && (daqui === de || !md)) return tudo; let sai;
    if (wiki != null) { const ext = MD.test(wiki.trim()), cam = wiki.includes('/') || !unico(p), x = cam ? p : base(p); sai = a + (ext ? x : semExt(x)) + sec + apel + ']]'; }
    else if (md != null) { const seco = md.replace(/^<|>$/g, ''), anc = seco.includes('#') ? seco.slice(seco.indexOf('#')) : '', x = posix.relative(pasta(daqui), p) || base(p), y = /^\.\//.test(seco) && !x.startsWith('.') ? './' + x : x; sai = b + (md.startsWith('<') ? `<${y}${anc}>` : /%[0-9a-f]{2}/i.test(seco) || /[\s()]/.test(y) ? encodeURI(y).replace(/[()]/g, (z) => (z === '(' ? '%28' : '%29')) + anc : y + anc) + c; }
    else { if (!solto.includes('/')) sai = base(p); else if (liso(solto) === liso(r)) sai = p; else if (pasta(p) === pasta(r)) sai = solto.split('/').slice(0, -1).concat(base(p)).join('/'); else sai = p; }
    if (sai !== tudo) n++; return sai; })); return { texto, n };
}

const MODELOS = [
  ['Roteiro de Reels', 'roteiro', '## Gancho\n\n\n## Cena a cena\n1. \n2. \n3. \n\n## Fecho\n\n\n## Referência\n'],
  ['Carrossel', 'carrossel', '## Capa\n\n\n## Slides\n1. \n2. \n3. \n4. \n5. \n\n## Último slide\n\n\n## Legenda\n'],
  ['Sequência de Stories', 'stories', '## Para que serve\n\n\n## Stories\n1. \n2. \n3. \n4. \n5. \n\n## Caixinha ou resposta esperada\n'],
  ['Ideia', 'ideia', '## A ideia em uma frase\n\n\n## Por que agora\n\n\n## Formatos possíveis\n- \n'],
  ['Decisão', 'decisao', '## O que foi decidido\n\n\n## Por quê\n\n\n## O que muda\n- \n\n## Rever em\n'],
  ['Estudo de perfil', 'estudo', '## Quem é\n\n\n## Como abre os vídeos\n\n\n## O que dá para usar\n- \n\n## O que não combina comigo\n- \n'],
];
export const SITUACOES = ['Esperando você', 'Em uso', 'Pausado', 'Pronto', 'Antigo'];
const limpaNome = (s) => nfc(s).replace(/[\\/:*?"<>|\u0000-\u001f]/g, ' ').replace(/\s+/g, ' ').trim().replace(/^\.+|[. ]+$/g, '').slice(0, 120);
const hoje = () => new Date().toLocaleDateString('sv-SE'), br = (d) => d.split('-').reverse().join('/');
const cabNovo = (tipo) => `---\nprojeto: D27\ncreated: ${hoje()}\ntags: [${tipo}]\nsituacao: Em uso\n---\n\n`;

export function criarArquivos({ acervo, versoes, ler, gravar, etiqueta = () => null, nomeDe = () => '', moveu = () => {}, mudou = () => {} }) {
  const E = () => { const x = ler(); x.fav ||= []; x.vistos ||= []; x.antes ||= {}; return x; }, poe = (f) => { const x = E(), r = f(x); gravar(x); return r; };
  let arv = null, em = 0, andando = null, plano = null, vez = Promise.resolve(); const lido = new Map(); // rel -> {m, prop, tit, titulos, corpo}
  const raiz = () => { const r = acervo.raiz(); if (!r) throw Error('O Google Drive não está aberto neste PC.'); return r; };
  const real = (rel) => { const R = resolve(raiz()), f = resolve(R, rel || '.'); if (f !== R && !f.startsWith(R + sep)) throw Error('Esse caminho fica fora da pasta.'); if (String(rel || '').split('/').some((p) => FORA.test(p))) throw Error('Essa pasta fica fora do Vertex.'); return f; };
  /** O nome como está no disco: acento pode vir gravado de dois jeitos. */
  const crua = (x) => arv?.por?.get(nfc(x || '')) ?? nfc(x || '');
  const fila = (f) => (vez = vez.catch(() => {}).then(f));
  async function olha(forca) {
    if (!forca && arv && Date.now() - em < 15000) return arv; if (andando) return andando;
    return (andando = (async () => { const pastas = [], itens = [], R = raiz(); let falhou = false;
      const anda = async (d) => { let l = []; try { l = await readdir(join(R, d), { withFileTypes: true }); } catch { falhou = true; return; } await Promise.all(l.map(async (x) => { if (FORA.test(x.name) || /^(desktop\.ini|thumbs\.db|~\$)/i.test(x.name) || itens.length > 9000) return; const rel = d ? d + '/' + x.name : x.name; if (x.isDirectory()) { pastas.push(rel); return anda(rel); } if (!x.isFile() || BARRADO.test(x.name)) return; try { const s = await stat(join(R, d, x.name)); itens.push({ rel, m: s.mtimeMs, t: s.size }); } catch { /* saiu no meio */ } })); };
      await anda(''); if (falhou && arv && itens.length < arv.itens.length) return arv; arv = { pastas: pastas.sort(), itens: itens.sort((a, b) => (a.rel < b.rel ? -1 : 1)) }; arv.por = new Map([...arv.pastas, ...arv.itens.map((i) => i.rel)].map((x) => [nfc(x), x])); em = Date.now(); return arv; })().finally(() => { andando = null; }));
  }
  async function indice() { const a = await olha(); for (const x of a.itens) { if (!DOC.test(x.rel) || x.t > 400000 || x.rel.startsWith(SQD)) continue; const v = lido.get(x.rel); if (v?.m === x.m) continue; const t = await acervo.corpo(x.rel).catch(() => null); if (t == null) continue; lido.set(x.rel, { m: x.m, corpo: t, prop: propriedades(t), palavras: (t.replace(CAB, '').match(/[\p{L}\p{N}]+/gu) || []).length }); } for (const k of lido.keys()) if (!a.itens.some((x) => x.rel === k)) lido.delete(k); return a; }
  /** Tudo o que a tela precisa de uma vez: pastas, arquivos e as colunas. */
  async function lista() { const a = await indice(), x = E(), rel = new Set(a.itens.map((i) => i.rel));
    return { raiz: raiz().split(/[\\/]/).pop(), pastas: a.pastas.map((r) => ({ rel: r, ...(preso(r) ? { preso: 1 } : {}) })), itens: a.itens.map((i) => { const v = lido.get(i.rel), e = etiqueta(i.rel), p = v?.prop || {}, tg = [].concat(p.tags || e?.tags || []).map(String); return { rel: i.rel, m: i.m, t: i.t, ...(v ? { doc: 1 } : {}), ...(preso(i.rel) ? { preso: 1 } : {}), ...(p.situacao || p.status ? { sit: String(p.situacao || p.status).slice(0, 60) } : {}), ...(tg.length ? { tags: tg.slice(0, 8) } : {}), ...(p.assunto || e?.assunto ? { assunto: String(p.assunto || e.assunto).slice(0, 160) } : {}), ...(e?.agentes?.length ? { quem: e.agentes.map(nomeDe).filter(Boolean) } : {}) }; }), fav: x.fav.filter((r) => rel.has(r) || a.pastas.includes(r)), vistos: x.vistos.filter((r) => rel.has(r)).slice(0, 12), situacoes: SITUACOES, desfaz: x.ultima ? x.ultima.nome : '', modelos: await modelos() }; }
  async function detalhes(rel) { const a = await indice(), v = lido.get(rel); if (!v) throw Error('Esse documento não está mais na pasta.'); const acha = achador(a.itens.map((i) => i.rel)), sai = [...linksDe(v.corpo, rel, acha)].map(([r]) => ({ rel: r })), citam = [], nome = liso(semExt(base(rel))).replace(/[-_]+/g, ' ').trim(), falam = [];
    for (const [r, w] of lido) { if (r === rel) continue; const l = linksDe(w.corpo, r, acha).get(rel); if (l) { citam.push({ rel: r, trecho: l }); continue; } if (nome.length > 7) { const s = liso(w.corpo).replace(/[-_]+/g, ' '), i = s.indexOf(nome); if (i >= 0) falam.push({ rel: r, trecho: w.corpo.slice(Math.max(0, i - 50), i + nome.length + 70).replace(/\s+/g, ' ').trim() }); } }
    const s = titulos(v.corpo); return { rel, sumario: s, citam, falam: falam.slice(0, 12), aponta: sai, palavras: v.palavras, situacao: String(v.prop.situacao || v.prop.status || ''), tags: [].concat(v.prop.tags || []), resumo: etiqueta(rel)?.resumo || '', preso: preso(rel) }; }
  // ---------- versões ----------
  const nomeV = (rel) => rel.replace(/[/\\]/g, '__'), marca = () => new Date().toISOString().replace(/[:.]/g, '-');
  const guarda = async (rel, texto, como) => { await mkdir(versoes, { recursive: true }); await writeFile(join(versoes, `${marca()}__${como}__${nomeV(rel)}`), texto); };
  const ROT = { antes: 'Antes de você salvar', 'sua-edicao': 'Sua edição que não entrou', fora: 'Antes de mudar no Drive', troca: 'Antes de uma mudança em vários documentos', descartada: 'A que você trocou pela do Drive' };
  async function versoesDe(rel) { const x = E(), nomes = new Set([rel, ...(x.antes[rel] || [])].map((r) => nfc(nomeV(r)))); let l = []; try { l = await readdir(versoes); } catch { /* nenhuma ainda */ } const o = []; for (const f of l) { const m = /^(\d{4}-\d\d-\d\dT\d\d)-(\d\d)-(\d\d)-(\d{3})Z__([a-z-]+)__(.+)$/s.exec(nfc(f)); if (!m || !nomes.has(m[6])) continue; o.push({ id: f, quando: `${m[1]}:${m[2]}:${m[3]}.${m[4]}Z`, como: ROT[m[5]] || 'Guardada', t: (await stat(join(versoes, f))).size }); } return o.sort((a, b) => b.quando.localeCompare(a.quando)).slice(0, 60); }
  async function versao(rel, id) { if (!(await versoesDe(rel)).some((v) => v.id === id)) throw Error('Essa versão não existe mais.'); return (await readFile(join(versoes, id), 'utf8')).replace(/^\uFEFF/, '').replace(/\r/g, ''); }
  // ---------- mudar nome, lugar, juntar e dividir ----------
  const livre = (rel, a, menos = []) => ![...a.itens.map((i) => i.rel), ...a.pastas].some((r) => liso(r) === liso(rel) && !menos.includes(r));
  const pastaOk = (a, p) => { if (p && !a.pastas.includes(p) && !/^_(Arquivados|Lixeira)$/.test(p)) throw Error('Essa pasta não existe mais.'); if (preso(p) || p.startsWith('00-Agentes')) throw Error('Essa pasta é usada pela equipe e fica como está.'); };
  /** Uma lista de mudanças de lugar vira um plano com a prévia. Só o "sim" grava. */
  async function planeja({ nome, vai, segue = new Map(), textos = new Map() }) { // vai: arquivo -> lugar novo; segue: para onde os links devem apontar; textos: texto novo de alguém
    const a = await indice(), todos = a.itens.map((i) => i.rel), acha = achador(todos), novo = new Map([...vai, ...segue]), depois = todos.map((r) => vai.get(r) || r), conta = new Map(); for (const r of depois) { const k = liso(base(r)); conta.set(k, (conta.get(k) || 0) + 1); } const unico = (r) => (conta.get(liso(base(r))) || 0) < 2, trocas = [];
    for (const [r, v] of lido) { const daqui = vai.get(r) || r, orig = v.corpo, partida = textos.get(r) ?? orig, x = trocaLinks(partida, r, daqui, acha, novo, unico); if (x.texto !== orig) trocas.push({ rel: r, n: x.n, antes: orig, depois: x.texto, proprio: textos.has(r) }); }
    const barr = trocas.filter((t) => preso(t.rel) && t.rel.startsWith('00-Agentes')).length;
    plano = { id: randomUUID().slice(0, 12), nome, vai: [...vai], trocas, em: Date.now() };
    return { id: plano.id, nome, ...(() => { const ps = plano.vai.filter(([d]) => d.endsWith('/')), l = plano.vai.filter(([d]) => !ps.some(([x]) => d !== x && d.startsWith(x))); return { move: l.map(([de, para]) => ({ de, para })).slice(0, 60), total: l.length }; })(), links: trocas.filter((t) => t.n).map((t) => ({ rel: t.rel, n: t.n })), ...(barr ? { equipe: barr } : {}) };
  }
  async function preparaMover(rels, para, novoNome) {
    const a = await olha(true), vai = new Map(), l = [...new Set((rels || []).map(crua))]; if (!l.length || l.length > 300) throw Error('Escolha o que vai mudar.'); para = para == null ? null : crua(para); if (para != null) pastaOk(a, para);
    for (const r of l) { const eP = a.pastas.includes(r); if (!eP && !a.itens.some((i) => i.rel === r)) throw Error(`"${base(r)}" não está mais na pasta.`); if (preso(r)) throw Error(`"${base(r)}" é usado pela equipe pelo nome. Se mudar, ela para de achar.`); if (l.some((o) => o !== r && r.startsWith(o + '/'))) continue;
      let nome = base(r); if (novoNome != null) { nome = limpaNome(novoNome); if (!nome) throw Error('Escreva um nome.'); const ext = eP ? '' : /\.[a-z0-9]{1,8}$/i.exec(base(r))?.[0] || ''; if (ext && !liso(nome).endsWith(liso(ext))) nome += ext; } const dest = para != null ? para : pasta(r), n = dest ? dest + '/' + nome : nome; if (n === r) { if (novoNome != null || l.length === 1) throw Error('Já está com esse nome e nesse lugar.'); continue; }
      if (preso(n)) throw Error('Esse nome é reservado para a equipe.'); if (eP && (n + '/').startsWith(r + '/')) throw Error('Uma pasta não entra nela mesma.'); if (!livre(n, a, [r])) throw Error(`Já existe "${base(n)}" ali.`);
      if (eP) { if (a.itens.some((i) => i.rel.startsWith(r + '/') && preso(i.rel) && !/^INDEX\.md$/i.test(base(i.rel)))) throw Error(`Dentro de "${base(r)}" há um documento que a equipe usa pelo caminho.`); for (const i of a.itens) if (i.rel.startsWith(r + '/')) vai.set(i.rel, n + i.rel.slice(r.length)); vai.set(r + '/', n + '/'); } else vai.set(r, n); }
    const vs = [...vai.values()].map(liso); if (new Set(vs).size !== vs.length) throw Error('Dois arquivos ficariam com o mesmo nome.'); if (!vai.size) throw Error('Nada muda de lugar.');
    const q = l.length === 1 ? `"${base(l[0])}"` : `${l.length} itens`; return planeja({ nome: novoNome != null ? `Renomear ${q}` : para === '_Lixeira' ? `Mandar ${q} para a _Lixeira` : `Mover ${q}`, vai });
  }
  const corpoSem = (t) => t.replace(CAB, '').trim();
  async function preparaJuntar(fica, sai) { const a = await indice(); fica = crua(fica); sai = crua(sai); const A = lido.get(fica), B = lido.get(sai); if (!A || !B || !MD.test(fica) || !MD.test(sai)) throw Error('Escolha dois documentos de texto.'); if (fica === sai) throw Error('Escolha dois documentos diferentes.'); if (preso(fica) || preso(sai)) throw Error('Um deles é usado pela equipe pelo nome e fica como está.');
    let b = corpoSem(B.corpo); const h = /^#\s+(.+)\n?/.exec(b), tit = h ? h[1].trim() : semExt(base(sai)).replace(/[-_]+/g, ' '); if (h) b = b.slice(h[0].length).trim(); let cod = false; b = b.split('\n').map((l) => { if (/^\s*(```|~~~)/.test(l)) cod = !cod; return !cod && /^#{2,5}\s/.test(l) ? '#' + l : l; }).join('\n');
    const tg = [...new Set([].concat(A.prop.tags || [], B.prop.tags || []))], acha = achador(a.itens.map((i) => i.rel)), un = () => false; b = trocaLinks(b, sai, fica, acha, new Map(), un).texto; let t = `${A.corpo.trimEnd()}\n\n## ${tit}\n\n${b}\n`; if ([].concat(B.prop.tags || []).length) t = comPropriedade(t, 'tags', tg);
    let para = '_Arquivados/' + base(sai); if (!livre(para, a)) para = `_Arquivados/${semExt(base(sai))} ${Date.now()}.md`; const p = await planeja({ nome: `Juntar "${semExt(base(sai))}" em "${semExt(base(fica))}"`, vai: new Map([[sai, para]]), segue: new Map([[sai, fica]]), textos: new Map([[fica, t]]) });
    const q = plano.trocas.findIndex((x) => x.rel === sai); if (q >= 0) plano.trocas.splice(q, 1); return { ...p, links: p.links.filter((x) => x.rel !== sai && x.rel !== fica) }; }
  async function preparaDividir(rel, i, nome) { const a = await indice(); rel = crua(rel); const v = lido.get(rel); if (!v || !MD.test(rel)) throw Error('Escolha um documento de texto.'); if (preso(rel)) throw Error('Esse documento é usado pela equipe e fica como está.'); nome = limpaNome(nome || '').replace(MD, ''); if (!nome) throw Error('Escreva o nome do documento novo.');
    const novo = (pasta(rel) ? pasta(rel) + '/' : '') + nome + '.md'; if (!livre(novo, a)) throw Error(`Já existe "${nome}" nessa pasta.`); const cab = CAB.exec(v.corpo)?.[0] || '', L = v.corpo.slice(cab.length).split('\n'); let cod = false, n = -1, ini = -1, fim = L.length, nivel = 0; for (let k = 0; k < L.length; k++) { if (/^\s*(```|~~~)/.test(L[k])) { cod = !cod; continue; } const m = !cod && /^(#{1,6})\s+.+/.exec(L[k]); if (!m) continue; n++; if (ini < 0 && n === i) { ini = k; nivel = m[1].length; } else if (ini >= 0 && m[1].length <= nivel) { fim = k; break; } } if (ini < 0) throw Error('Não achei essa parte no documento.');
    const parte = L.slice(ini, fim), tit = parte[0], sobe = (l, k) => (k && /^#{2,6}\s/.test(l) ? l.replace(/^#+/, (h) => '#'.repeat(Math.max(2, h.length - nivel + 1))) : l), corpo = [tit.replace(/^#+/, '#'), ...parte.slice(1).map(sobe)].join('\n').trimEnd() + '\n', tg = [].concat(v.prop.tags || []); const texto = `---\nprojeto: D27\ncreated: ${hoje()}\n${tg.length ? `tags: [${tg.join(', ')}]\n` : ''}---\n\n${corpo}`;
    const fica = cab + [...L.slice(0, ini), tit, '', `Está em [[${nome}]].`, '', ...L.slice(fim)].join('\n'); const p = await planeja({ nome: `Separar "${tit.replace(/^#+\s*/, '')}"`, vai: new Map(), textos: new Map([[rel, fica]]) }); plano.trocas = plano.trocas.filter((t) => t.rel === rel); plano.cria = [{ rel: novo, texto }]; return { ...p, links: [], cria: [novo] }; }
  const cru = async (f) => (existsSync(f) ? readFile(f, 'utf8') : null), norm = (t) => t.replace(/^\uFEFF/, '').replace(/\r/g, ''), comoEra = (era, t) => (era.startsWith('\uFEFF') ? '\uFEFF' : '') + (era.includes('\r\n') ? t.replace(/\r?\n/g, '\r\n') : t);
  const aplica = (id) => fila(async () => {
    const p = plano; if (!p || p.id !== id || Date.now() - p.em > 9e5) throw Error('Essa prévia venceu. Peça de novo.'); const feito = { textos: [], moves: [], cria: [] };
    for (const t of p.trocas) { t.era = await cru(real(t.rel)); if (t.era == null || norm(t.era) !== t.antes) throw Error(`"${base(t.rel)}" mudou no Drive agora há pouco. Nada foi feito. Peça de novo.`); }
    for (const [de, para] of p.vai) { if (!existsSync(real(de))) throw Error(`"${base(de)}" não está mais na pasta. Nada foi feito.`); if (existsSync(real(para)) && liso(de) !== liso(para)) throw Error(`Já existe "${base(para)}" no destino. Nada foi feito.`); }
    const pastasV = p.vai.filter(([d]) => d.endsWith('/')), soltos = p.vai.filter(([d]) => !d.endsWith('/') && !pastasV.some(([x]) => d.startsWith(x)));
    try {
      for (const t of p.trocas) { await guarda(t.rel, t.antes, 'troca'); feito.textos.push(t); await writeFile(real(t.rel), comoEra(t.era, t.depois)); acervo.esquece?.(t.rel); }
      for (const c of p.cria || []) { await writeFile(real(c.rel), c.texto, { flag: 'wx' }); feito.cria.push(c); }
      for (const [de, para] of [...soltos, ...pastasV.map(([a, b]) => [a.slice(0, -1), b.slice(0, -1)])]) { await mkdir(dirname(real(para)), { recursive: true }); await rename(real(de), real(para)); feito.moves.push([de, para]); }
    } catch (e) { for (const [de, para] of feito.moves.reverse()) await rename(real(para), real(de)).catch(() => {}); for (const t of feito.textos) await writeFile(real(t.rel), t.era).catch(() => {}); for (const c of feito.cria) await rename(real(c.rel), join(versoes, `${marca()}__troca__${nomeV(c.rel)}`)).catch(() => {}); throw Error(/EBUSY|EPERM|EACCES/.test(e.code || '') ? 'Um dos arquivos está aberto em outro programa. Voltei tudo como estava.' : 'Não deu para gravar. Voltei tudo como estava.'); }
    const arqs = p.vai.filter(([d]) => !d.endsWith('/')); poe((x) => { const tr = (r) => { for (const [d, q] of p.vai) { if (r === d) return q; if (d.endsWith('/') && r === d.slice(0, -1)) return q.slice(0, -1); if (d.endsWith('/') && r.startsWith(d)) return q + r.slice(d.length); } return r; }; x.fav = x.fav.map(tr); x.vistos = x.vistos.map(tr); for (const [d, q] of arqs) { x.antes[q] = [...new Set([...(x.antes[d] || []), d])].slice(-8); delete x.antes[d]; }
      x.ultima = { nome: p.nome, quando: Date.now(), moves: feito.moves, cria: feito.cria.map((c) => ({ rel: c.rel, selo: selo(c.texto) })), textos: p.trocas.map((t) => ({ rel: t.rel, em: (arqs.find(([d]) => d === t.rel) || [0, t.rel])[1], era: t.era, selo: selo(comoEra(t.era, t.depois)) })) }; });
    moveu(new Map(arqs)); plano = null; await refresca(); return { mapa: arqs, cria: feito.cria.map((c) => c.rel) };
  });
  const refresca = async () => { await acervo.varre(); await olha(true); mudou(); };
  const desfaz = () => fila(async () => { const u = E().ultima; if (!u) throw Error('Não há mudança para desfazer.'); for (const t of u.textos) { const c = await cru(real(t.em)); if (c == null || selo(c) !== t.selo) throw Error(`"${base(t.em)}" já foi editado depois. Para não perder a edição, não desfiz.`); } for (const c of u.cria || []) { const k = await cru(real(c.rel)); if (k != null && selo(k) !== c.selo) throw Error(`"${base(c.rel)}" já foi editado depois. Para não perder a edição, não desfiz.`); } for (const [de, para] of u.moves) { if (!existsSync(real(para))) throw Error(`"${base(para)}" não está mais onde ficou.`); if (existsSync(real(de)) && liso(de) !== liso(para)) throw Error(`Já existe outro "${base(de)}" no lugar antigo.`); }
    for (const t of u.textos) { await writeFile(real(t.em), t.era); acervo.esquece?.(t.em); } for (const [de, para] of [...u.moves].reverse()) { await mkdir(dirname(real(de)), { recursive: true }); await rename(real(para), real(de)); } for (const c of u.cria || []) if (existsSync(real(c.rel))) { await mkdir(real('_Lixeira'), { recursive: true }); let p = '_Lixeira/' + base(c.rel); if (existsSync(real(p))) p = `_Lixeira/${Date.now()} ${base(c.rel)}`; await rename(real(c.rel), real(p)); }
    const m = new Map(); poe((x) => { const v = (r) => { for (const [d, q] of u.moves) { if (r === q) return d; if (r.startsWith(q + '/')) return d + r.slice(q.length); } return r; }; for (const k of Object.keys(x.antes)) if (v(k) !== k) { m.set(k, v(k)); x.antes[v(k)] = x.antes[k].filter((r) => r !== v(k)); delete x.antes[k]; } x.fav = x.fav.map(v); x.vistos = x.vistos.map(v); delete x.ultima; }); moveu(m); await refresca(); return u.nome; });
  // ---------- criar ----------
  async function modelos() { const a = arv || (await olha()); return [...MODELOS.map(([n]) => ({ id: 'm:' + n, nome: n })), ...a.itens.filter((i) => /^(?:00-|_)?modelos\/.+\.md$/i.test(i.rel)).map((i) => ({ id: 'd:' + i.rel, nome: semExt(base(i.rel)), seu: 1 }))]; }
  const novo = ({ onde = '', nome, modelo = '', texto = '' }) => fila(async () => { const a = await olha(true); onde = crua(onde); pastaOk(a, onde); nome = limpaNome(nome || '').replace(MD, ''); if (!nome) throw Error('Escreva um nome.'); if (BARRADO.test(nome)) throw Error('Assunto de quartel fica fora do Vertex.'); const rel = (onde ? onde + '/' : '') + nome + '.md'; if (preso(rel)) throw Error('Esse nome é reservado para a equipe.'); if (!livre(rel, a)) throw Error(`Já existe "${nome}" nessa pasta.`);
    let t; if (texto) t = `${cabNovo('entrega')}# ${nome}\n\n${texto.trim()}\n`; else if (modelo.startsWith('d:')) { const c = a.itens.some((i) => i.rel === modelo.slice(2)) && (await acervo.corpo(modelo.slice(2))); if (!c) throw Error('Esse modelo não está mais na pasta.'); t = c.replace(/\{\{\s*(?:titulo|título|title|nome)\s*\}\}/gi, nome).replace(/\{\{\s*(?:data|date|hoje)\s*\}\}/gi, hoje()); } else { const m = MODELOS.find(([n]) => 'm:' + n === modelo); t = `${cabNovo(m ? m[1] : 'nota')}# ${nome}\n\n${m ? m[2] : ''}`; }
    await writeFile(real(rel), t, { flag: 'wx' }); await refresca(); return rel; });
  const novaPasta = (onde, nome) => fila(async () => { const a = await olha(true); onde = crua(onde); pastaOk(a, onde); nome = limpaNome(nome || ''); if (!nome || FORA.test(nome) || BARRADO.test(nome)) throw Error('Escolha outro nome para a pasta.'); const rel = (onde ? onde + '/' : '') + nome; if (!livre(rel, a)) throw Error('Essa pasta já existe.'); await mkdir(real(rel)); await olha(true); return rel; });
  const diario = () => fila(async () => { const rel = `Notas do dia/${hoje()}.md`; if (existsSync(real(rel))) return rel; await mkdir(real('Notas do dia'), { recursive: true }); await writeFile(real(rel), `${cabNovo('nota-do-dia')}# Nota do dia, ${br(hoje())}\n\n`, { flag: 'wx' }); await refresca(); return rel; });
  /** Muda situação ou etiquetas direto na tabela. */
  const propriedade = (rels, k, v) => fila(async () => { if (!['situacao', 'tags'].includes(k)) throw Error('Esse campo não muda por aqui.'); v = k === 'tags' ? [].concat(v || []).map((x) => semAcento(x).replace(/[^a-z0-9/]+/g, '-').replace(/^-|-$/g, '')).filter(Boolean).slice(0, 10) : String(v || '').replace(/\s+/g, ' ').trim().slice(0, 40); let n = 0; for (const r of [...new Set(rels)].slice(0, 100)) { if (!MD.test(r) || r.startsWith('00-')) continue; const t = await acervo.corpo(r); if (t == null) continue; const ch = k === 'situacao' && !('situacao' in propriedades(t)) && 'status' in propriedades(t) ? 'status' : k, x = comPropriedade(t, ch, v); if (x === t) continue; await acervo.grava('drv:' + r, x, acervo.mtime(r)); n++; } await refresca(); return n; });
  const favorita = (rel) => poe((x) => { const i = x.fav.indexOf(rel); i >= 0 ? x.fav.splice(i, 1) : x.fav.unshift(rel); x.fav = x.fav.slice(0, 40); return i < 0; }), viu = (rel) => { if (E().vistos[0] !== rel) poe((x) => { x.vistos = [rel, ...x.vistos.filter((r) => r !== rel)].slice(0, 20); }); };
  async function arquivo(rel, re) { const a = await olha(); rel = crua(rel); if (!re.test(rel) || !a.itens.some((i) => i.rel === rel)) return null; return real(rel); }
  return { lista, detalhes, versoesDe, versao, preparaMover, preparaJuntar, preparaDividir, aplica, desfaz, novo, novaPasta, diario, propriedade, favorita, viu, arquivo, pastaReal: async (rel) => { const a = await olha(); rel = crua(rel); return !rel || a.pastas.includes(rel) || a.itens.some((i) => i.rel === rel) ? real(rel) : null; }, guardaFora: (rel, t) => (preso(rel) || rel.startsWith('00-') ? null : guarda(rel, t, 'fora').catch(() => {})), guarda };
}
