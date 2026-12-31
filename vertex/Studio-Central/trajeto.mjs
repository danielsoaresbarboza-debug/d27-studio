// O trajeto dos fluxos: quantas vezes cada um rodou, por onde cada peça passou, onde voltou, onde travou e quantos pedidos às IAs gastou.
// Só conta o que já está guardado. Não usa IA.
import { PROCESSOS, andamento } from './processos.mjs';
const T = (v) => { const n = +new Date(v || 0); return Number.isFinite(n) ? n : 0; };
/** Que passo mandou a peça de volta, pelo registro da produção. */
const VOLTA = [[/^pediu correção/, 'revisa'], [/^corrigiu o que o Hermes/, 'confere'], [/^corrigiu pelo Stories 10x/, 'dezx'], [/^refez com o seu ajuste/, 'aprova']];
/** fluxos: o registro bruto. trilha: onde a peça está hoje. ent: o registro da produção de cada missão. ia: pedidos medidos por missão. */
export function trajeto({ fluxos, painel, trilha, ent = {}, ia = () => null }) {
  const por = {}, pecas = [], ms = new Map([...painel.missoes, ...painel.concluidas].map((m) => [m.id, m]));
  for (const f of fluxos) {
    const p = PROCESSOS.find((x) => x.formato === f.formato); if (!p) continue; const m = ms.get(f.missao), x = m?.producao || ent[f.missao] || {}, t = m ? trilha(f, painel) : null, D = f.feitos || {};
    const base = t || { ...f, quandos: { ...D, ...(D.levou || D.arte ? { aprova: D.levou || D.arte } : {}) } }, falsa = { producao: x, semResultado: !(x.pronta || D.levou || D.arte), estado: D.levou || D.arte ? 'completed' : 'cancelada' }, et = andamento(base, m || falsa), seq = p.passos;
    // sem revisão aprovada, o erro nasceu na revisão, mesmo que um passo antes dela não tenha rodado
    const er = seq.find((s) => et[s.k] === 'erro'); if (er && er.k !== 'revisa' && (x.passos || []).findLast((y) => VOLTA.some(([r]) => r.test(y.oque)) || /^conferiu e/.test(y.oque))?.oque.startsWith('pediu correção') && seq.some((s) => s.k === 'revisa')) { et[er.k] = 'pulou'; et.revisa = 'erro'; }
    const at = seq.find((s) => ['erro', 'agora', 'voce'].includes(et[s.k])), sit = D.posta ? (f.teste ? 'teste' : 'postada') : f.parado ? 'desistiu' : !m ? (at && et[at.k] === 'erro' ? 'travou' : 'cancelada') : at && et[at.k] === 'erro' ? 'erro' : 'ativa', q = ia(f.missao);
    const desde = Math.max(T(f.criado), ...Object.values(D).map(T), ...(x.passos || []).map((y) => T(y.quando)), T(m?.ultimo));
    pecas.push({ id: f.id, m: f.missao, formato: f.formato, tema: f.tema, teste: !!f.teste, sit, passo: ['ativa', 'erro', 'travou'].includes(sit) ? at?.k || '' : '', vez: ['ativa', 'erro', 'travou'].includes(sit) && at ? et[at.k] : '', etapas: et, criado: f.criado, desde: new Date(desde).toISOString(), adiado: f.adiado || '', ia: q ? (q.n || 0) + (q.nl || 0) : null });
    const o = (por[f.formato] ||= { n: 0, testes: 0, ativas: 0, postadas: 0, saiu: 0, travou: 0, ia: 0, comIa: 0, passos: {} }), poe = (k, c, n = 1) => { const y = (o.passos[k] ||= { passou: 0, voltou: 0, travou: 0, aqui: 0 }); y[c] += n; };
    o.n++; if (f.teste) o.testes++; if (sit === 'ativa' || sit === 'erro') o.ativas++; else if (sit === 'postada') o.postadas++; else if (sit !== 'teste') o.saiu++; if (sit === 'travou' || sit === 'erro') o.travou++; if (q) { o.ia += (q.n || 0) + (q.nl || 0); o.comIa++; }
    for (const s of seq) if (et[s.k] === 'feito') poe(s.k, 'passou'); if (at && (sit === 'travou' || sit === 'erro')) poe(at.k, 'travou'); if (at && ['ativa', 'erro'].includes(sit)) poe(at.k, 'aqui');
    for (const y of x.passos || []) { const k = VOLTA.find(([r]) => r.test(y.oque))?.[1]; if (k && seq.some((s) => s.k === k)) poe(k, 'voltou'); }
  }
  return { por, pecas: pecas.reverse() };
}
