'use strict';
/** Conversa com a Central, que roda neste mesmo PC. Só usa o que a tela dela já usa: /estado, /vivo, /acao e /voz. */
const URL_ = process.env.JARVIS_CENTRAL || 'http://127.0.0.1:42736';
const pede = async (c, o = {}, ms = 8000) => fetch(URL_ + c, { ...o, signal: AbortSignal.timeout(ms), headers: { ...(o.headers || {}), ...(o.method === 'POST' ? { Origin: URL_ } : {}) } });
let v = '', painel = null;
async function estado() { const r = await pede('/estado' + (v ? '?v=' + encodeURIComponent(v) : ''), {}, 12000); if (r.status === 204) return { painel, mudou: false }; if (!r.ok) throw Error('O Vertex não respondeu.'); const j = await r.json(); v = j.v; painel = j.painel; return { painel, mudou: true }; }
const vivo = async () => { const r = await pede('/vivo', {}, 3000); return r.ok ? (await r.json()).caio || null : null; };
async function conversa(texto) { const r = await pede('/acao', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ tipo: 'conversa', texto }) }, 30000), j = await r.json(); if (!j.ok) throw Error(j.texto || 'O Vertex não aceitou a mensagem.'); }
async function ouve(wav) { const r = await pede('/voz', { method: 'POST', headers: { 'Content-Type': 'audio/wav' }, body: wav }, 120000), j = await r.json(); if (!j.ok) throw Error(j.texto || 'Não consegui transcrever.'); return j.texto; }
const aquece = () => pede('/voz-aquece', { method: 'POST' }, 40000).catch(() => {});
module.exports = { estado, vivo, conversa, ouve, aquece, esquece: () => { v = ''; } };
