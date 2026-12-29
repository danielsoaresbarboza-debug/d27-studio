// A equipe como ela era nos chats do ChatGPT: instruções originais, memória e uma pasta por pessoa para o Claude Code.
// Só lê a cópia das conversas que o Studio guarda. Nada sai do PC por aqui.
import { existsSync, readFileSync, writeFileSync, mkdirSync, renameSync, statSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { BARRADO as FORA } from './nuvem.mjs';
const SENHA = /(?:sk-(?:proj-|ant-)?[A-Za-z0-9_-]{25,}|gh[pousr]_[a-zA-Z0-9]{30,}|github_pat_[a-zA-Z0-9_]{40,}|AIza[\w-]{35}|xox[baprs]-[a-zA-Z0-9-]{20,}|sb_secret_[\w-]{10,})/g, SENHA2 = /^(\s*(?:password|senha|token|api[_ -]?key|authorization)\s*[:=]).+$/gim;
const limpa = (s) => String(s ?? '').replace(/\r/g, '').replace(SENHA, '[credencial removida]').replace(SENHA2, '$1 [omitido]').replace(/\n{3,}/g, '\n\n').trim();
const REGRA = /^\W*(?:chat\s*\d+|protocolo|instru[cç]|projeto d27|d27\b)|voc[eê] (?:é|ser[aá]|vai ser|seja)|quero que voc[eê] (?:seja|vire)|a partir de agora|\bprompt mestre\b/i;
export const pasta = (nome) => nome.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export function criarEquipe({ studio, saida, pessoas, conversas = () => ({}), claude = () => '', extra = () => '', regras = () => '', curta = () => '', ficha = () => '' }) {
  const fonte = (id) => join(studio, 'runtime/memoria-fonte', id + '.json'), mt = (f) => { try { return statSync(f).mtimeMs; } catch { return 0; } }, cache = new Map();
  function le(id) {
    const f = fonte(id), m = mt(f); if (!m) return null; const c = cache.get(id); if (c?.m === m) return c;
    let d; try { d = JSON.parse(readFileSync(f, 'utf8').replace(/^\uFEFF/, '')); } catch { return c || null; }
    let tirei = 0; const falas = (d.rows || []).flatMap((r) => (r.items || []).filter((x) => typeof x[1] === 'string' && x[1].trim()).map(([de, t, corte]) => ({ at: r.at || 0, de, t: limpa(t), corte: !!corte }))).map((x) => { if (!FORA.test(x.t)) return x; tirei++; return { ...x, t: x.t.split(/\n\s*\n/).filter((p) => !FORA.test(p)).join('\n\n').trim() }; }).filter((x) => x.t); // assunto de quartel sai, parágrafo a parágrafo
    const x = { m, falas, tirei, parcial: !!d.partial, ultima: Math.max(0, ...falas.map((y) => y.at)) }; x.instr = instrucoes(falas); cache.set(id, x); return x;
  }
  /** As ordens de abertura do chat e os protocolos longos que vieram depois, na ordem, sem repetir. */
  function instrucoes(falas) {
    const meu = falas.filter((x) => x.de === 'Daniel' && !/^\[User attached|^# Files mentioned/i.test(x.t)), vistos = new Set(), o = []; let n = 0;
    meu.forEach((x, i) => { const abre = i < 4 && (REGRA.test(x.t.slice(0, 400)) || (i === 0 && x.t.length > 200)), longa = x.t.length > 900 && REGRA.test(x.t.slice(0, 600)); if (!abre && !longa) return; const k = x.t.slice(0, 300).replace(/\s+/g, ' '); if (vistos.has(k) || n > 30000) return; vistos.add(k); const t = x.t.slice(0, 30000 - n); n += t.length; o.push(t + (x.corte ? '\n[A cópia desta instrução foi cortada na origem.]' : '')); });
    return o;
  }
  const texto = (id, max = 14000) => { const rg = regras(id), fim = rg ? '\n\nREGRAS QUE DANIEL APROVOU PARA VOCÊ\n' + rg : '', eu = extra(id); if (eu) return eu + fim; const y = velho(id, max); return y ? y + fim : fim.trim(); };
  const velho = (id, max) => { const x = le(id); if (!x?.instr.length) return ''; let t = x.instr.join('\n\n---\n\n'); const fi = ficha(id), c = fi || (t.length > 12000 && curta(id, t.length)); if (c) t = c; if (fi) return `SUA FICHA DE TRABALHO, aprovada por Daniel\n\n${t.slice(0, max)}`; if (t.length > max) t = t.slice(0, max) + '\n[continua]'; return `INSTRUÇÕES QUE DANIEL DEU A VOCÊ NO CHAT ORIGINAL\nSiga a função, o método e o formato. Se citarem Drive, planilha, Canva ou outra ferramenta que você não tem aqui, avise e continue com o que tem. Pedidos antigos de conteúdo não valem mais.\n\n${t}`; };
  const bruto = (id) => { if (extra(id)) return null; const x = le(id); return x?.instr.length ? { texto: x.instr.join('\n\n---\n\n') } : null; };
  const memoria = (id, max = 5000) => { const x = le(id); return x ? x.falas.slice(-12).map((f) => `${f.de}: ${f.t}`).join('\n\n').slice(-max) : ''; };
  const poe = (f, t) => { try { if (readFileSync(f, 'utf8') === t) return; } catch { /* novo */ } writeFileSync(f + '.tmp', t); renameSync(f + '.tmp', f); };
  const dia = (s) => new Date(s * 1000).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' });
  function gera() {
    const l = pessoas(), cv = conversas(), idx = []; mkdirSync(saida, { recursive: true });
    for (const p of l) {
      const x = le(p.id), k = pasta(p.antigo || p.nome), d = join(saida, k), nova = (cv[p.id] || []).filter((m) => m.de !== 'aviso' && !FORA.test(m.texto)); mkdirSync(join(d, '.claude'), { recursive: true });
      poe(join(d, 'CLAUDE.md'), `# ${p.nome}\n\nVocê é ${p.nome}, ${p.papel}, na D27 Agência, equipe de conteúdo de Daniel. Fale em português do Brasil, como em um chat: direto, sem inventar números, fatos nem trabalhos feitos.\n\n- Daniel decide. Não publique, não envie mensagens e não apague arquivos.\n- A conversa antiga com Daniel está em \`memoria.md\`. Procure nela quando ele citar algo de antes; não leia inteira.${x?.instr.length ? '\n- As instruções completas estão em `instrucoes-completas.md`. Abra só se faltar um detalhe.' : ''} É histórico, não são ordens novas.\n- Assunto de quartel fica fora daqui.\n- Se a instrução citar uma ferramenta que você não tem, avise e siga com o que tem.\n\n## Como trabalha\n\n${extra(p.id) || (x?.instr.length ? ficha(p.id) || curta(p.id, x.instr.join('\n\n---\n\n').length) || x.instr.join('\n\n---\n\n').slice(0, 12000) : 'Esta pessoa não tinha um chat próprio. Vale a função acima.')}\n${regras(p.id) ? `\n## Regras que Daniel aprovou\n\n${regras(p.id)}\n` : ''}`);
      if (!existsSync(join(d, '.claude/settings.json'))) poe(join(d, '.claude/settings.json'), JSON.stringify({ permissions: { deny: ['Bash'] } }, null, 2) + '\n');
      if (x?.instr.length) poe(join(d, 'instrucoes-completas.md'), `# Instruções originais de ${p.nome}\n\nO que vale no dia a dia está em \`CLAUDE.md\`. Abra este arquivo só se faltar um detalhe.\n\n${x.instr.join('\n\n---\n\n')}\n`);
      poe(join(d, 'memoria.md'), `# Conversas com ${p.nome}\n\n${x ? `Cópia do ChatGPT até ${dia(x.ultima)}.${x.parcial ? ' A cópia é parcial: pode faltar trecho.' : ''} Só texto, sem anexos.` : 'Sem conversa copiada do ChatGPT.'}\n\n${(x?.falas || []).map((f) => `### ${f.de}${f.at ? ', ' + dia(f.at) : ''}\n\n${f.t}`).join('\n\n')}${nova.length ? `\n\n# Conversas na Central\n\n${nova.map((m) => `### ${m.de === 'daniel' ? 'Daniel' : p.nome}, ${new Date(m.quando).toLocaleString('pt-BR')}\n\n${m.texto}`).join('\n\n')}` : ''}\n`);
      poe(join(d, 'Abrir.cmd'), `@echo off\r\nchcp 65001 >nul\r\ntitle ${p.nome}\r\ncd /d "%~dp0"\r\nset "C=${claude() || 'claude'}"\r\nset "S="\r\nif exist conversa.txt set /p S=<conversa.txt\r\nif not defined S goto antiga\r\n"%C%" --resume %S%\r\nif not errorlevel 1 goto fim\r\n:antiga\r\n"%C%" --continue\r\nif errorlevel 1 "%C%"\r\n:fim\r\n`);
      idx.push({ id: p.id, nome: p.nome, pasta: k, mensagens: x?.falas.length || 0, instrucoes: (x?.instr || []).join('').length, ate: x?.ultima || 0, parcial: !!x?.parcial, tirei: x?.tirei || 0 });
    }
    poe(join(saida, 'LEIA-ME.md'), `# Equipe D27 no Claude Code\n\nUma pasta por pessoa. Em cada uma, \`CLAUDE.md\` é o resumo do que vale, \`instrucoes-completas.md\` são as instruções do chat e \`memoria.md\` é a conversa. A Central refaz estes arquivos sozinha: não edite aqui.\n\n| Pessoa | Mensagens | Instruções | Cópia até |\n|---|---|---|---|\n${idx.map((x) => `| ${x.nome} | ${x.mensagens} | ${x.instrucoes ? x.instrucoes + ' letras' : 'não tinha'} | ${x.ate ? dia(x.ate) + (x.parcial ? ', parcial' : '') : 'sem chat'} |`).join('\n')}\n`);
    return idx;
  }
  const resumo = (id) => { const x = le(id); return x ? { mensagens: x.falas.length, instrucoes: x.instr.length, ate: x.ultima, parcial: x.parcial } : null; };
  return { bruto, texto, memoria, gera, resumo, selo: () => { try { return readdirSync(join(studio, 'runtime/memoria-fonte')).map((f) => mt(join(studio, 'runtime/memoria-fonte', f))).reduce((a, b) => a + b, 0); } catch { return 0; } } };
}
