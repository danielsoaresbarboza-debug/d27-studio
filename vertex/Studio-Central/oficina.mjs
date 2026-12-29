// A oficina: um lugar só para as ferramentas sem IA, os crachás, a pasta arrumada, o Orun e o que se repete.
import { existsSync, readFileSync, statSync } from 'node:fs';
import { FERRAMENTAS, conferex, montex, fatiex, limpex, metrex, repetex } from './ferramentas.mjs';
import { KITS, RITMOS } from './cracha.mjs';
import { BARRADO } from './nuvem.mjs';
const precisa = (v, m) => { if (!v) throw Error(m); return v; }, N = (n) => Number(n || 0).toLocaleString('pt-BR');
export function criarOficina({ ler, gravar, ordenex, orun, crachas, catalogo, pedidos, equipe, fechaPC = () => {}, mudou = () => {} }) {
  const E = () => { const x = ler(); x.usos ||= {}; x.quieto ||= {}; return x; }, usou = (id, n = 1) => { const x = E(), y = (x.usos[id] ||= { n: 0 }); y.n += n; y.ultima = new Date().toISOString(); gravar(x); };
  let rep = { em: 0, l: [] }; const repete = () => { if (Date.now() - rep.em > 300000) { let l = []; try { l = repetex(pedidos().filter((p) => !BARRADO.test(p.texto))); } catch (e) { console.warn('Repetex:', e.message); } rep = { em: Date.now(), l }; } const q = E().quieto; return rep.l.filter((x) => !(q[x.id] >= x.n)); };
  const lista = (l) => l.map((x) => '- ' + x).join('\n');
  /** Uso na mão, por Daniel ou por alguém da equipe pelo terminal. */
  function usa(p) {
    const f = precisa(FERRAMENTAS.find((x) => x.id === p.id), 'Não conheço essa ferramenta.'); let t = String(p.texto || ''); precisa(t.length < 400000, 'O texto é grande demais.'); let saida = '', mais = {};
    if (f.usa === 'texto') precisa(t.trim().length > 10, 'Cole o texto primeiro.');
    if (f.id === 'conferex') { const c = conferex(t, { tipo: p.formato || '' }), n = c.n; saida = [c.ok ? 'Forma certa.' : `Para arrumar:\n${lista(c.conserta)}`, c.falta.length && `Falta você completar:\n${lista(c.falta)}`, c.avisa.length && `Vale olhar:\n${lista(c.avisa)}`, [n.slides && `${n.slides} slides`, n.partes && `${n.partes} partes`, `${N(n.palavras)} palavras`, n.segundos && `perto de ${n.segundos} segundos de fala`, n.legenda && `legenda com ${N(n.legenda)} letras`].filter(Boolean).join(', ') + '.'].filter(Boolean).join('\n\n'); }
    else if (f.id === 'montex') { const m = precisa(montex(t, p.titulo || ''), 'Não achei os slides. Separe com "Slide 1", "Slide 2" e assim por diante.'); saida = `${m.slides} slides prontos: ${m.titulo}.${m.fez.length ? `\n\nO que arrumei:\n${lista(m.fez)}` : ''}${m.motor.erros.length ? `\n\nAinda falta:\n${lista(m.motor.erros)}` : ''}`; mais = { abrir: 'motor', dados: m.motor.texto }; }
    else if (f.id === 'fatiex') { const x = fatiex(t); saida = `Threads: ${x.threads.length} ${x.threads.length === 1 ? 'post' : 'posts'}. X: ${x.x.length} ${x.x.length === 1 ? 'post' : 'posts'}.`; mais = { posts: x }; }
    else if (f.id === 'limpex') { const x = limpex(t); saida = x.texto; mais = { nota: `De ${N(x.antes)} para ${N(x.depois)} letras.`, copia: true }; }
    else if (f.id === 'metrex') { const q = catalogo.citado(p.perfil || t) || String(p.perfil || '').replace(/^@/, '').toLowerCase(), m = precisa(metrex(q, catalogo.de(q)), 'Ainda não há coleta desse perfil. Faça no Transcriptex, que ela entra sozinha.'); saida = m.texto; mais = { copia: true }; }
    else throw Error(`O ${f.nome} trabalha sozinho, dentro dos fluxos.`);
    usou(f.id); mudou(); return { ok: true, saida, ...mais }; }
  async function acao(p) {
    if (p.tipo === 'ferramenta') return usa(p);
    if (p.tipo === 'ordenex') { if (p.oque === 'ver') return { ok: true, previa: ordenex.previa(p.lugar) }; if (p.oque === 'desfaz') { const r = ordenex.desfaz(); mudou(); return { ok: true, texto: `Voltei ${r.voltou} ${r.voltou === 1 ? 'arquivo' : 'arquivos'} para o lugar.${r.ficou ? ` ${r.ficou} não voltaram porque mudaram depois.` : ''}` }; } precisa(p.oque === 'faz', 'Ação desconhecida.'); const r = ordenex.aplica(p.id); usou('ordenex'); mudou(); return { ok: true, texto: `${r.feitos} ${r.feitos === 1 ? 'arquivo arrumado' : 'arquivos arrumados'} em ${r.nome}.${r.pulou ? ` ${r.pulou} ficaram no lugar porque estão em uso ou mudaram.` : ''}` }; }
    if (p.tipo === 'orun-ficha') { const q = precisa(equipe().find((x) => x.id === p.id), 'Pessoa não encontrada.'); if (p.oque === 'faz') { precisa(!orun.rodando(), 'O Orun já está em uma ficha. Espere ele terminar.'); orun.melhora(q.id).catch((e) => { const x = E(); x.erroOrun = `${q.nome}: ${e.message}`; gravar(x); mudou(); }); const x = E(); delete x.erroOrun; gravar(x); return { ok: true, texto: `O Orun começou a ficha de ${q.nome}. Pode levar alguns minutos.` }; }
      if (p.oque === 'aceita') { orun.aceita(q.id, p.texto); fechaPC(q.id); return { ok: true, texto: `${q.nome} já trabalha com a ficha nova.` }; } if (p.oque === 'recusa') { orun.recusa(q.id); return { ok: true, texto: 'Ficou como estava.' }; } if (p.oque === 'volta') { orun.volta(q.id); fechaPC(q.id); return { ok: true, texto: `${q.nome} voltou para a instrução anterior.` }; } throw Error('Ação desconhecida.'); }
    if (p.tipo === 'cracha') { const q = precisa(equipe().find((x) => x.id === p.id), 'Pessoa não encontrada.'); crachas.muda(q.id, { kit: p.kit, ritmo: p.ritmo }); fechaPC(q.id); mudou(); return { ok: true, texto: `Crachá de ${q.nome} atualizado.` }; }
    if (p.tipo === 'repetex') { const x = E(); x.quieto[String(p.id).slice(0, 120)] = Number(p.n) || 99; gravar(x); mudou(); return { ok: true }; }
    throw Error('Ação desconhecida.'); }
  return { acao, usou, estado: (eq = equipe()) => ({ ferramentas: FERRAMENTAS, usos: E().usos, repete: repete(), orun: orun.estado(eq), erroOrun: E().erroOrun || '', arrumou: ordenex.ultima(), perfis: [...new Set(catalogo.posts().map((x) => x.perfil))].sort(), crachas: Object.fromEntries(eq.map((p) => [p.id, crachas.de(p.id, p)])), kits: Object.entries(KITS).map(([k, v]) => ({ k, nome: v.nome, faz: v.faz })), ritmos: Object.entries(RITMOS).map(([k, v]) => ({ k, nome: v.nome, faz: v.faz })) }) };
}
