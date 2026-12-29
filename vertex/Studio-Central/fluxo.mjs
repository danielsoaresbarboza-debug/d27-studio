// O caminho padrão de todo conteúdo do Instagram: tema, texto, sua aprovação, arte ou gravação, postar.
// O trabalho continua sendo uma missão da equipe; aqui fica só em que passo a peça está e o que o Caio diz em cada virada. Nada é publicado por aqui.
import { randomUUID } from 'node:crypto';
export const FORMATOS = {
  carrossel: { nome: 'Carrossel', dono: 29, inicio: 'Carrossel', kind: 'Carrossel', app: 'motor' },
  'carrossel-x': { nome: 'Carrossel estilo Twitter', dono: 3, inicio: 'Carrossel do X', kind: 'Carrossel X', app: 'motor' },
  pessoa: { nome: 'Carrossel sobre pessoa', dono: 19, inicio: 'Carrossel sobre pessoa', kind: 'Carrossel sobre pessoas', app: 'motor' },
  imagem: { nome: 'Imagem única', dono: 17, inicio: 'Imagem única', kind: 'Imagem única', app: 'motor', pede: 'ENTREGA: em quatro partes com os títulos "## Texto da arte" (até 20 palavras), "## Foto" (descreva a imagem de fundo), "## Busca" (2 a 5 palavras em inglês para achar a foto) e "## Legenda" (pronta para colar no Instagram). Não invente fatos.' },
  stories: { nome: 'Stories', dono: 5, inicio: 'Stories, sequência', kind: 'Stories', app: 'ponto' },
  reels: { nome: 'Reels', dono: 4, inicio: 'Reels', kind: 'Reels', app: 'ponto', legenda: true },
};
export const deKind = (k) => Object.keys(FORMATOS).find((f) => FORMATOS[f].kind === k) || '';
export const LEGENDA = 6;
const curto = (t, n) => { t = String(t || '').replace(/\s+/g, ' ').trim(); return t.length > n ? t.slice(0, n - 1).trimEnd() + '…' : t; };
const plano = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
export const pedidoDe = (formato, tema, gancho = '', obs = '') => { const f = FORMATOS[formato]; return [`${f.inicio}: ${tema}`, gancho && `Gancho sugerido: ${gancho}`, obs, f.pede].filter(Boolean).join('\n').slice(0, 1800); };
const VAZIAS = new Set('jarvis caio cora bia faca fazer faz crie criar cria gere gerar gera monte montar monta quero queria preciso precisava pode poderia vamos bora me mim um uma uns umas o a os as para pra pro por favor de do da dos das no na nos nas em com e que eu voce hoje amanha agora ja logo novo nova outro outra mais algum alguma conteudo conteudos post posts postar postagem publicar publicacao instagram insta feed rede redes carrossel carrosseis story stories reel reels video imagem unica twitter x ai isso esse essa bom boa legal bacana dia semana pessoa sobre tema roteiro sequencia'.split(' '));
/** "Faça um carrossel para postar" não diz sobre o quê. Sem assunto, o Jarvis oferece temas em vez de tratar o pedido como tema. */
export const semTema = (t) => { t = plano(String(t || '').split(/\nENTREGA:/)[0].replace(/^\s*\p{L}+\s*,\s*/u, '')); return !!formatoNo(t) && !(t.match(/[a-z0-9]+/g) || []).some((w) => w.length > 1 && !VAZIAS.has(w)); };
/** Daniel está perguntando o que postar? Então o Caio precisa chegar com temas, não com conversa. */
export const pedeTema = (t) => { t = plano(t); return semTema(t) || /\b(carross\w*|stor(?:y|ies)|reels?|imagem unica|conteudo|post(?:ar|agem|s|o)?|publicar)\b/.test(t) && /\b(o que|qual|quais|ideias?|sugest\w*|sugere|suger\w*|tema|vamos|bora|quero (?:postar|fazer|gerar|criar)|preciso|hoje|amanha|me da)\b/.test(t) && !/\b(postei|publiquei|ja post)/.test(t); };
export const formatoNo = (t) => { t = plano(t); return /twitter|carross\w* (?:do |estilo )?x\b/.test(t) ? 'carrossel-x' : /carross\w* sobre (?:uma )?pessoa/.test(t) ? 'pessoa' : /carross/.test(t) ? 'carrossel' : /imagem unica|post estatico/.test(t) ? 'imagem' : /stor(y|ies)/.test(t) ? 'stories' : /reels?|video/.test(t) ? 'reels' : ''; };
export const REGRA_CAIO = `CONTEÚDO PARA O INSTAGRAM
Quando Daniel perguntar o que postar, ou pedir ideia de carrossel, imagem única, Stories ou Reels, responda em uma ou duas frases e proponha três temas diferentes, um por ação: {"tipo":"conteudo","formato":"carrossel","tema":"o tema em uma frase completa","gancho":"primeira frase da peça","porque":"motivo em até 14 palavras"}. Formatos: carrossel, carrossel-x (estilo Twitter), pessoa (carrossel sobre uma pessoa), imagem, stories, reels. Se ele já deu o tema, mande uma ação só. Prefira as ideias da análise e o que costuma ir bem. Não repita o que já foi feito. Não escreva a peça na conversa: ele escolhe o tema e a equipe produz.`;

