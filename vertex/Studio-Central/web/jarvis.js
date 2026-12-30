// Jarvis não tem rosto: é uma esfera de luz, dourada de fábrica, na cor que o Daniel escolher. O desenho mora em jarvis-luz.js (o mesmo da área de trabalho). Aqui ficam os lugares dele na tela e a trilha vertical das peças.
(() => {
'use strict';
const lua = (r, d, c, t, inv) => `<g class="jv-o ${inv ? 'inv' : ''}" style="--d:${d}s" transform="rotate(${t})"><ellipse rx="${r}" ry="${r * 0.34}" stroke="${c}"/><g class="jv-l"><circle r="${inv ? 1.7 : 3.1}" fill="${inv ? 'var(--jv-clara)' : '#fffaf0'}"/><circle r="${inv ? 3.6 : 7}" fill="${c}" opacity=".28"/></g></g>`;
let n = 0;
const desenho = (cls = '', vai = false) => { const i = 'jv' + n++; return `<span class="jv ${cls} ${vai ? 'vai' : ''}" aria-hidden="true"><svg viewBox="-60 -60 120 120" fill="none"><defs><radialGradient id="${i}a" cx=".38" cy=".32" r=".8"><stop stop-color="#fffaf0"/><stop offset=".22" stop-color="var(--jv-clara)"/><stop offset=".55" stop-color="var(--jv-cor)"/><stop offset="1" stop-color="var(--jv-escura)"/></radialGradient><radialGradient id="${i}b"><stop stop-color="var(--jv-cor)" stop-opacity=".55"/><stop offset="1" stop-color="var(--jv-cor)" stop-opacity="0"/></radialGradient><clipPath id="${i}c"><circle r="24"/></clipPath></defs><circle class="jv-h" r="56" fill="url(#${i}b)"/><g class="jv-m" stroke="var(--jv-cor)" stroke-width="1" opacity=".5"><circle r="51" stroke-dasharray="1.500 6.500" stroke-width="3"/></g><circle class="jv-n" r="24" fill="url(#${i}a)"/><g clip-path="url(#${i}c)" stroke="var(--jv-clara)" stroke-width=".8" opacity=".38"><g class="jv-g"><ellipse rx="8" ry="24"/><ellipse rx="17" ry="24"/></g><ellipse rx="24" ry="8"/><path d="M-24 0H24"/></g><ellipse cx="-8" cy="-11" rx="8" ry="4.500" fill="#fff" opacity=".55" transform="rotate(-34 -8 -11)"/><g stroke-width="1.100">${lua(41, 7, 'var(--jv-cor)', -24)}${lua(35, 11, 'var(--jv-clara)', 38, true)}</g></svg></span>`; };
/* ---------- esfera de luz ----------
   Uma só imagem viva, desenhada pela placa de vídeo e copiada para cada lugar da tela. Sem placa, fica o desenho antigo. */
const luz = (() => {
  const JL = window.JarvisLuz, c = document.createElement('canvas'), R = document.documentElement, FUNDO = new URLSearchParams(location.search).has('fundo') || /fundo-mesa/.test(location.pathname), ESC = matchMedia('(prefers-reduced-motion: reduce)'), P = () => window.D27Central?.P?.() || window.D27Painel;
  const T = JL?.pintor(c, { preserveDrawingBuffer: true }); if (!T) return null; const M = JL.motor(); let antes = 0, feito = 0, chave = '', prova = null, amostra = null, selo = '', maior = null;
  const todos = () => [...document.querySelectorAll('.jv>canvas')].filter((x) => x.clientWidth);
  /** A cor guardada no Vertex; enquanto ele arrasta o controle, vale a amostra. */
  const cor = () => { const x = amostra || P()?.jarvisCor || JL.guardada || JL.OURO, k = x.h + '.' + x.s; if (k === selo) return; selo = k; T.cor(x); JL.veste(x); chave = ''; if (!amostra && P()?.jarvisCor) try { localStorage.setItem('vortex.jarvis', JSON.stringify(x)); } catch { /* sem armazenamento */ } }; cor();
  /** Trabalhando de verdade ele se agita; com a equipe trabalhando, cuida; sem nada, descansa. */
  const estado = () => { if (prova && Date.now() < prova.ate) return prova.st; const v = document.querySelector('#vv:not([hidden])')?.className || '', f = window.D27Fala, m = f?.modo; if (m?.i === 0 && m.st) return { ouve: 'ouve', fala: 'fala', diz: 'diz' }[m.st] || 'pensa'; if (/\bdiz\b/.test(v) || f?.lendo?.startsWith('0|') || document.querySelector('.lug .jv.vai')) return 'diz'; if (/\b(pensa|escreve)\b/.test(v) || P()?.pensando || document.querySelector('.jv.vai')) return 'pensa'; if (/\b(ouve|fala)\b/.test(v)) return 'ouve'; return P()?.fazendo?.length || P()?.falando?.length ? 'cuida' : 'calmo'; };
  const tam = (x) => Math.round(x.clientWidth * Math.min(devicePixelRatio || 1, 2)), poe = (x) => { const n = Math.min(720, tam(x)); if (!n || T.ruim) return; if (x.width !== n) x.width = x.height = n; const k = x.getContext('2d'); k.clearRect(0, 0, n, n); k.imageSmoothingQuality = 'high'; k.drawImage(c, 0, 0, n, n); };
  const pinta = (l) => { maior = l.reduce((a, x) => (x.clientWidth > a.clientWidth ? x : a)); T.pinta(Math.max(96, Math.min(720, tam(maior))), M.u); feito = 1; l.forEach(poe); };
  if (!FUNDO) addEventListener('pointermove', (v) => { if (!maior?.isConnected || v.pointerType === 'touch') return; const b = maior.getBoundingClientRect(); M.olha((v.clientX - b.left - b.width / 2) / 420, -(v.clientY - b.top - b.height / 2) / 420); }, { passive: true });
  function anda(agora) {
    requestAnimationFrame(anda); if (T.ruim) return; const st = estado(); if (agora - antes < (FUNDO ? 48 : st === 'calmo' ? 40 : 31)) return; const dt = Math.min((agora - antes) / 1000, .08); antes = agora; const l = todos(); if (!l.length) return; cor();
    const m = R.dataset.vivo, parado = ESC.matches || m === 'parado' || (m === 'leve' && st === 'calmo' && !M.u.B && M.u.W < .02); if (parado) { const k = l.map((x) => x.clientWidth).join() + st + selo; if (k !== chave || !feito) { chave = k; if (ESC.matches || m === 'parado') M.u.W = st === 'pensa' ? 1 : st === 'calmo' ? 0 : .5; pinta(l); } return; } chave = '';
    const f = window.D27Fala, voz = f?.nivel && (st === 'diz' || st === 'fala' || st === 'ouve') && !prova ? f.nivel : undefined; M.anda(dt, st, voz); pinta(l);
  }
  requestAnimationFrame(anda); new MutationObserver(() => { if (!feito) return; for (const x of document.querySelectorAll('.jv>canvas:not([data-ok])')) { x.dataset.ok = 1; poe(x); } chave = ''; }).observe(document.body, { childList: true, subtree: true });
  window.D27JarvisLuz = { prova: (st, s = 6) => { prova = { st, ate: Date.now() + s * 1000 }; }, amostra: (x) => { amostra = x; cor(); }, get cor() { return P()?.jarvisCor || JL.guardada || JL.OURO; } };
  return { get ruim() { return T.ruim; } };
})();
window.D27Jarvis = (cls = '', vai = false) => luz && !luz.ruim ? `<span class="jv jv-luz ${cls} ${vai ? 'vai' : ''}" aria-hidden="true"><canvas></canvas></span>` : desenho(cls, vai);
const K = window.D27Central; if (!K) return; const e = K.e, $ = (s, r = document) => r.querySelector(s);
const hora = (t) => { if (!t) return ''; const d = new Date(t), h = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); return d.toDateString() === new Date().toDateString() ? h : d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) + ' ' + h; };
const IA = { claude: 'Claude', codex: 'GPT', hermes: 'Hermes', opencode: 'OpenCode', ollama: 'Ollama', gemini: 'Gemini', grok: 'Grok' };
let sel = null, abre = null, vivos = {};
const lista = () => K.P()?.fluxos || [], ativo = () => lista().find((f) => f.id === sel) || lista().find((f) => !f.fim) || null;
const cara = (x) => x.quem === 0 ? window.D27Jarvis('jv-p') : x.quem === -1 ? '<img class="eu-f" src="retratos/daniel.webp" alt="">' : `<img src="retratos/p${String(x.quem).padStart(2, '0')}.webp" alt="">`;
const hojeS = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
function botoes(f, x) {
  if (x.estado === 'erro') return x.k === 'legenda' ? `<button class="d-bt" data-m="${e(f.legendaM)}">Ver a legenda</button>` : `<button class="d-bt is-principal" data-a="repetir" data-id="${e(f.m)}">Tentar de novo</button><button class="d-link" data-m="${e(f.m)}">Detalhes</button>`;
  if (x.estado !== 'voce') return x.k === 'posta' && x.estado === 'feito' ? `<button class="d-link" data-fx="desfaz" data-f="${f.id}">Desfazer</button>` : '';
  if (x.k === 'aprova') return `<button class="d-bt is-principal" data-m="${e(f.m)}">Ler e aprovar</button>`; if (x.k === 'legenda') return `<button class="d-bt is-principal" data-m="${e(f.legendaM)}">Ler legenda</button>`;
  const mais = f.adiado > hojeS() ? `<button class="d-bt" data-fx="hoje" data-f="${f.id}">Voltar para hoje</button>` : `<button class="d-bt is-liso" data-fx="amanha" data-f="${f.id}">Fica para amanhã</button><button class="d-bt is-liso" data-fx="para" data-f="${f.id}">Não vou fazer</button>`;
  if (x.k === 'arte') { const n = { motor: 'Levar ao Editorex', ponto: 'Mandar ao Promptex', canva: 'Copiar e abrir o Canva' }[x.app], p = { ponto: 'Já gravei' }[x.app] || 'Arte pronta'; return `<button class="d-bt ${x.levou ? '' : 'is-principal'}" data-fx="levar" data-f="${f.id}">${x.levou ? 'Levar de novo' : n}</button><button class="d-bt ${x.levou ? 'is-principal' : ''}" data-fx="arte" data-f="${f.id}">${p}</button>${x.app === 'ponto' && x.levou && f.formato === 'reels' ? '<button class="d-bt" data-rx>Montar no Reactex</button>' : ''}${mais}`; }
  return `<button class="d-bt is-principal" data-fx="posta" data-f="${f.id}">Postei</button><button class="d-bt" data-fx="legenda" data-f="${f.id}">Copiar legenda</button>${mais}`;
}
function trilha(f) {
  const at = f.passos.find((x) => x.k === f.passo);
  return `<div class="tr" data-tr="${f.id}"><p class="tr-t"><b>${e(f.formatoNome)}</b><span class="priv">${e(f.tema)}</span></p><ol>${f.passos.map((x) => { const on = x === at || x.estado === 'voce' || x.estado === 'agora' || x.estado === 'erro', q = x.passos?.length && (on || abre === f.id + x.k); return `<li class="${x.estado}"><i class="tr-c">${cara(x)}</i><div><b>${e(x.nome)}<time>${e(hora(x.quando))}</time></b>${x.diz && (on || x.k === 'tema') ? `<p class="priv">${e(x.diz)}</p>` : ''}${q ? `<ul>${x.passos.map((y) => `<li><b>${e(y.quem)}</b> ${e(y.oque)} <time>${hora(y.quando)}</time></li>`).join('')}</ul>` : x.passos?.length ? `<button class="d-link" data-fx="abre" data-f="${f.id}${x.k}">Ver o que foi feito</button>` : ''}${x.k === 'texto' && x.estado === 'agora' ? `<div class="tr-v" data-vivo="${e(f.m)}" hidden></div>` : ''}${on || x.k === 'posta' ? `<div class="acts">${botoes(f, x)}</div>` : ''}</div></li>`; }).join('')}</ol></div>`;
}
function painel(onde) {
  const l = lista(), f = ativo(), ab = l.filter((x) => !x.fim); if (!l.length) return onde === 'chat' ? '<div class="tr-0"><b>Linha da peça</b><p>Pergunte o que postar hoje. Quando você escolher um tema, cada passo aparece aqui até a publicação.</p></div>' : '';
  const outros = l.filter((x) => x !== f).slice(0, onde === 'chat' ? 8 : 4);
  return `${f ? trilha(f) : ''}${outros.length ? `<div class="tr-o">${f ? '<h3>Outras peças</h3>' : '<h3>Peças</h3>'}${outros.map((x) => `<button data-fx="ver" data-f="${x.id}"><i class="${x.fim ? 'ok' : x.vez}"></i><span class="priv">${e(x.tema)}</span><small>${e(x.formatoNome)}, ${x.fim ? (x.teste ? 'teste encerrado' : 'postado') : x.passos.find((y) => y.k === x.passo).nome.toLowerCase()}</small></button>`).join('')}</div>` : ''}`;
}
/** Carrossel em JSON lido como texto comum. */
K.prosa = (t) => { if (!/^\s*(?:```(?:json)?\s*)?[{[]/.test(t || '')) return t; const l = [...t.matchAll(/"(?:titulo|subtitulo|corpo|texto|citacao|legenda)"\s*:\s*"((?:[^"\\]|\\.)*)"/g)].map((m) => m[1].replace(/\\n/g, '\n').replace(/\\(.)/g, '$1').replace(/==|\*\*/g, '')).filter(Boolean); return l.length ? l.join('\n') : t; };
/** Botões prontos na conversa de quem cuida do passo e do Jarvis: o programa conclui e avisa, sem gastar IA. */
K.vezNaConversa = (i) => lista().filter((f) => !f.fim && f.vez === 'voce' && f.passo !== 'aprova').map((f) => [f, f.passos.find((x) => x.k === f.passo)]).filter(([f, x]) => !i || x.quem === i || f.passos.find((y) => y.k === 'texto')?.quem === i).slice(0, 3).map(([f, x]) => ({ f, html: `<div class="cv-e vez"><header><span><b class="priv">${e(f.tema)}</b><small>${e(f.adiado > hojeS() ? 'Ficou para amanhã' : x.diz || f.formatoNome)}</small></span></header><div class="acts">${botoes(f, x)}</div></div>` }));
K.trilha = painel; K.fluxos = lista;
document.addEventListener('click', async (v) => {
  const b = v.target.closest?.('[data-fx]'); if (!b) return; const a = b.dataset.fx, id = b.dataset.f, f = lista().find((x) => x.id === id);
  if (a === 'ver') { sel = id; return K.refazTrilha(); } if (a === 'abre') { abre = abre === id ? null : id; return K.refazTrilha(); }
  if (a === 'legenda') { const m = [...K.P().missoes, ...K.P().concluidas].find((x) => x.id === (f.legendaM || f.m)), t = m?.texto || ''; let l = t; try { const j = JSON.parse((/```(?:json)?\s*([\s\S]*?)```/.exec(t)?.[1] || t).trim()); l = j.carrossel?.legenda || j.legenda || t; } catch { l = /##\s*Legenda\s*\n([\s\S]*?)(?:\n##|$)/i.exec(t)?.[1]?.trim() || t; } if (f.formato === 'stories' || (f.formato === 'reels' && !f.legendaM)) return K.avisa('Esta peça não tem legenda.', true); const r = await K.faz({ tipo: 'copiar', texto: l }); if (r.ok) K.avisa('Legenda copiada.'); return; }
  if (a === 'levar') { const r = f.app === 'canva' ? await (async () => { const m = K.P().concluidas.find((x) => x.id === f.m), c = await K.faz({ tipo: 'copiar', texto: m.texto }); if (c.ok) K.faz({ tipo: 'abrir', url: 'https://www.canva.com/' }); return c; })() : await K.leva(f.m, f.app, b, { fotos: true }); if (r?.ok !== false) K.faz({ tipo: 'fluxo-passo', id, passo: 'levou' }); return; }
  if (a === 'amanha' || a === 'hoje') return K.faz({ tipo: 'fluxo-adia', id, volta: a === 'hoje' }, b);
  if (a === 'para') { const r = await K.manda({ tipo: 'fluxo-para', id }).catch(() => ({ ok: false, texto: 'O Vertex não respondeu.' })); K.avisa(r.texto, !r.ok, r.ok ? { faz: async () => { const y = await K.manda({ tipo: 'fluxo-para', id, volta: true }); K.avisa(y.texto, !y.ok); K.puxa(); } } : undefined); return K.puxa(); }
  if (a === 'desfaz') return K.faz({ tipo: 'fluxo-desfaz', id }, b); K.faz({ tipo: 'fluxo-passo', id, passo: a }, b);
});
/* ---------- o que as IAs escrevem agora ---------- */
let tm = 0; async function olha() {
  clearTimeout(tm); const P = K.P(), tem = P && (P.pensando || P.falando?.length || P.fazendo?.length || lista().some((f) => f.vez === 'agora')), alvo = [...document.querySelectorAll('[data-vivo]')]; if (!tem || !alvo.length || document.hidden) { tm = setTimeout(olha, 900); return; }
  try { vivos = await (await fetch('/vivo', { cache: 'no-store' })).json(); } catch { /* a tela normal já avisa */ }
  for (const x of alvo) { const y = vivos[x.dataset.vivo]; if (!y) { if (x.classList.contains('tr-v')) x.hidden = true; continue; } const t = y.estado === 'fila' ? `Na fila do ${IA[y.ia]}` : y.estado === 'procura' ? 'Procurando nos seus documentos e registros' : y.estado === 'internet' ? 'Pesquisando na internet' : y.texto || ''; x.hidden = !t && x.classList.contains('tr-v'); if (t && x.dataset.t !== t) { x.dataset.t = t; const c = x.closest('.corpo'), cola = c && c.scrollHeight - c.scrollTop - c.clientHeight < 120; x.innerHTML = `<div class="priv">${e(x.classList.contains('tr-v') ? t.slice(-420) : t)}<i class="cur"></i></div>${x.classList.contains('tr-v') ? '' : `<small>${IA[y.ia]} ${y.estado === 'fila' ? 'na fila' : y.estado === 'procura' ? 'procurando' : y.estado === 'internet' ? 'pesquisando' : 'escrevendo'}</small>`}`; if (x.classList.contains('tr-v')) x.scrollTop = x.scrollHeight; else if (cola) c.scrollTop = c.scrollHeight; } }
  tm = setTimeout(olha, 350);
}
olha();
})();
