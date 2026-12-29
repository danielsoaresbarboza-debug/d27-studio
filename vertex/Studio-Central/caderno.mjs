// Lia passiva: acompanha as conversas e registra sozinha ideia, pendência, decisão e compromisso. Usa só o Ollama deste PC; nada vai para a internet.
import { randomUUID } from 'node:crypto'; import { achaJSON } from './pontes.mjs'; import { BARRADO } from './nuvem.mjs';
export const TIPOS = { ideia: 'Ideias', pendencia: 'Pendências', decisao: 'Decisões', compromisso: 'Compromissos' };
const um = (t, n) => String(t ?? '').replace(/\s+/g, ' ').trim().slice(0, n), raso = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim(), pal = (t) => new Set(raso(t).split(' ').filter((w) => w.length > 3)), agora = () => new Date().toISOString();
export const parecido = (a, b) => { const x = pal(a), y = pal(b); if (!x.size || !y.size) return raso(a) === raso(b); let n = 0; for (const w of x) if (y.has(w)) n++; return n / Math.min(x.size, y.size) >= 0.7; };
const SIS = 'Você é a Lia, secretária de Daniel. Você só observa a conversa e anota. Responda só com JSON.';
export const pede = (nome, l, hoje) => `Hoje é ${hoje}. Leia o trecho da conversa de Daniel com ${nome} e anote o que ele precisa lembrar depois.

O QUE ANOTAR
- ideia: algo novo que Daniel pensou em criar ou mudar.
- pendencia: algo que ficou para fazer, esperando alguém ou alguma resposta.
- decisao: algo que Daniel decidiu ou aprovou de forma clara.
- compromisso: algo com dia ou hora marcada.

REGRAS
- Só vale o que Daniel disse, ou o que ele confirmou. Sugestão que ele não aceitou não entra.
- Pedido que já foi feito na própria conversa não é pendência.
- Escreva curto, em uma frase que se entende sozinha daqui a um mês, até 25 palavras.
- "trecho" é cópia exata de 5 a 15 palavras de uma fala de Daniel.
- Na dúvida, não anote. Lista vazia é uma boa resposta. No máximo 5.

CONVERSA
${l.map((m) => `${m.de === 'daniel' ? 'DANIEL' : nome.toUpperCase()}: ${um(m.texto, m.de === 'daniel' ? 1600 : 500)}`).join('\n')}

{"notas":[{"tipo":"ideia|pendencia|decisao|compromisso","texto":"...","trecho":"...","quando":"AAAA-MM-DDTHH:MM, só para compromisso, ou vazio"}]}`;
/** Só fica o que tem prova na fala dele e ainda não estava anotado. */
export function filtra(j, l, ja) { const dele = l.filter((m) => m.de === 'daniel').map((m) => ({ m, r: raso(m.texto) })), o = []; for (const x of Array.isArray(j?.notas) ? j.notas.slice(0, 6) : []) { const tipo = raso(x?.tipo).replace(/ /g, ''), texto = um(x?.texto, 240), tr = raso(x?.trecho); if (!TIPOS[tipo] || texto.length < 8 || tr.length < 10 || BARRADO.test(texto)) continue; const f = dele.find((y) => y.r.includes(tr)); if (!f || [...ja, ...o].some((y) => parecido(y.texto, texto))) continue; const q = /^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(x.quando || '') ? x.quando : ''; o.push({ tipo: tipo === 'compromisso' && !q ? 'pendencia' : tipo, texto, trecho: um(x.trecho, 200), ...(q ? { hora: q } : {}), quando: f.m.quando }); } return o; }
export function criarCaderno({ ler, gravar, fontes, local, mudou = () => {}, relogio = Date.now }) {
  const E = () => { const x = ler(); x.notas ||= []; x.ate ||= {}; return x; }, muda = (f) => { const x = E(), r = f(x); if (x.notas.length > 800) x.notas = x.notas.slice(-800); gravar(x); mudou(); return r; }; let lendo = '', erros = 0, folga = 0;
  /** Uma conversa por vez, depois de um minuto de silêncio nela. */
  async function passo() { if (lendo || relogio() < folga) return false; const x = E(); if (x.parada) return false; const lim = new Date(relogio() - 3 * 864e5).toISOString();
    for (const c of await fontes()) { const ate = x.ate[c.k] || lim, l = c.msgs.filter((m) => m.texto && m.de !== 'aviso' && m.quando && !BARRADO.test(m.texto)), n = l.findIndex((m) => m.quando > ate); if (n < 0) continue; const novas = l.slice(n); if (relogio() - new Date(novas.at(-1).quando) < 60000) continue;
      const lote = novas.slice(0, 24), fim = lote.at(-1).quando; if (!lote.some((m) => m.de === 'daniel' && m.texto.length > 14)) { muda((y) => { y.ate[c.k] = fim; }); continue; }
      lendo = c.nome; mudou(); try { const t = await local(pede(c.nome, lote, new Date(relogio()).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })), SIS), novo = filtra(achaJSON(t), lote, E().notas); muda((y) => { for (const a of novo) y.notas.push({ id: 'n' + randomUUID().slice(0, 8), ...a, onde: c.nome, k: c.k, sit: 'aberta', anotado: agora() }); y.ate[c.k] = fim; y.leu = agora(); y.erro = ''; }); erros = 0; } catch (e) { erros++; folga = relogio() + Math.min(30, 2 ** erros) * 60000; muda((y) => { y.erro = um(e.message, 160); if (erros >= 3) y.ate[c.k] = fim; }); } finally { lendo = ''; mudou(); } return true; } return false; }
  const uma = (id) => { const n = E().notas.find((y) => y.id === id); if (!n) throw Error('Essa anotação não existe mais.'); return n; };
  return { passo, uma, poe: (id, sit) => muda((x) => { const n = x.notas.find((y) => y.id === id); if (n) { n.sit = sit; n.mudou = agora(); } }), para: (v) => muda((x) => { x.parada = !!v; }), anota: (tipo, texto, onde) => { if (!TIPOS[tipo]) throw Error('Use ideia, pendencia, decisao ou compromisso.'); texto = um(texto, 240); if (texto.length < 4) throw Error('Escreva a anotação.'); if (BARRADO.test(texto)) throw Error('Assunto do quartel não entra no caderno.'); return muda((x) => { x.notas.push({ id: 'n' + randomUUID().slice(0, 8), tipo, texto, trecho: '', onde: um(onde, 60) || 'Você', k: '', quando: agora(), anotado: agora(), sit: 'aberta' }); }); },
    estado: () => { const x = E(); return { notas: x.notas.filter((n) => n.sit !== 'fora').slice(-250).reverse(), lendo, parada: !!x.parada, leu: x.leu || '', erro: x.erro || '' }; } };
}