export function criarFluxo({ ler, gravar }) {
  const muda = (id, f) => { const l = ler(), x = l.find((y) => y.id === id); if (!x) return null; f(x); gravar(l); return x; }, agora = () => new Date().toISOString();
  const cria = ({ formato, tema, gancho = '', missao, origem = 'caio', teste = false }) => { const f = { id: 'F' + randomUUID().slice(0, 7), formato, tema: curto(tema, 220), gancho: curto(gancho, 220), missao, origem, ...(teste ? { teste: true } : {}), criado: agora(), feitos: {}, ditos: [] }; gravar([...ler(), f].slice(-120)); return f; };
  /** Onde a peça está, a partir da missão de verdade. Sem missão na lista, a peça foi cancelada ou excluída. */
  function trilha(f, p) {
    const F = FORMATOS[f.formato], todas = [...p.missoes, ...p.concluidas], m = todas.find((x) => x.id === f.missao); if (!m) return null;
    const nome = (id) => p.equipe.find((x) => x.id === id)?.nome || '', D = f.feitos, erro = m.producao?.erro && m.semResultado && m.estado !== 'running' ? m.producao.erro : '', pronto = !m.semResultado, ok = m.estado === 'completed', ps = m.producao?.passos || [], ult = ps.at(-1)?.quando, dado = { quando: '' };
    const l = [{ k: 'tema', nome: 'Tema', quem: 0, diz: f.gancho || f.tema, estado: 'feito', quando: f.criado },
      { k: 'texto', nome: f.app === 'ponto' ? 'Roteiro' : 'Texto', quem: m.dono, area: '', diz: erro || (pronto ? '' : m.etapa), estado: pronto ? 'feito' : erro ? 'erro' : 'agora', quando: pronto ? ult : '', passos: ps.slice(-6) },
      { k: 'aprova', nome: 'Sua aprovação', quem: -1, diz: pronto && !ok ? 'Leia e aprove, ou peça um ajuste.' : '', estado: ok ? 'feito' : pronto ? 'voce' : 'depois', quando: D.aprova, versao: m.versao }];
    if (F.app === 'ponto') l.push({ k: 'arte', nome: 'Gravar', quem: 4, area: 'audiovisual', diz: D.levou ? 'O roteiro está no Promptex. Grave e avise.' : 'O roteiro vai para o Promptex, para você ler enquanto grava.' });
    else l.push({ k: 'arte', nome: 'Arte', quem: 7, area: 'arte', diz: F.app === 'motor' ? (D.levou ? 'Está no Editorex. Exporte as imagens e avise.' : 'O texto vai pronto para o Editorex montar os slides.') : (D.levou ? 'O texto está copiado. Monte no Canva e avise.' : 'O texto vai copiado e o Canva abre.') });
    const a = l.at(-1); a.app = F.app; a.levou = D.levou; a.estado = D.arte ? 'feito' : ok ? 'voce' : 'depois'; a.quando = D.arte; dado.quando = '';
    if (F.legenda) { const q = todas.find((x) => x.id === f.legenda), ql = q && !q.semResultado; l.push({ k: 'legenda', nome: 'Legenda', quem: LEGENDA, area: 'social', m: f.legenda || '', diz: !ok ? '' : ql ? (q.estado === 'completed' ? '' : 'Pronta. Leia e aprove.') : q?.producao?.erro && q.estado !== 'running' ? q.producao.erro : q ? q.etapa : f.semLegenda || 'Começa junto com a gravação.', estado: !ok ? 'depois' : ql ? (q.estado === 'completed' ? 'feito' : 'voce') : q?.producao?.erro && q.estado !== 'running' ? 'erro' : q ? 'agora' : 'depois' }); }
    l.push({ k: 'posta', nome: 'Postar', quem: 5, area: 'social', diz: D.posta ? (f.link || '') : D.arte ? 'Poste no Instagram e me diga: postei.' : '', estado: D.posta ? 'feito' : D.arte ? 'voce' : 'depois', quando: D.posta });
    const at = l.find((x) => x.estado !== 'feito' && x.k !== 'legenda') || l.at(-1);
    return { ...f, ditos: undefined, quandos: { ...D, aprova: ok ? D.aprova || (m.ultimo ? new Date(m.ultimo).toISOString() : f.criado) : '' }, formatoNome: (f.teste ? 'Teste de ' : '') + F.nome, app: F.app, titulo: m.titulo, m: m.id, legendaM: f.legenda || '', versao: m.versao, etapa: m.etapa, passos: l, passo: at.k, vez: at.estado, area: ['arte', 'posta'].includes(at.k) && at.estado === 'voce' ? at.area : '', fim: !!D.posta, feitos: l.filter((x) => x.estado === 'feito').length, nomeDono: nome(m.dono) };
  }
  const lista = (p) => ler().slice(-40).reverse().map((f) => trilha(f, p)).filter(Boolean);
  /** O que o Caio diz quando a peça muda de passo. Uma vez por virada, sem gastar IA. */
  function falas(p) {
    const o = []; for (const f of ler().slice(-40)) { if (f.feitos.posta && f.ditos.includes('fim')) continue; const t = trilha(f, p); if (!t) continue; const at = t.passos.find((x) => x.k === t.passo), k = t.fim ? 'fim' : `${t.passo}:${at.estado}${t.passo === 'aprova' ? ':' + t.versao : ''}`; if (f.ditos.includes(k) || at.estado === 'depois') continue; if (f.origem === 'pacote' && /^(?:texto:agora|aprova)/.test(k)) { muda(f.id, (z) => { z.ditos = [...z.ditos, k].slice(-30); }); continue; } /* no pacote, quem escreveu já avisa */
      const alvo = `${t.formatoNome} "${curto(f.tema, 90)}"`, texto = k === 'fim' && f.teste ? `Teste encerrado: ${alvo}. Ele não conta nas metas nem na revisão da semana.` : k === 'fim' ? `Anotado: ${alvo} está no ar. Os números entram aqui na próxima coleta.` : at.estado === 'erro' ? `Travou no texto: ${at.diz} O pedido está guardado, é só tentar de novo.` : { texto: `Fechado: ${alvo}. Passei para ${t.nomeDono}. Acompanhe na linha ao lado que eu aviso quando chegar a sua vez.`, aprova: `${t.nomeDono} terminou o ${t.app === 'ponto' ? 'roteiro' : 'texto'}. Leia e me diga se aprova ou o que mudar.`, arte: t.app === 'ponto' ? 'Aprovado. Agora é gravar: eu mando o roteiro para o Promptex.' : t.app === 'motor' ? 'Aprovado. Agora é a arte: eu levo o texto para o Editorex.' : 'Aprovado. Agora é a arte: eu copio o texto e abro o Canva.', posta: `${t.app === 'ponto' ? 'Gravado' : 'Arte pronta'}. Falta postar. Quando estiver no ar, me diga "postei".` }[t.passo]; o.push({ id: f.id, k, texto }); }
    for (const x of o) muda(x.id, (f) => { f.ditos = [...f.ditos, x.k].slice(-30); }); return o; }
  /** "Postei", "a arte está pronta" e "aprovado" ditos na conversa valem como o clique. Só quando é a vez daquele passo. */
  function comando(t, p) {
    t = plano(t).replace(/^(?:jarvis|caio)[,\s]*/, ''); if (t.length > 90 || /\bnao\b|\?/.test(t)) return null; const l = lista(p).filter((f) => !f.fim && f.vez === 'voce'), acha = (...k) => l.find((f) => k.includes(f.passo));
    if (/\b(postei|publiquei|postado|publicado|esta no ar|ja foi pro ar)\b/.test(t)) { const f = acha('posta') || acha('arte'); return f ? { tipo: 'fluxo-passo', id: f.id, passo: 'posta' } : null; }
    if (/\b(arte|slides?|imagens?)\b.*\b(pront[ao]s?|feit[ao]s?|exportei|terminei)\b|\b(terminei|exportei|fiz)\b.*\b(arte|slides?|imagens?)\b|^(ja )?(gravei|gravado)\b/.test(t)) { const f = acha('arte'); return f ? { tipo: 'fluxo-passo', id: f.id, passo: 'arte' } : null; }
    if (/^(aprovad[oa]|aprovo|aprova|pode aprovar|ta aprovado|esta aprovado)\b/.test(t)) { const f = acha('aprova'); return f ? { tipo: 'decidir', id: f.m, versao: f.versao, etapa: f.etapa, oque: 'aprovar' } : null; }
    return null; }
  /** Aprovou o roteiro do Reels: a legenda começa sozinha. */
  const faltaLegenda = (p) => ler().filter((f) => FORMATOS[f.formato].legenda && !f.legenda && !f.semLegenda && !f.feitos.posta).map((f) => ({ f, m: p.concluidas.find((x) => x.id === f.missao) })).filter((x) => x.m);
  return { cria, muda, lista, trilha, falas, comando, faltaLegenda, tem: (missao) => ler().some((f) => f.missao === missao || f.legenda === missao), marca: (id, passo, link = '') => muda(id, (f) => { if (passo === 'dia2') { f.feitos.dia2 = agora(); return; } if (passo === 'levou') { f.feitos.levou = agora(); return; } if (passo === 'posta') f.feitos.arte ||= agora(); f.feitos[passo] = agora(); if (link) f.link = link; }), desfaz: (id) => muda(id, (f) => { const k = f.feitos.posta ? 'posta' : 'arte'; delete f.feitos[k]; f.ditos = f.ditos.filter((d) => d !== 'fim' && !d.startsWith('posta') && (k === 'posta' || !d.startsWith('arte'))); }) };
}
/** Só o texto que o leitor vai ver, tirado do JSON que ainda está sendo escrito. */
export function prosa(t) { t = String(t || ''); if (!/^\s*(?:```(?:json)?\s*)?[{[]/.test(t)) return t; const l = [...t.matchAll(/"(?:titulo|subtitulo|corpo|texto|citacao|legenda)"\s*:\s*"((?:[^"\\]|\\.)*)/g)].map((m) => m[1].replace(/\\n/g, '\n').replace(/\\(.)/g, '$1').replace(/==|\*\*/g, '')).filter(Boolean); return l.join('\n'); }
