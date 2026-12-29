// Catálogo do Transcriptex: junta todas as coletas (Downloads neste PC e pasta Transcritor do Drive), uma linha por post, com o perfil certo e um gancho legível.
// Só leitura. As contas e a classificação são regras fixas, sem IA: o mesmo post cai sempre no mesmo lugar.
import { readdir, stat, readFile } from 'node:fs/promises';
import { join, dirname, basename } from 'node:path';
import { semAcento } from './acervo.mjs';
import { csv } from './referencias.mjs';
import { BARRADO } from './nuvem.mjs';
const num = (v) => { const n = parseFloat(String(v ?? '').replace(',', '.')); return Number.isFinite(n) && n > 0 ? n : 0; }, junta = (s) => String(s ?? '').replace(/\s+/g, ' ').trim(), med = (l) => { const s = l.filter((x) => x > 0).sort((a, b) => a - b); return s.length ? (s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2) : 0; };
const pal = (t) => semAcento(String(t ?? '')).toLowerCase().match(/[a-z]+/g) || [];
export const perfilDaPasta = (n) => n.replace(/^@/, '').replace(/[-_ ]\d{4}-?\d\d-?\d\d.*$/, '').toLowerCase();
export const semTempo = (t) => String(t ?? '').replace(/\[(?:\d+:)?\d+:\d\d\]\s*/g, '');
/** O transcritor inventa frase quando só há música, e às vezes repete a mesma palavra sem parar. */
const ruido = (t) => { const w = pal(t); return /inscreva[- ]se|se inscrev|legendas? (pela|por)|amara\.org|obrigad[oa] por assistir|^\W*m[uú]sica\b/i.test(t) || (w.length > 3 && new Set(w).size / w.length < 0.6); };
/** A primeira frase. Se for curta demais ("Cara,"), leva a seguinte junto. */
export function abertura(t) {
  const f = junta(semTempo(t)).split(/(?<=[.!?…])\s+/); let o = ''; for (const x of f.slice(0, 5)) { o = (o + ' ' + x).trim(); if (pal(o).length >= 5) break; }
  if (o.length > 220) o = o.slice(0, 220).replace(/\s+\S*$/, '') + '…'; return pal(o).length >= 4 && !ruido(o) ? o : '';
}
/** Texto lido da imagem só vira gancho quando todas as palavras existem no que foi falado ou escrito nas legendas. */
export const capaBoa = (t, conhece) => { const s = junta(t), w = pal(s); if (!/^[\p{Lu}\d“"”]/u.test(s) || s.split('(').length !== s.split(')').length || w.length < 5 || s.length > 260 || /[{}|=<>\\_~*#©®¥§]/.test(s)) return false; const ruim = w.filter((x) => (x.length === 1 ? !/[aeoi]/.test(x) : !conhece.has(x))).length, soltos = s.split(' ').filter((x) => !/[\p{L}\d]/u.test(x) || /^\d$/.test(x) || /^\p{L}$/u.test(x) && !/^[aeoéàiáAEOÉÀI]$/u.test(x)).length; return !ruim && !soltos && w.filter((x) => x.length < 3).length / w.length < 0.5; };
const CHAMA = /^(hist[oó]ria|texto) (100% )?(real|humano)|compartilh\w* (nos|com|este|esse|isso)|se gostou|link (na|da) bio|me segue|siga (o|a|para)|segue (o|a|para|pra)|comenta (aqui|aí|a palavra|")|salva (esse|este|para|pra)|conhe[çc]a o|(link|comment|follow|share|save) (in|below|for|this|me)\b/i;
const legenda = (t, bordao) => abertura(String(t ?? '').split('\n').filter((l) => !/^\s*[#@]/.test(l)).join('\n').replace(/#[\p{L}\d_]+/gu, ' ').replace(/\s*(?:Siga|Segue|Follow)\s+@\S+.*$/isu, ' ').split(/(?<=[.!?…])\s+|\n+/).filter((x) => !bordao?.has(junta(x)) && !CHAMA.test(x)).join(' '));
const A = [
  ['Lista', (t) => /^(as |os )?\d{1,2} [a-z]{4,}s\b/.test(t) || /(^|\s)(\d{1,2}|tres|quatro|cinco|sete|dez|three|five|seven) (\S+ )?(coisas|jeitos|formas|passos|sinais|habitos|erros|livros|dicas|motivos|razoes|frases|regras|manias|perguntas|tipos|licoes|things|ways|steps|signs|habits|mistakes|books|tips|reasons|rules|questions|lessons)\b/.test(t)],
  ['Pergunta', (t, o) => /\?/.test(o.slice(0, 160)) || /^(por que|como voce|o que|qual|quem|quando foi|voce (ja|sabia|sabe|conhece|quer)|why|what|how do|have you|do you|are you)\b/.test(t)],
  ['Contra o senso comum', (t) => /\b(mentira|ninguem (te )?(conta|fala|diz|quer)|todo mundo (acha|reclama|fala|diz|pensa)|pare de|para de|esta errad|e errad|nao existe|nao e sobre|nunca foi|o problema nao e|stop|myth|wrong|nobody|everyone (thinks|says)|don'?t)\b/.test(t)],
  ['História', (t) => /^(eu |quando eu|ontem|hoje eu|um dia|outro dia|minha |meu |ha \d|aos \d|i |my |when i|yesterday|one day)/.test(t) || /\b(eu (era|tinha|estava|tava|fui|fiz|comecei|perdi|descobri|decidi|aprendi)|me (perguntou|perguntaram|disse|falou|ligou|mandou)|i (was|had|lost|learned|started|used to)|asked me|told me)\b/.test(t)],
  ['Como fazer', (t) => /^(como|aprenda|faca|use|quer |se voce quer|how to|if you want|here'?s how)\b/.test(t)],
  ['Situação', (t) => /^(quando|imagina|imagine|pov|sabe aquel|aquele momento|voce esta|voce ta|when)\b/.test(t)],
];
export const ABERTURAS = [...A.map(([n]) => n), 'Afirmação'];
export const tipoAbertura = (g) => { const o = junta(g), t = pal2(o); return !t ? '' : A.find(([, f]) => f(t, o))?.[0] || 'Afirmação'; };
const pal2 = (o) => semAcento(o).toLowerCase().replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim();
const T = {
  'Dinheiro e negócios': /\b(dinheiro|negocio|negocios|empresa|empresas|cliente|clientes|venda|vendas|vender|faturamento|lucro|empreend\w*|salario|funcionari\w*|money|business|client|clients|sales|sell|revenue|pricing|company)\b/g,
  'Comunicação': /\b(comunica\w*|falar bem|conversa|conversas|oratoria|persuas\w*|argument\w*|escuta|ouvir|negociac\w*|communicat\w*|conversation|speak|speaking|listen|persua\w*)\b/g,
  'Relacionamentos': /\b(relacionament\w*|namor\w*|casament\w*|casal|marido|esposa|amizade|amigos|homens|mulheres|relationship\w*|dating|marriage|husband|wife|friends)\b/g,
  'Família': /\b(filho|filhos|filha|filhas|familia|paternidade|maternidade|kids|children|family|daughter|son)\b/g,
  'Hábitos e foco': /\b(habito|habitos|rotina|disciplina|foco|produtiv\w*|procrastin\w*|acordar cedo|habit|habits|routine|discipline|focus|productiv\w*)\b/g,
  'Leitura e estudo': /\b(livro|livros|leitura|ler|estudar|estudo|autor|literatura|romance|escritor|book|books|reading|read|author|study)\b/g,
  'Criação de conteúdo': /\b(conteudo|conteudos|seguidor\w*|viral|viralizar|engajamento|algoritmo|criador\w*|content|followers|creator\w*|algorithm)\b/g,
  'Imagem pessoal': /\b(atraente|elegan\w*|postura|roupa|roupas|estilo|presenca|carisma|aparencia|attractive|posture|charisma|confidence|style|presence)\b/g,
  'Fé': /\b(deus|jesus|igreja|oracao|biblia|catolic\w*|god|faith|church|prayer)\b/g,
  'Marcas e publicidade': /\b(marca|marcas|branding|publicidade|propaganda|campanha|marketing|design|designer|brand|brands|advertising)\b/g,
};
/** Um assunto só entra quando aparece no gancho ou pelo menos duas vezes no texto. */
export function temaDe(gancho, corpo = '') { const g = pal2(gancho), c = pal2(String(corpo).slice(0, 3000)); let m = '', n = 1; for (const [k, r] of Object.entries(T)) { const p = (g.match(r) || []).length * 2 + (c.match(r) || []).length; if (p > n) { n = p; m = k; } } return m; }
export const idioma = (t) => { const w = pal(String(t).slice(0, 900)); return w.filter((x) => /^(the|and|you|your|is|to|of|that|with|this|are|for)$/.test(x)).length > Math.max(1, w.filter((x) => /^(que|voce|nao|uma|para|com|isso|de|do|da|um|os|eu)$/.test(x)).length) ? 'en' : 'pt'; };
/** O envio ao Drive guarda os posts em JSON, sem a conta de desempenho. Ela é feita aqui, do mesmo jeito do aplicativo. */
export function doJson(j) {
  const l = Object.values(j?.posts || {}).filter((x) => x && typeof x === 'object' && x.codigo), por = {}; for (const x of l) (por[x.tipo === 'carrossel' ? 'carrossel' : 'video'] ||= []).push(x);
  const meio = Object.fromEntries(Object.entries(por).map(([k, v]) => { const c = k === 'video' && v.filter((x) => num(x.views)).length >= 3 ? 'views' : 'curtidas'; return [k, { c, m: med(v.map((x) => num(x[c]))) }]; }));
  return l.map((x) => { const b = meio[x.tipo === 'carrossel' ? 'carrossel' : 'video'], d = new Date((x.data || 0) * 1000), dia = x.data && !Number.isNaN(+d) ? d.toISOString().slice(0, 10) : ''; return { codigo: x.codigo, link: '', tipo: x.tipo || 'video', data: dia, views: x.views ?? '', curtidas: x.curtidas ?? '', headline: x.headline || '', legenda: x.descricao || '', texto_capa_ocr_bruto: x.tipo === 'carrossel' ? (x.paginas || []).map((p, i) => `[p.${i + 1}] ${p?.texto || ''}`).join('\n') : x.capaTexto || '', transcricao: x.transcricao || '', desempenho_x: b.m && num(x[b.c]) ? Math.round((num(x[b.c]) / b.m) * 100) / 100 : '' }; });
}
/** Junta coletas do mesmo post: vale a mais nova, e o que faltar nela vem da anterior. */
export function une(coletas) {
  const m = new Map(); for (const c of [...coletas].sort((a, b) => a.m - b.m)) for (const x of c.linhas) { const cod = String(x.codigo || '').trim(); if (!/^[\w-]{5,}$/.test(cod)) continue; const v = m.get(cod) || {}, n = { ...v, perfil: c.perfil, codigo: cod }; for (const k of ['link', 'tipo', 'data', 'views', 'curtidas', 'headline', 'legenda', 'transcricao', 'desempenho_x', 'texto_capa_ocr_bruto']) { const y = x[k]; if (k === 'transcricao' ? String(y || '').length >= String(v[k] || '').length : y !== '' && y != null) n[k] = y; } m.set(cod, n); }
  const L = [...m.values()].filter((x) => !BARRADO.test(`${x.headline || ''} ${x.legenda || ''} ${x.transcricao || ''}`)), v = {}; for (const x of L) for (const w of new Set(pal(semTempo(x.transcricao) + ' ' + (x.legenda || '')))) v[w] = (v[w] || 0) + 1; const conhece = new Set(Object.keys(v).filter((w) => v[w] > 1));
  const fr = {}; for (const x of L) for (const y of new Set(String(x.legenda || '').split(/(?<=[.!?…])\s+|\n+/).map(junta))) if (y) fr[y] = (fr[y] || 0) + 1; const bordao = new Set(Object.keys(fr).filter((y) => fr[y] > 2)); /* frase que se repete em toda legenda não é gancho */
  return L.map(({ texto_capa_ocr_bruto: ocr, ...x }) => { const fala = semTempo(x.transcricao).trim(), pg = x.tipo === 'carrossel' ? paginas(ocr, conhece) : [], p1 = abertura(pg.join('\n')), capa = capaBoa(x.headline, conhece) ? junta(x.headline).replace(/(?:\s+[\p{L}]{1,2}[.”"]?){1,2}$/u, '') : '', f = abertura(fala), pag = p1 && pal(p1).filter((w) => conhece.has(w)).length / pal(p1).length >= 0.92 && !/(^|\s)[^\saeoéàiáAEOÉÀI\d](?=\s|$)/u.test(p1) && !/[{}|=<>\\_~*#©®¥§]/.test(p1) ? p1 : '', g = f || pag || capa || legenda(x.legenda, bordao), corpo = fala.length > 80 ? junta(fala) : pg.length ? pg.join('\n\n') : String(x.legenda || '').trim(); return { ...x, gancho: g, de: g ? (f ? 'fala' : pag ? 'pagina' : capa ? 'capa' : 'legenda') : '', capa: f && capa ? capa : '', corpo, abre: tipoAbertura(g), tema: temaDe(g, corpo), idioma: idioma(g + ' ' + corpo) }; });
}
/** Texto das páginas do carrossel, sem o cabeçalho de perfil. Volta vazio se a leitura da imagem veio ruim. */
export function paginas(t, conhece) {
  const P = String(t ?? '').split(/\[p\.\d+\]/).map((p) => p.split('\n').map(junta).filter((l) => pal(l).length && !/@\w|x\.com|^\W*\d+\s*\/\s*\d+\W*$/i.test(l) && (pal(l).length < 2 ? pal(l)[0].length > 2 && conhece.has(pal(l)[0]) : pal(l).filter((w) => conhece.has(w)).length / pal(l).length >= 0.6)).join('\n')).filter(Boolean);
  const w = pal(P.join(' ')); return w.length >= 15 && w.filter((x) => conhece.has(x)).length / w.length >= 0.8 ? P : [];
}
/** Conta por jeito de abrir. Só com cinco posts ou mais, para não virar palpite. */
export const porAbertura = (L) => { const g = {}; for (const x of L) if (x.abre && num(x.desempenho_x)) (g[x.abre] ||= []).push(num(x.desempenho_x)); return Object.entries(g).filter(([, l]) => l.length >= 5).map(([abre, l]) => ({ abre, n: l.length, x: Math.round(med(l) * 100) / 100 })).sort((a, b) => b.x - a.x); };
export function criarCatalogo() {
  let arq = new Map(), posts = [], ger = 0, indo = null; const nomes = new Map();
  async function le(p, m, perfil) { const t = await readFile(p, 'utf8'); if (!/\.json$/i.test(p)) return { m, perfil, linhas: csv(t) }; const j = JSON.parse(t); return { m, perfil, linhas: j.transcritor === 1 ? doJson(j) : [] }; }
  /** raizes: pastas que guardam uma subpasta por coleta (dados.csv) ou por perfil (dados.json). */
  const varre = (raizes) => (indo ||= (async () => {
    const n = new Map(); let mudou = false; for (const r of new Set(raizes)) { let l; try { l = await readdir(r, { withFileTypes: true }); } catch { continue; } for (const d of l) { if (!d.isDirectory() || BARRADO.test(d.name)) continue; for (const a of ['dados.csv', 'dados.json']) { const p = join(r, d.name, a); let s; try { s = await stat(p); } catch { continue; } if (s.size > 4e7) continue; const v = arq.get(p); if (v?.m === s.mtimeMs) n.set(p, v); else try { n.set(p, { ...(await le(p, s.mtimeMs, perfilDaPasta(d.name))), pasta: d.name }); mudou = true; } catch (e) { if (v) n.set(p, v); console.warn('Coleta', d.name, e.message); } break; } } }
    if (n.size !== arq.size) mudou = true; arq = n; if (mudou) { const g = {}; for (const c of arq.values()) (g[c.perfil] ||= []).push(c); posts = Object.values(g).flatMap(une); ger++; } return posts;
  })().finally(() => { indo = null; }));
  const de = (perfil) => posts.filter((x) => x.perfil === String(perfil || '').replace(/^@/, '').toLowerCase());
  return { varre, de, posts: () => posts, geracao: () => ger, coletas: () => [...arq.entries()].map(([p, c]) => ({ caminho: dirname(p), pasta: c.pasta, perfil: c.perfil, m: c.m, n: c.linhas.length })), nome: (p) => nomes.get(p) || '', nomeia: (perfil, nome) => { if (perfil && nome) nomes.set(perfil, nome); },
    /** De quem o pedido fala: pelo @, ou pelo nome da ficha. */
    citado: (t) => { const s = semAcento(String(t)).toLowerCase(); for (const p of new Set(posts.map((x) => x.perfil))) { const n = semAcento(nomes.get(p) || '').toLowerCase(); if (new RegExp(`(^|[^\\w.])@?${p.replace(/[.]/g, '\\.')}(?![\\w])`).test(s) || (n.length > 4 && new RegExp(`(^|[^a-z])${n.replace(/[^a-z0-9 ]/g, '.')}(?![a-z])`).test(s))) return p; } return ''; } };
}
/** Um catálogo só, usado pelas Referências, pelo Argos e pelo estudo de players. */
export const CAT = criarCatalogo();
const CASA = () => process.env.D27_CASA || process.env.USERPROFILE || process.env.HOME || '/x';
export const pastasDoPC = () => [join(CASA(), 'Downloads', 'Transcritor'), join(CASA(), 'Downloads', 'Transcriptex'), join(CASA(), 'OneDrive', 'Downloads', 'Transcritor')];
/** O que é coletado no celular chega pela pasta Transcritor do Google Drive, quando ele estiver ligado no aplicativo. */
export const pastasDoDrive = (acervo) => { let b = acervo || ''; for (let i = 0; b && i < 7; i++) { if (/^(meu drive|my drive)$/i.test(basename(b))) return [join(b, 'Transcritor'), join(b, 'Transcriptex')]; const p = dirname(b); if (p === b) break; b = p; } return []; };
