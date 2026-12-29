import { TODOS, ANTIGO } from './nomes.mjs';
// Conversa com cada pessoa da equipe: o que Daniel escreve pode aprovar, pedir mudança ou começar um trabalho. Funções puras.
/** Só vale como aprovação a frase curta e sem ressalva. "Aprovado, mas troque o final" é ajuste. */
const NOMES = [...TODOS, ...Object.values(ANTIGO), 'isso'].join('|'), APROVOU = new RegExp(String.raw`^(?:ok[,.! ]*)?(?:(?:est[áa]|t[áa]|ficou)\s+)?(?:aprovad[oa]|aprovo|aprovei|pode (?:aprovar|seguir)|[óo]timo,? aprovad[oa]|perfeito,? aprovad[oa]|gostei,? aprovad[oa])(?:,?\s+(?:${NOMES}))?[.! ]*$`, 'iu');
export const aprovou = (t) => APROVOU.test(String(t).trim());
export const MARCAS = /\[\[\s*(PEDIDO|AJUSTE|INTERNET)\s*(?::\s*([\s\S]*?))?\]\]/gi;
/** Separa a fala do que ela mandou fazer. */
export function lePessoa(t) { let pedido = '', ajuste = false, internet = ''; const fala = String(t || '').replace(MARCAS, (_, k, x) => { if (k.toUpperCase() === 'PEDIDO') pedido ||= String(x || '').replace(/\s+/g, ' ').trim().slice(0, 1200); else if (k.toUpperCase() === 'INTERNET') internet ||= String(x || '').replace(/\s+/g, ' ').trim().slice(0, 300); else ajuste = true; return ''; }).replace(/\[\[[\s\S]*$/, '').replace(/\n{3,}/g, '\n\n').trim(); return { fala, pedido: pedido.length > 7 ? pedido : '', ajuste, internet: internet.length > 5 ? internet : '' }; }
/** O que aparece ao vivo não mostra a marca. */
export const semMarca = (t) => String(t || '').replace(/\[\[[\s\S]*$/, '');
export function protocolo({ nome, antigo, papel, pend, produz }) {
  return `Você é ${nome}, ${papel}, na D27 Agência. Está em um chat com Daniel, o dono, igual a uma conversa de trabalho por mensagem. ${antigo ? `Seu nome agora é ${nome}; antes era ${antigo}, e mensagens antigas ainda usam esse nome. ` : ''}Responda como ${nome}, em português do Brasil, em tom de conversa: direto, natural, sem títulos nem listas longas. Se ele só cumprimentar, cumprimente e ofereça uma ajuda concreta da sua função. Não invente números, fatos nem trabalhos feitos.
${pend ? `VOCÊ ENTREGOU "${pend.titulo}" E ESTÁ ESPERANDO A RESPOSTA DELE. Se ele pedir qualquer mudança nessa entrega, responda em uma frase o que vai mudar e termine com uma linha só com [[AJUSTE]]. Se ele só perguntar ou comentar, converse e não use a marca. Você não aprova nada: quem aprova é ele.` : 'Nenhuma entrega sua espera resposta agora. Não use [[AJUSTE]].'}
${produz ? 'Se ele pedir claramente que você PRODUZA algo novo, e der para começar, responda em uma frase que vai fazer e termine com uma linha só com [[PEDIDO: o pedido completo, em uma ou duas frases, com tudo o que ele combinou nesta conversa]]. Se faltar algo essencial, pergunte uma coisa só e não use a marca. Ideia, dúvida ou opinião não é pedido.' : 'Você não produz peças por aqui. Não use [[PEDIDO]].'}
Se a resposta depender do que está acontecendo fora daqui (notícia, tendência, novidade de aplicativo, dado público) e você ainda não recebeu pesquisa sobre isso, não chute: responda só com [[INTERNET: a pergunta completa, com o período, sem nada pessoal de Daniel]]. O programa pesquisa e devolve o resultado para você responder.
As marcas são lidas pelo programa e não aparecem para ele.`;
}
/** Como cada mensagem entra no histórico que a IA lê. */
export const paraIA = (m) => (m.entrega ? `[entregou "${m.titulo}", versão ${m.versao}]${m.corpo ? '\n' + m.corpo.slice(0, 3000) : ''}` : m.texto + (m.anexos?.length ? `\n[enviou: ${m.anexos.map((a) => a.nome).join(', ')}]` : ''));
/** Entregas que esperam Daniel e ainda não foram mostradas na conversa de quem fez. */
/** O que só ele sabe e o que a conferência não resolveu vão junto da entrega, para ele decidir sabendo. */
const recados = (x) => (x?.falta?.length ? `\n\nSó você sabe isto:\n${x.falta.slice(0, 6).map((f) => '- ' + f).join('\n')}\nMe responde aqui que eu completo.` : '') + (x?.ressalvas?.length ? `\n\nA conferência deixou para você decidir:\n${x.ressalvas.slice(0, 4).map((f) => '- ' + f).join('\n')}` : '');
export function novasEntregas(missoes, ler) { return missoes.filter((m) => m.origem === 'expediente' && m.estado === 'awaiting_approval' && m.texto && Number.isInteger(m.dono) && !(ler(m.dono) || []).some((x) => x.entrega === m.id && x.versao === m.versao)).map((m) => ({ id: m.dono, m: { de: 'pessoa', entrega: m.id, versao: m.versao, titulo: m.titulo, tipo: m.tipo, corpo: m.texto.slice(0, 12000), texto: (m.versao > 1 ? 'Mudei o que você pediu. Vê se agora está bom.' : 'Terminei. Lê e me diz se aprova ou o que mudar.') + recados(m.producao) } })); }
/** Só as últimas entregas guardam o texto inteiro, para o arquivo não crescer. */
/** Só os últimos trabalhos guardam o detalhe de cada passo. */
export function enxugaPassos(l, inteiros = 5) { let n = 0; return l.slice().reverse().map((m) => (m.passos && ++n > inteiros && m.passos.some((p) => p.d || p.novo) ? { ...m, passos: m.passos.slice(-30).map(({ k, t, sit }) => ({ k, t: String(t).slice(0, 160), sit })) } : m)).reverse(); }
export function enxuga(l, max = 200, inteiras = 12) { let n = 0; return enxugaPassos(l).slice(-max).reverse().map((m) => (m.corpo && ++n > inteiras ? { ...m, corpo: '' } : m)).reverse(); }
export const RESPOSTA = { aprovar: 'Fechado! Nada foi publicado ainda.', ajustar: 'Deixa comigo. Refaço com isso e mando a versão nova aqui.', cancelar: 'Certo, parei esse.' };
