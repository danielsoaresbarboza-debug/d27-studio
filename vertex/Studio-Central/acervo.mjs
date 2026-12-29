// Documentos do Drive, lidos direto da pasta do Google Drive neste PC. O Drive é o lugar oficial; a biblioteca do Studio é cópia.
import { readdir, stat, readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { homedir, tmpdir } from 'node:os';
import { join, relative, sep, dirname, basename, resolve } from 'node:path';
const ALVO = 'A-D27-ProjetoCriatividade'; export const FORA = /^(?:\..*|node_modules|quartel|militar|eb|ex[eé]rcito|b-eb.*)$/i; const SQD = '00-Agentes/xquads-squads/';
export const semAcento = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const PARA = new Set('para por uma este essa isso quando sobre quero crie criar faca fazer pedido preciso como agora novo nova com que esta pode voce dos das mais meu minha pela pelo seu sua nos sem tem the and for'.split(' '));
export const termos = (s) => [...new Set(semAcento(s).match(/[a-z0-9]{3,}/g) || [])].filter((w) => !PARA.has(w));

/** Tira a terminação para "carrosséis" achar "carrossel". */
const raizDe = (w) => { const r = w.length < 5 ? w.replace(/s$/, '') : w.replace(/(?:oes|aes|ao)$/, '').replace(/(?:eis|el)$/, 'e').replace(/(?:ais|al)$/, 'a').replace(/ns$/, '').replace(/(?:es|s)$/, '').replace(/[aeo]$/, ''); return r.length > 2 ? r : w; };
export function criarAcervo({ config, studio, banco, biblioteca, versoes, etiqueta = () => null, mudouFora = () => {} }) {
  let raiz = '', arq = new Map(), nota = 'Procurando a pasta do Drive.', rodando = null, ultima = 0, vistas = [], ultSync = { quando: '', n: 0, erro: '' }, geracao = 0;
  const cfg = () => { try { return JSON.parse(readFileSync(config, 'utf8')); } catch { return {}; } };
  async function acha() {
    const c = process.env.D27_ACERVO || cfg().acervo; if (c && existsSync(c)) return c;
    const bases = []; if (process.platform === 'win32') { for (const l of 'GHIJKLMNOPQRSTUVWXYZDEFC') for (const n of ['Meu Drive', 'My Drive', '.shortcut-targets-by-id', 'Outros computadores', 'Other computers', 'Drives compartilhados', 'Shared drives']) bases.push(`${l}:\\${n}`); }
    for (const n of ['Google Drive', 'Meu Drive', 'My Drive', 'Google Drive/Meu Drive', 'Documents/Google Drive', 'Documents/Meu Drive']) bases.push(join(homedir(), n));
    vistas = bases.filter((x) => existsSync(x)); const antes = (x) => (/^\d*-?(c[eé]rebro|projetos)/i.test(x.name.normalize('NFC')) ? 0 : 1);
    for (const b of bases.filter((x) => existsSync(x))) { let nivel = [b]; for (let p = 0; p < 4 && nivel.length; p++) { const prox = []; for (const d of nivel.slice(0, 400)) { let l = []; try { l = await readdir(d, { withFileTypes: true }); } catch { /* sem acesso */ } for (const x of l.sort((p, q) => antes(p) - antes(q))) if (x.isDirectory() && !FORA.test(x.name)) { if (x.name.normalize('NFC') === ALVO) return join(d, x.name); prox.push(join(d, x.name)); } } nivel = prox; } }
    return '';
  }
  async function anda(d, out) { let l = []; try { l = await readdir(d, { withFileTypes: true }); } catch { return false; } let ok = true; for (const x of l) { if (FORA.test(x.name) || out.size > 6000) continue; const f = join(d, x.name); if (x.isDirectory()) ok = (await anda(f, out)) && ok; else if (/\.(md|txt)$/i.test(x.name)) try { const s = await stat(f); if (s.size < 400000) out.set(relative(raiz, f).split(sep).join('/'), { m: s.mtimeMs, t: s.size }); } catch { ok = false; } } return ok; }
  async function varre() {
    if (rodando) return rodando;
    return (rodando = (async () => {
      if (!raiz || !existsSync(raiz)) { raiz = await acha(); if (!raiz) { nota = vistas.length ? `O Drive está aberto em ${vistas.join(', ')}, mas a pasta ${ALVO} não está nele. Pode ser outra conta.` : 'Não achei o Google Drive neste PC. Ele está aberto?'; return; } if (!process.env.D27_ACERVO && cfg().acervo !== raiz) writeFileSync(config, JSON.stringify({ ...cfg(), acervo: raiz }, null, 1)); }
      const novo = new Map(), inteiro = await anda(raiz, novo); if (!inteiro && novo.size < arq.size) { nota = 'O Drive não respondeu por inteiro. Mantive a última leitura.'; return; } // Drive fora do ar não pode parecer "tudo apagado"
      let mudou = novo.size !== arq.size; for (const [k, v] of novo) { const a = arq.get(k); if (a && a.m === v.m) { v.corpo = a.corpo; v.esp = a.esp; } else { mudou = true; if (a?.corpo != null && a.m) mudouFora(k, a.corpo); } } arq = novo; nota = ''; ultima = Date.now(); if (mudou) { geracao++; await sincroniza(); }
    })().finally(() => { rodando = null; }));
  }
  const caminho = (rel) => { const f = resolve(raiz, rel); return raiz && f.startsWith(resolve(raiz) + sep) && arq.has(rel) ? f : null; };
  /** Se o Drive não abriu, a cópia da biblioteca do Studio responde no lugar. Pasta de quartel fica fora também aqui. */
  let copia = null, copiaEm = 0; const reserva = () => { if (arq.size) return null; if (!copia || Date.now() - copiaEm > 60000) { copiaEm = Date.now(); copia = new Map(); try { for (const x of biblioteca()) if (['Acervo', 'Drive'].includes(x.source) && !x.name.split('/').some((p) => FORA.test(p)) && !x.name.startsWith(SQD)) copia.set(x.name, x.body); } catch { /* banco ocupado */ } } return copia; };
  async function corpo(rel) { const cp = reserva(); if (cp) return cp.get(rel) ?? null; const a = arq.get(rel), f = caminho(rel); if (!f) return null; const s = await stat(f); if (a.corpo == null || s.mtimeMs !== a.m) { if (a.corpo != null && a.m) mudouFora(rel, a.corpo); a.corpo = (await readFile(f, 'utf8')).replace(/^\uFEFF/, '').replace(/\r/g, ''); a.m = s.mtimeMs; } return a.corpo; }
  /** Nome na biblioteca do Studio: o Acervo usa o caminho; o Drive usa só o nome do arquivo. */
  function casa(rel, bib) { if (bib.has('Acervo\n' + rel)) return { source: 'Acervo', name: rel }; const b = basename(rel); if (bib.has('Drive\n' + b) && [...arq.keys()].filter((k) => basename(k) === b && !k.startsWith(SQD)).length === 1) return { source: 'Drive', name: b }; return null; }
  const entra = (rel) => !rel.startsWith(SQD) && /^(?:00-Agentes|00-Skills|\d\d — [^/]+)\//.test(rel);
  async function sincroniza() { // usa o próprio importador do Studio (ingest.js), que confere e grava
    try {
      const bib = new Map(biblioteca().map((x) => [x.source + '\n' + x.name, x.body])), l = [];
      for (const rel of arq.keys()) { if (!entra(rel)) continue; const k = casa(rel, bib) || { source: 'Acervo', name: rel }, t = await corpo(rel); if (!t?.trim() || t.length > 100000 || k.name.length > 300 || bib.get(k.source + '\n' + k.name)?.replace(/\r/g, '') === t) continue; l.push({ ...k, body: t }); }
      for (let i = 0; i < l.length; i += 200) { const f = join(tmpdir(), `d27-sync-${process.pid}.json`); writeFileSync(f, JSON.stringify(l.slice(i, i + 200))); await new Promise((ok, no) => { const c = spawn(process.execPath, ['--no-warnings', 'ingest.js', f], { cwd: studio, windowsHide: true, env: { ...process.env, ...(process.env.D27_BANCO ? { DB: banco } : {}) } }); let e = ''; c.stderr.on('data', (d) => { e += d; }); c.on('error', no); c.on('close', (n) => (n ? no(Error(e.slice(-200))) : ok())); }); }
      ultSync = { quando: new Date().toISOString(), n: l.length, erro: '' };
    } catch (e) { ultSync = { ...ultSync, erro: 'A biblioteca do Studio não foi atualizada.' }; console.error('Sincronizar:', e.message); }
  }
  /** Do id que a tela usa para o arquivo do Drive. */
  function relDe(id) { if (id.startsWith('drv:')) return arq.has(id.slice(4)) ? id.slice(4) : null; const m = /^doc:([^:]+):(.+)$/s.exec(id); if (!m) return null; if (arq.has(m[2])) return m[2]; const l = [...arq.keys()].filter((k) => basename(k) === m[2] && !k.startsWith(SQD)); return m[1] === 'Drive' && l.length === 1 ? l[0] : null; }
  async function grava(id, texto, m) { // nunca escolhe em silêncio: se os dois lados mudaram, guarda as duas versões
    const rel = relDe(id), f = rel && caminho(rel); if (!f) throw Error('Este documento não está no Drive deste PC.'); if (!texto.trim()) throw Error('O documento ficaria vazio.');
    const s = await stat(f), atual = await readFile(f, 'utf8'), marca = new Date().toISOString().replace(/[:.]/g, '-'); await mkdir(versoes, { recursive: true }); const nome = rel.replace(/[/\\]/g, '__');
    if (s.mtimeMs !== m) { const lim = (x) => x.replace(/^\uFEFF/, '').replace(/\r/g, ''); if (lim(atual) !== lim(texto)) { await writeFile(join(versoes, `${marca}__sua-edicao__${nome}`), texto); throw Object.assign(Error('O documento mudou no Drive enquanto você editava. Escolha qual vale.'), { conflito: { atual: lim(atual), m: s.mtimeMs } }); } }
    await writeFile(join(versoes, `${marca}__antes__${nome}`), atual); await writeFile(f, atual.includes('\r\n') ? texto.replace(/\r?\n/g, '\r\n') : texto); arq.get(rel).corpo = null; arq.get(rel).m = 0; await varre(); return { m: (await stat(f)).mtimeMs };
  }
  // ---------- especialistas ----------
  const titulo = (s) => { const t = s.split('-').map((w) => (/^[A-Z]{2,}$/.test(w) ? w : w.toLowerCase())).join(' '); return t[0].toUpperCase() + t.slice(1); };
  async function especialistas() {
    const out = [];
    for (const [rel, a] of arq) { if (!rel.startsWith(SQD)) continue; const p = rel.slice(SQD.length).split('/'); if (!/\/agents?\//i.test('/' + rel) && p.length !== 3) continue; if (a.esp === undefined) { a.esp = null; const t = await corpo(rel); if (t && /ACTIVATION-NOTICE|^\s*agent:/m.test(t)) { const y = (k) => new RegExp(`^\\s*${k}:\\s*"?([^"\\n]+)"?`, 'm').exec(t)?.[1].trim() || '', sq = /^(\d\d)-SQD-([^-]+)-?(.*)$/.exec(p[0]); a.esp = { id: rel, nome: y('name') || /^#\s+(.+)$/m.exec(t)?.[1].trim() || basename(rel, '.md'), oque: titulo(basename(rel, '.md').replace(/^.*?-(?=[A-Z])/, '')), usar: y('whenToUse').slice(0, 400), equipe: sq ? sq[2] : p[0], num: sq ? +sq[1] : 99, chefe: /-(?:chief|chair)\b|Orquestrador/i.test(basename(rel)) }; } } if (a.esp) out.push(a.esp); }
    return out.sort((x, y) => x.num - y.num || y.chefe - x.chefe || x.nome.localeCompare(y.nome));
  }
  /** Só o método. Biografia, bordões e a ordem de "ser" a pessoa ficam de fora. */
  function metodo(t) {
    const l = t.split('\n').filter((x) => !/ACTIVATION-NOTICE|You are now/i.test(x)), out = []; let pula = -1;
    for (const x of l) { const n = x.search(/\S/); if (n < 0) { if (pula < 0) out.push(''); continue; } if (pula >= 0 && n > pula) continue; pula = -1; if (/^\s*(?:biography|signature_vocabulary|signature_phrases|persona_profile|commands|relationships|dependencies|activation-instructions|greeting|icon|born|real_person|voice_dna|identity)\s*:/i.test(x)) { pula = n; continue; } if (/^\s*```/.test(x)) continue; out.push(x); }
    return out.join('\n').replace(/\n{3,}/g, '\n\n').trim().slice(0, 7000);
  }
  async function recomenda(pedido, tipo) { // regra fixa por assunto, depois palavras em comum. Sem gastar IA.
    const t = termos(pedido + ' ' + tipo), txt = semAcento(pedido + ' ' + tipo), R = [[/trafego|anuncio|\bads?\b|campanha|pixel|patrocin|impulsion/, 'Trafego', ['pedro-sobral']], [/oferta|vender|venda|preco|mentoria|curso|produto/, 'Vendas', ['hormozi']], [/marca|posicion|bio\b|identidade|proposito/, 'Marca', ['donald-miller', 'al-ries']], [/stor(y|ies)|historia|reels?|roteiro|narrativ/, 'Narrativa', ['matthew-dicks', 'kindra-hall']], [/comunidade|seguidor|engaj|publico/, 'Movimento', ['wes-kao', 'david-spinks']], [/metrica|desempenho|numero|alcance|retencao/, 'Dados', ['avinash-kaushik']], [/design|visual|layout|interface|arte\b|capa/, 'Design', ['design-chief', 'dan-mall']], [/decid|estrateg|priorid|rumo/, 'Estrategia', ['charlie-munger']], [/processo|rotina|gestao|equipe/, 'Gestao', ['coo-orchestrator']], [/carrossel|legenda|headline|gancho|copy|texto|post/, 'Copy', ['eugene-schwartz', 'gary-halbert', 'david-ogilvy']]];
    const r = R.filter(([x]) => x.test(txt)); return (await especialistas()).map((e) => { let p = 0; r.forEach(([, q, pref], i) => { if (semAcento(e.equipe).startsWith(semAcento(q))) p += 6 - Math.min(3, i); const k = pref.findIndex((z) => basename(e.id).startsWith(z)); if (k >= 0) p += 9 - k * 2 - Math.min(4, i); }); const d = new Set(termos(e.oque + ' ' + e.usar)); p += t.filter((w) => d.has(w)).length; if (e.chefe) p -= 3; return { e, p }; }).filter((x) => x.p > 2).sort((a, b) => b.p - a.p).slice(0, 5).map((x) => x.e);
  }
  /** Documentos que entram no pedido: a voz do Daniel, a receita do formato e os mais parecidos. */
  async function contexto(pedido, tipo) {
    const cp = reserva(), q = termos(pedido), l = cp ? [...cp.keys()] : [...arq.keys()].filter(entra), sai = [], poe = async (rel, max) => { if (!rel || sai.some((x) => x.rel === rel)) return; const t = await corpo(rel); if (t) sai.push({ rel, m: arq.get(rel)?.m || 0, texto: t.replace(/^---\n[\s\S]*?\n---\n/, '').trim().slice(0, max) }); };
    await poe(l.find((k) => /VOZ-E-LINGUAGEM\.md$/i.test(k)), 3500); const s = [[/^Carrossel/i, 'criar-carrossel/'], [/^Stories/i, 'criar-stories/'], [/^Reels/i, 'criar-reels/'], [/legenda/i, 'escrever-legenda/'], [/^Calend/i, 'planejar-calendario/'], [/^M[eé]tric/i, 'analisar-desempenho/'], [/^Refer/i, 'garimpar-referencias/']].find(([r]) => r.test(tipo)); if (s) await poe(l.find((k) => k.includes('/' + s[1]) && k.endsWith('SKILL.md')), 3000);
    // Pessoa citada pelo nome ("Bárbara Torres"): o material dela entra primeiro e com mais espaço.
    const nomes = [...String(pedido).matchAll(/(\p{Lu}[\p{Ll}]{2,})\s+(?:(?:de|da|do|dos|das)\s+)?(\p{Lu}[\p{Ll}]{2,})/gu)].map((m) => semAcento(m[1] + m[2])), dela = nomes.length ? l.filter((k) => nomes.some((n) => semAcento(k.split('/').pop()).replace(/[^a-z0-9]/g, '').includes(n))).sort((a, b) => /padr|metodo|transfer/i.test(b) - /padr|metodo|transfer/i.test(a)).slice(0, 2) : []; for (const rel of dela) await poe(rel, 6000);
    const pts = []; for (const rel of l) { if (/INDEX\.md$/i.test(rel) || rel.startsWith('00-')) continue; const t = semAcento((await corpo(rel)) || ''), nm = semAcento(rel); let p = 0; const eq = etiqueta(rel), et = eq ? semAcento(eq.assunto + ' ' + eq.tags.join(' ')) : ''; for (const w of q) { if (nm.includes(w)) p += 3; if (et.includes(w)) p += 2; const n = t.split(w).length - 1; if (n) p += 1 + Math.log(n); } if (p > 2) pts.push([p / Math.log(20 + t.length / 400), rel]); } for (const [, rel] of pts.sort((a, b) => b[0] - a[0]).slice(0, 2)) await poe(rel, 2500); return sai;
  }
  async function busca(q) { const t = termos(q).map(raizDe), out = []; if (!t.length) return []; for (const rel of arq.keys()) { if (rel.startsWith(SQD)) continue; const c = (await corpo(rel)) || '', s = semAcento(c), n = semAcento(rel); if (!t.every((w) => s.includes(w) || n.includes(w))) continue; const i = s.indexOf(t[0]); out.push({ rel, p: t.filter((w) => n.includes(w)).length * 5 + 1, trecho: i < 0 ? '' : c.slice(Math.max(0, i - 50), i + 110).replace(/\s+/g, ' ') }); } return out.sort((a, b) => b.p - a.p).slice(0, 60); }
  return { raiz: () => raiz, todos: () => (reserva() ? [...reserva().keys()] : [...arq.keys()].filter(entra)).filter((k) => !/INDEX\.md$/i.test(k)).map((rel) => ({ rel })), varre, corpo, relDe, grava, tem: (rel) => arq.has(rel), esquece: (rel) => { const x = arq.get(rel); if (x) { x.corpo = null; x.m = 0; } }, especialistas, metodo, recomenda, contexto, busca, mtime: (rel) => arq.get(rel)?.m || 0, estado: () => ({ vistas: vistas.length, ok: !!raiz && !!arq.size, nota, n: [...arq.keys()].filter((k) => !k.startsWith(SQD)).length, ultima, sync: ultSync, geracao }), lista: () => [...arq].filter(([k]) => !k.startsWith(SQD) && !/INDEX\.md$/i.test(k)).map(([k, v]) => ({ id: 'drv:' + k, rel: k, m: v.m })) };
}
