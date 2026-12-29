// Quanto cada pessoa, cada etapa e cada peça gastou de verdade. A conta vem da resposta da própria IA; aqui só se sabe de quem era o trabalho.
import { AsyncLocalStorage } from 'node:async_hooks';
const onde = new AsyncLocalStorage(), dia = (d = new Date()) => d.toLocaleDateString('sv-SE'), PAGA = new Set(['claude', 'codex']);
export const comGasto = (g, f) => onde.run(g || {}, f);
export function criarGastos({ ler, gravar }) {
  const E = () => { const x = ler(); x.dias ||= {}; x.pecas ||= {}; return x; }, soma = (o, e, s) => { o.n = (o.n || 0) + 1; o.e = (o.e || 0) + (e || 0); o.s = (o.s || 0) + (s || 0); };
  function mede(ia, e, s) { const g = onde.getStore() || {}, x = E(), d = (x.dias[dia()] ||= {}), q = (d[g.quem ?? 'casa'] ||= {}); soma((q[ia] ||= {}), e, s); if (g.etapa) soma(((q.etapas ||= {})[g.etapa] ||= {}), e, s); if (g.peca) { const p = (x.pecas[g.peca] ||= { tipo: g.tipo || '' }); soma((p[ia] ||= {}), e, s); p.quando = new Date().toISOString(); } for (const k of Object.keys(x.dias).sort().slice(0, -60)) delete x.dias[k]; const ks = Object.keys(x.pecas); if (ks.length > 150) delete x.pecas[ks[0]]; gravar(x); }
  const total = (o) => { const r = { n: 0, t: 0, livre: 0, nl: 0 }; for (const [k, v] of Object.entries(o)) { if (!v || typeof v !== 'object' || k === 'etapas') continue; if (PAGA.has(k)) { r.n += v.n || 0; r.t += (v.e || 0) + (v.s || 0); } else { r.nl += v.n || 0; r.livre += (v.e || 0) + (v.s || 0); } } return r; };
  /** A semana por pessoa e a média por tipo de peça. Plano pago e IA gratuita separados. */
  function estado() { const x = E(), de = dia(new Date(Date.now() - 6 * 864e5)), por = {}; for (const [k, d] of Object.entries(x.dias)) if (k >= de) for (const [q, v] of Object.entries(d)) { const t = total(v), y = (por[q] ||= { n: 0, t: 0, livre: 0, nl: 0 }); for (const c of ['n', 't', 'livre', 'nl']) y[c] += t[c]; }
    const tipos = {}; for (const p of Object.values(x.pecas)) { const t = total(p); if (!t.n) continue; const y = (tipos[p.tipo || 'Outros'] ||= { pecas: 0, n: 0, t: 0 }); y.pecas++; y.n += t.n; y.t += t.t; }
    return { por: Object.entries(por).map(([q, v]) => ({ q, ...v })).sort((a, b) => b.t - a.t), tipos: Object.entries(tipos).map(([tipo, v]) => ({ tipo, pecas: v.pecas, n: Math.round(v.n / v.pecas * 10) / 10, t: Math.round(v.t / v.pecas) })).sort((a, b) => b.t - a.t), desde: Object.keys(x.dias).sort()[0] || '' }; }
  return { mede, estado, peca: (id) => { const p = E().pecas[id]; return p ? total(p) : null; } };
}
/** Peças aprovadas sem pedido de ajuste, por pessoa. Conta do programa, a partir do que Daniel fez. */
export function acertos(missoes, ent) { const o = {}; for (const m of missoes) { const x = ent[m.id]; if (!x || m.estado !== 'completed') continue; const y = (o[m.dono] ||= { aprovadas: 0, primeira: 0 }); y.aprovadas++; if (!(x.passos || []).some((p) => /refez com o seu ajuste/.test(p.oque))) y.primeira++; } return o; }
