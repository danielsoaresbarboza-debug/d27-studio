// O que o Daniel postou em cada dia, nas duas contas. Ele marca com um toque; o que passou pelo fluxo ou veio na coleta do Instagram entra sozinho. Não usa IA.
export const TIPOS = { st: 'Stories', re: 'Reels', ca: 'Carrossel', im: 'Imagem única' }, CONTAS = { p: 'principal', s: 'paralelo' };
const DE = { carrossel: 'ca', 'carrossel-x': 'ca', pessoa: 'ca', imagem: 'im', stories: 'st', reels: 're', Carrossel: 'ca', Reel: 're', Imagem: 'im' }, p2 = (n) => String(n).padStart(2, '0');
export const diaDe = (t) => { const d = new Date(t); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`; };
const soma = (dia, n) => { const [a, m, d] = dia.split('-').map(Number); return diaDe(new Date(a, m - 1, d + n)); }, certo = (d) => /^\d{4}-\d\d-\d\d$/.test(d || '') && soma(d, 0) === d;
export function criarRegistro({ ler, gravar }) {
  const E = () => ({ p: {}, s: {}, ...ler() });
  /** O que já se sabe sem perguntar. As coletas do Instagram são só da conta principal. */
  function auto(fluxos = [], ig = null) { const o = {}, poe = (d, k, de) => { if (certo(d) && k) (o[d] ||= {})[k] ||= de; }; for (const f of fluxos) if (!f.teste && f.feitos?.posta) poe(diaDe(f.feitos.posta), DE[f.formato], 'fluxo'); for (const x of ig?.posts || []) poe(String(x.dia).slice(0, 10), DE[x.tipo], 'instagram'); return { p: o, s: {} }; }
  function marca({ conta, dia, f, sim }, agora = Date.now()) {
    if (!CONTAS[conta]) throw Error('Conta desconhecida.'); if (!certo(dia) || dia > diaDe(agora) || dia < soma(diaDe(agora), -400)) throw Error('Escolha um dia que já passou.'); if (f !== 'nada' && !TIPOS[f]) throw Error('Formato desconhecido.');
    const x = E(), o = { ...x[conta][dia] }; if (f === 'nada') { for (const k of Object.keys(o)) delete o[k]; if (sim) o.nada = 1; } else { delete o.nada; if (sim) o[f] = 1; else delete o[f]; } if (Object.keys(o).length) x[conta][dia] = o; else delete x[conta][dia]; gravar(x);
    return f === 'nada' ? (sim ? 'Anotado: sem postagem nesse dia.' : 'Desmarquei.') : sim ? `Anotado: ${TIPOS[f]}, no ${CONTAS[conta]}.` : 'Desmarquei.'; }
  const junta = (fx, ig) => { const m = E(), a = auto(fx, ig), o = {}; for (const c of Object.keys(CONTAS)) { o[c] = {}; for (const d of new Set([...Object.keys(m[c]), ...Object.keys(a[c])])) { const y = { ...m[c][d], ...a[c][d] }; if (a[c][d]) delete y.nada; o[c][d] = y; } } return o; };
  /** O resumo que o Jarvis lê. Dia sem marca é dito como sem marca, nunca como "não postou". */
  function texto(fx, ig, agora = Date.now()) { const x = junta(fx, ig), h = diaDe(agora), ds = Array.from({ length: 14 }, (_, i) => soma(h, -i)); return Object.entries(CONTAS).map(([c, n]) => { if (!Object.keys(x[c]).length) return ''; return `Instagram ${n}: ` + ds.map((d) => `${d.slice(8)}/${d.slice(5, 7)} ${!x[c][d] ? 'sem marca' : x[c][d].nada ? 'não postou' : Object.keys(TIPOS).filter((k) => x[c][d][k]).map((k) => TIPOS[k]).join(' e ')}`).join('; '); }).filter(Boolean).join('\n'); }
  return { marca, estado: junta, texto };
}
