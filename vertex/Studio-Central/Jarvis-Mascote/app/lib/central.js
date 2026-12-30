'use strict';
/** Conversa com a Central, que roda neste mesmo PC. Só usa o que a tela dela já usa: /estado, /vivo, /acao e /voz. */
const URL_ = process.env.JARVIS_CENTRAL || 'http://127.0.0.1:42736';
const pede = async (c, o = {}, ms = 8000) => fetch(URL_ + c, { ...o, signal: AbortSignal.timeout(ms), headers: { ...(o.headers || {}), ...(o.method === 'POST' ? { Origin: URL_ } : {}) } });
let v = '', painel = null;
async function estado() { const r = await pede('/estado' + (v ? '?v=' + encodeURIComponent(v) : ''), {}, 12000); if (r.status === 204) return { painel, mudou: false }; if (!r.ok) throw Error('O Vertex não respondeu.'); const j = await r.json(); v = j.v; painel = j.painel; return { painel, mudou: true }; }
const vivo = async () => { const r = await pede('/vivo', {}, 3000); return r.ok ? (await r.json()).caio || null : null; };
async function conversa(texto) { const r = await pede('/acao', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ tipo: 'conversa', texto }) }, 30000), j = await r.json(); if (!j.ok) throw Error(j.texto || 'O Vertex não aceitou a mensagem.'); }
/** Nomes que o transcritor não conhece. Vão como dica, não como fala. */
const NOMES = 'Conversa de Daniel com o Jarvis, no Vertex. Claude, GPT, Hermes, Cora, Lia, reels, stories, carrossel.';
async function ouve(wav) { const r = await pede('/voz', { method: 'POST', headers: { 'Content-Type': 'audio/wav', 'x-antes': encodeURIComponent(NOMES), 'x-quem': 'jarvis' }, body: wav }, 120000), j = await r.json(); if (!j.ok) throw Error(j.texto || 'Não consegui transcrever.'); return j.saiu ? null : j.texto; }
/** Acorda o ouvido e a IA deste PC. "so" acorda só a IA; "leve" é a conferência de fundo. */
const aquece = async (como = 'tudo') => { try { return await (await pede('/voz-aquece?' + (como === 'leve' ? 'leve=1' : 'fala=' + como + (como === 'tudo' ? '&quem=jarvis' : '')), { method: 'POST' }, 200000)).json(); } catch { return {}; } };
/** Uma fala dele. Devolve null se este Vertex ainda não tem a conversa falada. */
async function fala(texto, recebe, sinal) {
  const r = await fetch(URL_ + '/fala', { method: 'POST', signal: AbortSignal.any([sinal, AbortSignal.timeout(300000)]), headers: { 'Content-Type': 'application/json', Origin: URL_ }, body: JSON.stringify({ texto }) }); if (r.status === 404 || r.status === 405) return null; if (!r.ok || !r.body) throw Error('O Vertex não aceitou a mensagem.');
  const de = new TextDecoder(); let resto = '', ult = null; const linha = (l) => { if (!l.trim()) return; const x = JSON.parse(l); if (x.tipo === 'erro') throw Error(x.texto); ult = x; recebe(x); };
  for await (const b of r.body) { const l = (resto + de.decode(b, { stream: true })).split('\n'); resto = l.pop(); l.forEach(linha); } linha(resto); if (!['fim', 'siga'].includes(ult?.tipo)) throw Error('A resposta parou no meio.'); return ult;
}
async function cor(x) { const j = await (await pede('/acao', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ tipo: 'jarvis-cor', ...x }) })).json(); if (!j.ok) throw Error(j.texto); }
module.exports = { cor, estado, vivo, conversa, ouve, fala, aquece, NOMES, esquece: () => { v = ''; } };
