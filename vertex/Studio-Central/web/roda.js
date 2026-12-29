// Roda de conversa do Conselho: um fala por vez, na mesa. Só tela.
// O texto vem da reunião de verdade (/estado). Aqui ele é mostrado no tempo de uma fala, na ordem em que foi escrito.
(() => {
'use strict';
const K = window.D27Central; if (!K) return; const e = K.e, $ = (s, r = document) => r.querySelector(s), CH = 'd27-roda';
const le = () => { try { return JSON.parse(sessionStorage.getItem(CH)) || {}; } catch { return {}; } }, poe = (x) => { try { sessionStorage.setItem(CH, JSON.stringify(x)); } catch { /* sem armazenamento */ } };
const calmo = () => matchMedia('(prefers-reduced-motion:reduce)').matches || document.documentElement.dataset.vivo === 'parado';
let vistos = le(), at = null, tm = 0; // at = { id, i, t0, dur, pausa }
/** Falas na ordem, e o Jarvis fecha com a recomendação. */
const roteiro = (r) => [...(r.falas || []), ...(r.decisao && ['decidir', 'aprovada', 'recusada'].includes(r.estado) ? [{ setor: 'caio', nome: 'Jarvis', texto: r.decisao, fecho: true }] : [])];
const muda = (f) => !f?.texto || f.setor === 'daniel';
const dura = (t) => Math.min(17000, Math.max(2600, 900 + t.split(/\s+/).length * 330)); // ritmo de fala
const grava = (id, n) => { vistos[id] = n; const k = Object.keys(vistos); while (k.length > 30) delete vistos[k.shift()]; poe(vistos); };
function ver(r) {
  if (!r) return { falas: [], agora: null, fim: true, pensa: false }; const l = roteiro(r), viva = r.estado === 'falando';
  if (vistos[r.id] == null) grava(r.id, viva ? 0 : l.length); // reunião antiga aparece inteira
  let n = Math.min(vistos[r.id], l.length); while (n < l.length && muda(l[n])) n++; if (n !== vistos[r.id]) grava(r.id, n);
  if (n < l.length) { if (at?.id !== r.id || at.i !== n) at = { id: r.id, i: n, t0: performance.now(), dur: dura(l[n].texto) }; anda(); return { falas: l.slice(0, n), agora: l[n], fim: false, pensa: false, faltam: l.length - n }; }
  if (at?.id === r.id) at = null; return { falas: l, agora: null, fim: !viva, pensa: viva };
}
const parte = () => (!at ? 1 : calmo() ? 1 : Math.min(1, (performance.now() - at.t0) / (at.dur * .86)));
/** Texto aparecendo palavra por palavra. O resto ocupa o lugar, invisível, para nada pular. */
function letras(t) { const p = parte(); if (p >= 1) return e(t); let n = Math.floor(t.length * p); while (n < t.length && !/\s/.test(t[n])) n++; return `${e(t.slice(0, n))}<span class="rd-r" aria-hidden="true">${e(t.slice(n))}</span>`; }
function segue(tudo) { if (!at) return; const r = K.P()?.conselho.find((x) => x.id === at.id); grava(at.id, tudo && r ? roteiro(r).length : at.i + 1); at = null; redesenha(true); }
function redesenha(desce) { const c = $('#cg'), v = c?.value, f = document.activeElement === c, s = c?.selectionStart; K.pinta(); const n = $('#cg'); if (n && v) n.value = v; if (n && f) { n.focus(); n.setSelectionRange(s, s); } if (desce) desceTudo(); }
const desceTudo = () => { const g = $('.rd-l'); if (g) g.scrollTop = g.scrollHeight; };
function anda() { if (tm) return; tm = setInterval(() => { if (!at) { clearInterval(tm); tm = 0; return; } if (document.hidden) { at.t0 += 80; return; } if (K.tela() === 'conselho') for (const x of document.querySelectorAll('[data-rd]')) { const r = K.P()?.conselho.find((y) => y.id === at.id), f = r && roteiro(r)[at.i]; if (f) { x.innerHTML = letras(f.texto); if (x.closest('.rd-l') && !x._j) { x._j = 1; desceTudo(); } } } if (performance.now() - at.t0 > at.dur) segue(); }, 80); }
document.addEventListener('click', (ev) => {
  const b = ev.target.closest?.('[data-rd-a]'); if (!b) return; ev.stopPropagation(); const a = b.dataset.rdA;
  if (a === 'pula') return segue(); if (a === 'tudo') return segue(true);
  if (a === 'chama') { const c = $('#cg'); if (!c) return K.avisa('Espere eles terminarem. Depois é a sua vez.'); const nm = b.dataset.nome; if (!c.value.startsWith(nm)) c.value = `${nm}, ${c.value.replace(/^[A-ZÀ-Ú][\wà-ú]+, /, '')}`; c.focus(); c.setSelectionRange(c.value.length, c.value.length); }
}, true);
/** Leva uma pergunta direto para a mesa, sem passar pelo formulário. */
K.mesa = async (tema, b) => { const t = String(tema || '').trim(); if (!t) return false; const r = await K.faz({ tipo: 'conselho', tema: t, modo: 'rapido' }, b); if (!r.ok) return false; grava(r.id, 0); K.abreReuniao(r.id); if (r.pedido) K.avisa('Nenhuma IA conectada. O pedido está pronto para copiar.'); return true; };
window.D27Roda = { ver, letras, desceTudo, nova: (id) => grava(id, 0), tudo: (id) => { const r = K.P()?.conselho.find((x) => x.id === id); if (r) grava(id, roteiro(r).length); at = null; } };
})();
