// Conversa falada do Jarvis, com a IA deste PC. Decide o que fica aqui e o que precisa do Claude ou do GPT; quem usa avisa antes.
import { execFile } from 'node:child_process';
import { BARRADO } from './nuvem.mjs';
import { pedeTema } from './fluxo.mjs';
import { pedeInternet } from './producao.mjs';
const plano = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
/** Modelo pequeno, que cabe inteiro na placa de vídeo. O maior fica para o trabalho de fundo. */
export const PEQUENO = 'qwen3.5:4b', CONTEXTO = 4096, FICA = '60m';
export const SISTEMA = `Você é o Jarvis, braço direito de Daniel. Vocês estão conversando em voz alta, em português do Brasil.
Responda só ao que ele disse, em uma ou duas frases curtas, como um colega calmo e direto. Sem lista, sem símbolo e sem inventar assunto.
O texto dele vem de um transcritor e pode trazer palavra trocada: entenda pelo sentido e não comente o erro.
Se for um fato que você não conhece ou que pode ter mudado, diga: "Isso eu não sei. Quer que eu pergunte ao Claude?"
Você só conversa: nunca diga que fez, marcou, ligou, publicou ou enviou algo, nem ofereça fazer.`;
/** Cada pessoa da equipe usa o mesmo modelo, com a função dela. O começo é igual para todas as falas: a memória do modelo aproveita. */
export const sistemaDe = (q, ficha = '') => (q ? SISTEMA.replace('Você é o Jarvis, braço direito de Daniel.', `Você é ${q.nome}, da equipe de Daniel. Sua função: ${q.papel}${q.areaNome ? `, em ${q.areaNome}` : ''}. Fale do ponto de vista da sua função.`) + (ficha ? `\n\nSUA FICHA (referência)\n${ficha}` : '') : SISTEMA);
/** Exemplos do jeito de falar. Com eles o modelo pequeno para de puxar trabalho em conversa solta. */
export const JEITO = [['Oi', 'Oi, Daniel. Pode falar.'], ['Tudo bem por aí?', 'Tudo certo por aqui. E você, como está?'], ['Hoje foi puxado', 'Imagino. Descansa um pouco, o resto pode esperar.'], ['Quanto está o dólar agora?', 'Isso eu não sei. Quer que eu pergunte ao Claude?'], ['O que é um reels?', 'É um vídeo curto e vertical do Instagram, feito para alcançar gente nova.']].flatMap(([a, b]) => [{ role: 'user', content: a }, { role: 'assistant', content: b }]);
/** Só pergunta sobre o trabalho dele recebe os dados. */
export const trabalho = (t) => /\b(?:agenda|compromiss\w*|reuni\w*|lembrete\w*|aprov\w*|pendent\w*|pendencia\w*|trabalhos?|andamento|equipe|prazos?|atrasad\w*|tarefas?|falta\w*|como (?:esta|foi|vai) o (?:meu )?dia|(?:tenho|tem|temos) (?:algo |alguma coisa |o que )?(?:para|pra|hoje|amanha|de)|o que (?:eu )?(?:tenho|faco))\b/.test(plano(t));
// ---------- números falados ----------
const N = { zero: 0, um: 1, uma: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5, seis: 6, meia: 6, sete: 7, oito: 8, nove: 9, dez: 10, onze: 11, doze: 12, treze: 13, quatorze: 14, catorze: 14, quinze: 15, dezesseis: 16, dezessete: 17, dezoito: 18, dezenove: 19, vinte: 20, trinta: 30, quarenta: 40, cinquenta: 50, sessenta: 60, setenta: 70, oitenta: 80, noventa: 90, cem: 100, cento: 100, duzentos: 200, duzentas: 200, trezentos: 300, trezentas: 300, quatrocentos: 400, quatrocentas: 400, quinhentos: 500, quinhentas: 500, seiscentos: 600, seiscentas: 600, setecentos: 700, setecentas: 700, oitocentos: 800, oitocentas: 800, novecentos: 900, novecentas: 900 };
/** Lê "1.250,50", "15" ou "duzentos e quarenta". Devolve null se sobrar palavra que não é número. */
export function numero(t) {
  t = plano(t).replace(/^r\$\s*/, '').replace(/\s*(?:reais|real)$/, '').trim(); if (/^-?\d{1,3}(?:\.\d{3})+(?:,\d+)?$|^-?\d+(?:,\d+)?$/.test(t)) return +t.replace(/\./g, '').replace(',', '.'); if (/^-?\d+\.\d{1,2}$/.test(t)) return +t;
  let total = 0, parte = 0, viu = false; for (const p of t.split(/[\s-]+/)) { if (p === 'e') continue; if (p === 'mil') { total += (parte || 1) * 1000; parte = 0; viu = true; } else if (/^milh(?:ao|oes)$/.test(p)) { total += (parte || 1) * 1e6; parte = 0; viu = true; } else if (p in N) { parte += N[p]; viu = true; } else if (/^\d+$/.test(p)) { parte += +p; viu = true; } else return null; } return viu ? total + parte : null;
}
const mostra = (n) => (Math.round(n * 100) / 100).toLocaleString('pt-BR', { maximumFractionDigits: 2 });
/** Conta simples é feita aqui: o modelo pequeno erra conta. */
export function conta(t) {
  const q = plano(t).replace(/[?!]+|\.$/g, '').replace(/^(?:jarvis[, ]+)?(?:me (?:diz|fala)\s+)?(?:quanto (?:e|da|sao|fica|seria)|calcula|qual (?:e )?o resultado de)\s+/, '').replace(/^(?:a |o )/, '').trim(); if (q.length > 90) return null; let m;
  // o transcritor às vezes troca o começo: com os dois números e o sinal de porcento, a conta é clara
  if ((m = /(?:^|\s)(\d[\d.,]*)\s*%\s+d[eo]s?\s+(?:r\$\s*)?(\d[\d.,]*)$/.exec(q)) && q.split(/\s+/).length < 9) { const a = numero(m[1]), b = numero(m[2]); if (a != null && b != null) return `Dá ${mostra(a * b / 100)}.`; }
  if ((m = /^(.+?)\s*(?:%|por cento)\s+d[eo]s?\s+(.+)$/.exec(q))) { const a = numero(m[1]), b = numero(m[2]); return a == null || b == null ? null : `Dá ${mostra(a * b / 100)}.`; }
  if ((m = /^(.+?)\s*(\bdivididos? por\b|\bvezes\b|\bmultiplicado por\b|\bmais\b|\bmenos\b|[x×*/÷+]|(?<=\s)-(?=\s))\s*(.+)$/.exec(q))) { const a = numero(m[1]), b = numero(m[3]), o = m[2]; if (a == null || b == null) return null; if (/divid|[/÷]/.test(o)) return b ? `Dá ${mostra(a / b)}.` : 'Não dá para dividir por zero.'; return `Dá ${mostra(/vezes|multip|[x×*]/.test(o) ? a * b : /mais|\+/.test(o) ? a + b : a - b)}.`; }
  return null;
}
export function relogio(t, d = new Date()) {
  const q = plano(t).replace(/^jarvis[, ]+|[?.!]+$/g, '').trim();
  if (/^(?:me (?:diz|fala)\s+)?(?:que horas? (?:e|sao)|qual (?:e )?a hora)(?: agora)?(?:[, ]+jarvis)?$/.test(q)) { const h = d.getHours(), m = d.getMinutes(); return `${h === 1 || h === 0 || h === 12 ? 'É' : 'São'} ${h === 0 ? 'meia-noite' : h === 12 ? 'meio-dia' : h === 1 ? 'uma hora' : `${h} horas`}${m ? ` e ${m}${h === 0 || h === 12 ? (m === 1 ? ' minuto' : ' minutos') : ''}` : ''}.`; }
  if (/^(?:me (?:diz|fala)\s+)?(?:que dia (?:e|estamos)|qual (?:e )?a data(?: de)?)(?: hoje)?(?:[, ]+jarvis)?$/.test(q)) return `Hoje é ${d.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}.`;
  return null;
}
const OFERTA = /pergunt\p{L}*[^.?!]{0,20} ao (?:claude|gpt)|(?:peço|pedir|consult\p{L}*)[^.?!]{0,20} (?:ao|o) (?:claude|gpt)/iu, SIM = /^(?:(?:sim|quero|pode|claro|isso|por favor|manda|ok|beleza|pergunta|vai)(?:[, ]+|$)){1,4}(?:perguntar|pergunta|ser|sim|la|ver|ao claude|jarvis)?$/;
/** Pedido que cria texto, pesquisa ou mexe em agenda precisa de uma IA maior. */
const CRIA = /\b(?:escrev|reescrev|cri[ae]|mont|faz|faca|fazer|produz|ger[ae]|prepar|revis|melhor)\w*\b.{0,50}\b(?:roteiros?|legendas?|carross\w+|reels?|posts?|stor(?:y|ies)|textos?|ganchos?|headlines?|titulos?|anuncios?|e-?mails?|planos?|planejamento|calendario|propostas?|artigos?)\b/, BUSCA = /\b(?:pesquis|procur|busc|consult)\w*\b/, AGENDA = /\b(?:me lembr[ae]|lembrete|(?:marca|marque|agenda|agende|coloca|poe)\b.{0,60}\b(?:reuniao|agenda|compromisso|horario|dia|amanha|as \d))/, PEDEIA = /^(?:jarvis[, ]+)?(?:claude|gpt|chat ?gpt)\s*[,:]|\b(?:us[ae]|pergunt[ae]|ped[ei]|peca|cham[ae]|consult[ae]|manda|passa)\b.{0,25}\b(?:claude|gpt|chat ?gpt)\b/;
/** 'quartel', 'forte' (Claude ou GPT) ou 'local'. */
export function destino(t) { const q = plano(t); if (BARRADO.test(t)) return { para: 'quartel' }; if (PEDEIA.test(q)) return { para: 'forte', ia: /\bgpt|chat ?gpt/.test(q) && !/claude/.test(q) ? 'codex' : 'claude' }; if (/^(?:jarvis[, ]+)?(?:o que (?:e|sao|significa)|como funciona|me explica|explica|qual a diferenca)\b/.test(q) && !CRIA.test(q) || /^(?:e |mas |entao |jarvis[, ]+)?como (?:eu |a gente |que |se |posso |devo |faco |fazer )/.test(q) && !BUSCA.test(q) && !AGENDA.test(q)) return { para: 'local' }; if (pedeTema(t) || CRIA.test(q) || BUSCA.test(q) || AGENDA.test(q) || pedeInternet('', t)) return { para: 'forte' }; return { para: 'local' }; }
/** O que ele sabe, em poucas linhas: pedido curto responde mais rápido. */
export function dados(p, agora = Date.now()) {
  const limpo = (l) => l.filter((x) => x && !BARRADO.test(x)), fim = new Date(agora); fim.setHours(23, 59, 59, 999); const fim2 = +fim + 864e5, hora = (t) => new Date(t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  const ags = (de, ate) => limpo((p.lia?.agenda || []).filter((x) => !x.feito && x.fim >= de && x.ini <= ate && (de === agora || x.ini >= de)).slice(0, 6).map((x) => `${x.dia ? 'o dia todo' : hora(x.ini)}: ${x.titulo}`)), ag = ags(agora, +fim), am = ags(+fim + 1, fim2), dec = limpo((p.missoes || []).filter((m) => m.estado === 'awaiting_approval').slice(0, 5).map((m) => `${m.titulo}, de ${m.donoNome}`)), and = limpo((p.missoes || []).filter((m) => m.estado !== 'awaiting_approval' && m.estado !== 'completed').slice(0, 5).map((m) => `${m.titulo}, com ${m.donoNome}${m.atraso ? `, atrasado ${m.atraso} dias` : ''}`)), lem = limpo((p.lembretes || []).slice(0, 5).map((l) => l.titulo + (l.quando ? `, ${l.quando.replace('T', ' ')}` : '')));
  const um = (n, l) => `${n}: ${l.length ? l.join('; ') : 'nada'}.`; return [um('Agenda de hoje', ag), um('Agenda de amanhã', am), um('Esperando a aprovação de Daniel', dec), um('Trabalhos em andamento', and), um('Lembretes', lem), 'O Vertex é o aplicativo da agência, neste PC. Nada é publicado sem o sim de Daniel.'].join('\n');
}
/** O que a pessoa tem na mão agora. */
export function dadosDe(q, p) { const l = (p.missoes || []).filter((m) => m.dono === q.id && !BARRADO.test(m.titulo)), f = (n, x) => `${n}: ${x.length ? x.slice(0, 5).map((m) => m.titulo).join('; ') : 'nada'}.`; return [f('Seus trabalhos esperando a aprovação de Daniel', l.filter((m) => m.estado === 'awaiting_approval')), f('Seus trabalhos em andamento', l.filter((m) => !['awaiting_approval', 'completed'].includes(m.estado)))].join('\n'); }
export function criarFalada({ base = 'http://127.0.0.1:11434', reserva = () => '', pequeno = process.env.D27_FALA_MODELO || PEQUENO, livreMB } = {}) {
  let tem = null, visto = 0, carregando = null, usado = 0; const ofertas = new Map();
  const pede = (c, o = {}, ms = 2000) => fetch(base + c, { signal: AbortSignal.timeout(ms), ...o });
  async function modelo() { if (tem && Date.now() - visto < 300000) return tem; const l = ((await (await pede('/api/tags')).json()).models || []).map((x) => x.name); tem = l.includes(pequeno) ? pequeno : reserva() || l[0] || ''; visto = Date.now(); if (!tem) throw Error('O Ollama não tem modelo neste PC.'); return tem; }
  const ps = async () => (await (await pede('/api/ps')).json()).models || [], ctx = (m) => (m === pequeno ? CONTEXTO : 16384);
  async function pronto() { try { const m = await modelo(); return (await ps()).some((x) => x.name === m || x.model === m); } catch { return false; } }
  /** Carrega e já lê a instrução, que fica na memória do modelo. */
  function aquece() { return (carregando ||= (async () => { try { const m = await modelo(), r = await pede('/api/chat', { method: 'POST', body: JSON.stringify({ model: m, stream: false, think: false, keep_alive: FICA, options: { num_ctx: ctx(m), num_predict: 1 }, messages: [{ role: 'system', content: SISTEMA }, ...JEITO, { role: 'user', content: 'Oi' }] }) }, 180000); if (!r.ok) throw Error('O Ollama não carregou o modelo.'); return true; } finally { carregando = null; } })()); }
  const livre = livreMB || (() => new Promise((ok) => execFile('nvidia-smi', ['--query-gpu=memory.free', '--format=csv,noheader,nounits'], { windowsHide: true, timeout: 4000 }, (e, t) => ok(e ? null : +t.trim().split('\n')[0]))));
  /** De tempos em tempos: deixa pronto só se a placa tiver espaço, e sai da frente quando outro programa, como um jogo, precisar dela. */
  async function vigia(agora = Date.now()) {
    if (carregando) return 'carregando'; const m = await modelo(), l = await ps(), meu = l.find((x) => x.name === m || x.model === m), mb = await livre();
    if (meu) { if (mb != null && mb < 400 && agora - usado > 600000) { await pede('/api/generate', { method: 'POST', body: JSON.stringify({ model: m, keep_alive: 0 }) }, 15000); return 'saiu'; } if (new Date(meu.expires_at) - agora < 20 * 60000) await aquece(); return 'pronto'; }
    if (l.some((x) => new Date(x.expires_at) - agora > 27 * 60000)) return 'ocupado'; const cabe = (mb ?? 0) + l.reduce((n, x) => n + (x.size_vram || 0) / 1e6, 0); if (cabe < 4300) return 'sem espaço'; await aquece(); return 'pronto';
  }
  /** Responde aos pedaços. Quem chama pode cortar no meio pelo sinal. */
  async function responde({ texto, painel, conversa = [], quem = null, ficha = '', sinal, pedaco = () => {} }) {
    usado = Date.now(); const pronta = relogio(texto) || conta(texto); if (pronta) { pedaco(pronta); return { texto: pronta, conta: true }; }
    // "e amanhã?" logo depois de uma pergunta de trabalho ainda é trabalho
    const ant = conversa.filter((x) => x.de === 'daniel').at(-1), serve = trabalho(texto) || (texto.length < 30 && ant && Date.now() - new Date(ant.quando || 0) < 120000 && trabalho(ant.texto)), m = await modelo(), h = conversa.filter((x) => ['daniel', 'caio'].includes(x.de) && !BARRADO.test(x.texto)).slice(-8).map((x) => ({ role: x.de === 'daniel' ? 'user' : 'assistant', content: x.texto.slice(0, 500) })), agora = new Date().toLocaleString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
    const r = await fetch(base + '/api/chat', { method: 'POST', signal: sinal ? AbortSignal.any([sinal, AbortSignal.timeout(120000)]) : AbortSignal.timeout(120000), body: JSON.stringify({ model: m, stream: true, think: false, keep_alive: FICA, options: { num_ctx: ctx(m), num_predict: 160, temperature: 0.2 }, messages: [{ role: 'system', content: sistemaDe(quem, ficha) }, ...JEITO, ...h, { role: 'user', content: serve ? `DADOS (use só isto, sem acrescentar nada; "nada" quer dizer que não há)\n${quem ? dadosDe(quem, painel) + '\n' : ''}${dados(painel)}\nAgora: ${agora}\n\nPERGUNTA: ${texto}` : texto }] }) }); if (!r.ok) throw Error('A IA deste PC não respondeu.');
    const de = new TextDecoder(); let resto = '', x = '', fim = {}; const linha = (l) => { if (!l.trim()) return; const j = JSON.parse(l); if (j.error) throw Error('A IA deste PC não respondeu.'); if (j.message?.content) { x += j.message.content; pedaco(j.message.content); } if (j.done) fim = j; };
    try { for await (const b of r.body) { const l = (resto + de.decode(b, { stream: true })).split('\n'); resto = l.pop(); l.forEach(linha); } linha(resto); } catch (e) { if (!sinal?.aborted) throw e; return { texto: x.trim(), cortada: true }; }
    x = x.trim(); if (!x) throw Error('A IA deste PC respondeu vazio.'); ofertas.set(quem?.id || 0, OFERTA.test(x) ? { texto, quando: Date.now() } : null); return { texto: x, entra: fim.prompt_eval_count || 0, sai: fim.eval_count || 0 };
  }
  /** "Sim" logo depois de ele oferecer o Claude vale para a pergunta anterior. */
  function aceitou(t, id = 0) { const o = ofertas.get(id); ofertas.delete(id); return o && Date.now() - o.quando < 120000 && SIM.test(plano(t).replace(/[.!?]+$/, '').replace(/[.!?]/g, ',')) ? o.texto : ''; }
  return { responde, aquece, pronto, vigia, aceitou, carregando: () => !!carregando };
}
