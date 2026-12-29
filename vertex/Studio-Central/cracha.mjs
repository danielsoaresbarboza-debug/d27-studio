// O crachá de cada pessoa no Claude Code: com que ferramentas ela abre e com quanto esforço pensa. Quem não programa não carrega as ferramentas de quem programa.
const BASE = ['Read', 'Write', 'Edit', 'Bash', 'PowerShell', 'Grep', 'Glob', 'AskUserQuestion'];
export const KITS = { basico: { nome: 'Arquivos', faz: 'Lê, escreve e organiza arquivos', l: BASE }, rede: { nome: 'Arquivos e internet', faz: 'Também pesquisa e abre páginas', l: [...BASE, 'WebSearch', 'WebFetch'] }, completo: { nome: 'Tudo', faz: 'Skills, conectores e ajudantes. Pesa cerca de cinco vezes mais ao abrir', l: null } };
export const RITMOS = { rapido: { nome: 'Rápido', faz: 'Modelo mais leve, para tarefa simples', a: ['--model', 'sonnet', '--effort', 'low'] }, normal: { nome: 'Normal', faz: 'O modelo que você usa no Claude Code', a: [] }, capricho: { nome: 'Caprichado', faz: 'Pensa mais antes de responder', a: ['--effort', 'high'] } };
const REDE = new Set(['inteligencia', 'estrategia', 'gerencia']);
export const padrao = (p = {}) => ({ kit: p.area === 'tecnologia' ? 'completo' : !p.id || REDE.has(p.area) ? 'rede' : 'basico', ritmo: 'normal' });
export function criarCrachas({ ler, gravar, pessoa }) {
  const de = (id, q) => { const x = ler()[id] || {}, p = padrao(q || pessoa(id)); return { kit: KITS[x.kit] ? x.kit : p.kit, ritmo: RITMOS[x.ritmo] ? x.ritmo : p.ritmo }; };
  return { de, muda: (id, { kit, ritmo }) => { if ((kit && !KITS[kit]) || (ritmo && !RITMOS[ritmo])) throw Error('Opção desconhecida.'); const x = ler(); x[id] = { ...de(id), ...(kit ? { kit } : {}), ...(ritmo ? { ritmo } : {}) }; gravar(x); return x[id]; },
    /** O que vai na linha de abertura do Claude Code. */
    abre: (id) => { const c = de(id), l = KITS[c.kit].l; return [...(l ? ['--tools', l.join(','), '--strict-mcp-config'] : []), ...RITMOS[c.ritmo].a]; } };
}
