/* Mini entrevista de uma entrega: uma pergunta por vez, com o motivo, respondida falando ou escrevendo. Só tela; quem guarda é a Central. */
(() => {
'use strict';
const K = window.D27Central; if (!K) return; const e = K.e, $ = (s) => document.querySelector(s), X = (id) => K.P()?.entrevistas?.[id], M = (id) => K.P().missoes.find((m) => m.id === id), foto = (m, t) => `<img class="ir-r" src="retratos/p${String(m.dono).padStart(2, '0')}.webp" alt="" width="${t}" height="${t}">`;
let id = '', at = 0, revisa = false;
const cab = (m, t) => `<div class="ir-h">${foto(m, 64)}<div><b>${e(m.donoNome)} precisa de você</b><small class="priv">${e(t)}</small></div></div>`;
function pinta() {
  const m = M(id), x = X(id); if (!m || !x?.n) return K.fecha(); const l = x.itens, r = l.filter((q) => q.r).length;
  if (revisa) return K.folha('Suas respostas', `<div class="ir">${cab(m, m.titulo)}<p class="en-w">Confira antes de enviar. ${e(m.donoNome)} termina o texto com isto e ele volta para você aprovar.</p>${l.map((q, i) => `<section class="ir-u"><b>${e(q.p)}</b><p class="priv">${q.r ? e(q.r) : 'Você pulou esta.'}</p><button class="d-bt is-liso" data-en="muda" data-i="${i}">${q.r ? 'Mudar' : 'Responder'}</button></section>`).join('')}</div>`, `<div class="acts"><button class="d-bt is-principal" data-en="envia" ${r ? '' : 'disabled'}>Enviar ${r} ${r === 1 ? 'resposta' : 'respostas'}</button><button class="d-bt is-liso" data-en="solta">Decidir sem responder</button></div>`, 'sobre');
  const q = l[at]; K.folha('Perguntas rápidas', `<div class="ir">${cab(m, m.titulo)}<div class="ir-p en-p"><span>${l.map((_, i) => `<i class="${i === at ? 'ag' : l[i].r ? 'ok' : ''}"></i>`).join('')}</span><small>Pergunta ${at + 1} de ${l.length}</small></div><p class="ir-q priv">${e(q.p)}</p><p class="en-w"><b>Por que pergunto:</b> ${e(q.porque)}</p></div>`, `<div style="width:100%"><label class="d-campo is-alto"><textarea id="en-r" rows="4" maxlength="4000" aria-label="Sua resposta" placeholder="Toque no microfone e fale, ou escreva">${e(q.r)}</textarea></label><p id="en-f" class="en-f" role="alert" hidden>Fale ou escreva a resposta, ou toque em Pular.</p><div class="acts" style="margin-top:10px"><button class="d-bt is-principal" data-en="fala">${at + 1 < l.length ? 'Próxima' : 'Ver respostas'}</button><button class="d-bt" data-en="pula">Pular</button>${at ? '<button class="d-bt is-liso" data-en="volta">Voltar</button>' : ''}<button class="d-bt is-liso" data-en="solta">Decidir sem responder</button></div></div>`, 'sobre');
  K.vozes?.(); $('#en-r')?.focus({ preventScroll: true });
}
async function abre(q, denovo) {
  const m = M(q); if (!m) return; id = q; revisa = false; if (!X(q)?.n) { K.folha('Perguntas rápidas', `<div class="ir">${cab(m, m.titulo)}<p class="ir-q">Preparando as perguntas <span class="pontos"><i></i><i></i><i></i></span></p></div>`, '', 'sobre'); const r = await K.manda({ tipo: 'entrevista-abre', id: q, denovo: !!denovo }).catch(() => ({ ok: false, texto: 'O Vertex não respondeu.' })); if (!r.ok) { K.fecha(); return K.avisa(r.texto, true); } await K.puxa(); if (id !== q || !$('.folha')) return; }
  const x = X(q); at = Math.min(x?.i || 0, (x?.n || 1) - 1); revisa = !!x && x.i >= x.n; pinta();
}
async function guarda(t) { const r = await K.manda({ tipo: 'entrevista-fala', id, i: at, texto: t }).catch(() => ({ ok: false, texto: 'O Vertex não respondeu. A resposta continua na caixa.' })); if (!r.ok) { K.avisa(r.texto, true); return false; } if (r.texto) K.avisa(r.texto); await K.puxa(); return true; }
K.entrevista = abre;
/** O que falta e o botão, na ficha e na conversa. Depois de respondida uma vez, dá para abrir de novo. */
K.pedeResposta = (m) => m?.producao?.falta?.length && m.estado === 'awaiting_approval' && !m.semResultado ? `<div class="acts"><button class="d-bt is-principal" data-en="abre" data-id="${e(m.id)}" ${X(m.id) ? '' : 'data-de="1"'}>Responder às perguntas</button></div>` : '';
document.addEventListener('click', async (v) => {
  const b = v.target.closest?.('[data-en]'); if (!b || b.disabled) return; const a = b.dataset.en, c = $('#en-r');
  if (a === 'abre') return abre(b.dataset.id, b.dataset.de); if (a === 'muda') { at = +b.dataset.i; revisa = false; return pinta(); }
  if (a === 'solta') { const q = id; const r = await K.faz({ tipo: 'entrevista-solta', id: q }, b); if (r.ok) { await K.puxa(); K.fichaM(q); } return; }
  if (a === 'envia') { const r = await K.faz({ tipo: 'entrevista-envia', id }, b); if (r.ok) { K.fecha(); K.puxa(); } return; }
  b.disabled = true; try { if (window.D27Voz?.ativo && D27Voz.alvo === c) await D27Voz.termina(); const t = a === 'pula' ? '' : c.value.trim(); if (a === 'fala' && !t) { $('#en-f').hidden = false; c.setAttribute('aria-invalid', 'true'); return c.focus(); }
    if (a === 'volta') { if (c.value.trim() !== X(id).itens[at].r && !await guarda(c.value.trim())) return; at--; return pinta(); }
    if (!await guarda(t)) return; if (at + 1 < X(id).n && X(id).itens.slice(at + 1).some((q) => !q.r && !q.pulou)) at++; else revisa = true; pinta(); } finally { if (b.isConnected) b.disabled = false; }
});
})();
