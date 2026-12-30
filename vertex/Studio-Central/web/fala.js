/* Voz no Vertex: ouvir qualquer mensagem e conversar falando com qualquer pessoa da equipe. Um motor só, neste PC, e fala um de cada vez. Serve o Vertex e a janela de conversas do Jarvis. */
(() => {
'use strict';
if (new URLSearchParams(location.search).has('fundo')) return;
const T = () => window.D27Texto, P = () => window.D27Central?.P?.(), EU = 'v' + Math.random().toString(36).slice(2, 10), dorme = (ms) => new Promise((r) => setTimeout(r, ms));
const pede = (u, corpo, sinal) => fetch(u, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo), signal: sinal });
const msgs = (i) => (i ? P()?.conversas?.[i] : P()?.chat) || [], nome = (i) => (i ? P()?.equipe.find((x) => x.id === i)?.nome || 'Equipe' : 'Jarvis');
const sv = (d) => `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I = { ouvir: sv('<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11"/>'), para: sv('<rect x="7" y="7" width="10" height="10" rx="1.500"/>'), modo: sv('<path d="M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4"/>') };
/* ---------- a voz que sai ---------- */
let X = null, saida = null, vez = 0, tocando = null, corta = new AbortController();
const ctx = () => { if (!X) { X = new AudioContext(); saida = X.createAnalyser(); saida.fftSize = 512; saida.connect(X.destination); } if (X.state === 'suspended') X.resume(); return X; };
function cala() { vez++; corta.abort(); corta = new AbortController(); const t = tocando; tocando = null; if (t) { t.onended = null; try { t.stop(); } catch { /* já parou */ } t.solta?.(); } if (lendo) { lendo = ''; marca(); } }
const som = async (t, sinal) => { const r = await pede('/diz', { texto: t }, sinal); if (r.status === 204) return null; if (!r.ok) throw Error((await r.json().catch(() => ({}))).texto || 'A voz não respondeu.'); return ctx().decodeAudioData(await r.arrayBuffer()); };
const toca = (b, eu) => new Promise((ok) => { if (!b || eu !== vez) return ok(); const s = ctx().createBufferSource(); s.buffer = b; s.connect(saida); s.solta = ok; s.onended = () => { if (tocando === s) tocando = null; ok(); }; tocando = s; s.start(); });
/** Fila de trechos: prepara o próximo enquanto toca o atual. */
function fila(eu, aoSoar) { let ult = Promise.resolve(), n = 0; return { poe(t) { if (eu !== vez || !T().limpa(t)) return; n++; const g = som(t, corta.signal).catch((x) => { if (x.name !== 'AbortError') throw x; }); g.catch(() => {}); ult = ult.then(async () => { const b = await g; if (eu !== vez) return; aoSoar?.(); await toca(b, eu); }); ult.catch(() => {}); }, fim: () => ult, get n() { return n; } }; }
/* ---------- ouvir uma mensagem ---------- */
let lendo = '';
/** Texto da mensagem para ser lido: a entrega inteira, e carrossel em ordem, sem o código. */
function falavel(t) { const f = /```(?:json)?\s*([\s\S]*?)```/i.exec(t), s = (f ? f[1] : t).trim(), i = s.search(/[[{]/); if (i < 0 || !/"slides"/.test(s)) return t; try { const j = JSON.parse(s.slice(i)), c = j.carrossel || j.carrosseis?.[0] || j; if (!Array.isArray(c.slides)) return t; return c.slides.map((x, k) => `Slide ${k + 1}.\n` + (typeof x === 'string' ? x : [x.titulo || x.palavra || x.citacao || x.chamada, x.subtitulo, x.corpo, x.texto, ...(Array.isArray(x.itens) ? x.itens.map((y) => (typeof y === 'string' ? y : [y.titulo, y.texto].filter(Boolean).join(': '))) : [])].filter(Boolean).join('.\n'))).join('\n') + (c.legenda && c.legenda !== '...' ? `\nLegenda.\n${c.legenda}` : ''); } catch { return t; } }
function textoDe(k) { const [i, q] = k.split('|'), m = msgs(+i).find((x) => x.quando === q && x.de !== 'daniel'); if (!m) return ''; const v = m.entrega && P().missoes.find((x) => x.id === m.entrega && x.versao === m.versao); return m.entrega ? falavel(v?.texto || m.corpo || m.texto) : m.texto; }
/** Trechos de até umas duas frases: o primeiro é curto, para começar logo. */
function trechos(t) { const l = T().frases(t.slice(0, 20000), 0, true).l, o = []; for (const f of l) { const u = o.at(-1); if (o.length > 1 && u.length + f.length < 220) o[o.length - 1] = u + '\n' + f; else o.push(f); } return o; }
async function le(k) {
  if (lendo === k) return cala(); if (modo.i != null) desliga(); cala(); const t = textoDe(k); if (!t) return; const eu = vez, sinal = corta.signal, l = trechos(t); lendo = k; marca(true); ctx();
  try { let prox = som(l[0], sinal); for (let n = 0; n < l.length && eu === vez; n++) { const b = await prox; if (eu !== vez) return; prox = l[n + 1] ? som(l[n + 1], sinal) : null; prox?.catch(() => {}); if (!n) marca(); await toca(b, eu); } } catch (x) { if (x.name !== 'AbortError') window.D27Central.avisa?.('Não consegui ler em voz alta. ' + x.message, true); }
  if (eu === vez && lendo === k) { lendo = ''; marca(); }
}
let prepara = false; function marca(p) { if (p !== undefined || !lendo) prepara = !!p; else if (lendo) prepara = false; for (const b of document.querySelectorAll('[data-ouve]')) { const on = b.dataset.ouve === lendo, f = on ? (prepara ? 'prepara' : 'toca') : ''; if (b.dataset.f === f) continue; b.dataset.f = f; b.innerHTML = on ? I.para : I.ouvir; b.title = on ? 'Parar de ouvir' : 'Ouvir esta mensagem'; b.setAttribute('aria-label', b.title); b.setAttribute('aria-pressed', on); } }
const botao = (i, m) => `<button type="button" class="fa-o" data-ouve="${i}|${String(m.quando).replace(/[^\w:.-]/g, '')}" title="Ouvir esta mensagem" aria-label="Ouvir esta mensagem">${I.ouvir}</button>`;
/* ---------- modo voz ---------- */
const modo = { i: null, st: '', frase: '' }; let mic = null, G = null, escutando = false, pedido = null, junta = '', nivel = 0;
const DIZ = { liga: 'Ligando', acorda: 'Acordando. Pode levar meio minuto', ouve: 'Pode falar', fala: 'Ouvindo você', pensa: 'Pensando', diz: 'Falando. Pode interromper' };
const botaoModo = (i) => `<button type="button" class="fa-m" data-voz-modo="${i}" aria-pressed="false" title="Conversar por voz" aria-label="Conversar por voz com ${nome(i).replace(/[<>"&]/g, '')}">${I.modo}</button>`;
function pinta() {
  for (const b of document.querySelectorAll('[data-voz-modo]')) { const on = +b.dataset.vozModo === modo.i; b.setAttribute('aria-pressed', on); b.title = on ? 'Encerrar a conversa por voz' : 'Conversar por voz'; }
  for (const p of document.querySelectorAll('.fa-p')) if (+p.dataset.i !== modo.i) p.remove(); if (modo.i == null) return;
  const f = document.querySelector(`.cv-f[data-c="${modo.i}"]>footer,.fl-j[data-i="${modo.i}"]>footer`); if (!f) return; let p = f.querySelector('.fa-p');
  if (!p) { p = document.createElement('div'); p.className = 'fa-p'; p.dataset.i = modo.i; p.innerHTML = '<span class="fa-on" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span><span class="fa-t"><b role="status"></b><small></small></span><button type="button" data-voz-fim>Encerrar</button>'; f.prepend(p); }
  p.dataset.st = modo.st; const b = p.querySelector('b'), s = p.querySelector('small'), t = DIZ[modo.st] || ''; if (b.textContent !== t) b.textContent = t; if (s.textContent !== modo.frase) s.textContent = modo.frase;
}
const est = (st, frase) => { modo.st = st; if (frase !== undefined) modo.frase = frase; pinta(); };
/** Volume de agora: a voz que sai, ou a dele no microfone. */
function volume() { if (!tocando || !saida) return modo.i == null ? 0 : nivel; const b = new Uint8Array(256); saida.getByteTimeDomainData(b); let s = 0; for (const x of b) s += (x - 128) ** 2; return Math.min(1, Math.sqrt(s / 256) / 34); }
setInterval(() => { if (modo.i == null) return; const n = volume(); for (const p of document.querySelectorAll('.fa-p')) p.style.setProperty('--n', n.toFixed(2)); }, 80);
function wav(p, taxa) { const n = p.reduce((a, x) => a + x.length, 0), t = new Float32Array(n); let o = 0; for (const x of p) { t.set(x, o); o += x.length; } const k = taxa / 16000, m = Math.floor(n / k), b = new DataView(new ArrayBuffer(44 + m * 2)), w = (i, s) => [...s].forEach((h, j) => b.setUint8(i + j, h.charCodeAt(0))); w(0, 'RIFF'); b.setUint32(4, 36 + m * 2, true); w(8, 'WAVEfmt '); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true); b.setUint32(24, 16000, true); b.setUint32(28, 32000, true); b.setUint16(32, 2, true); b.setUint16(34, 16, true); w(36, 'data'); b.setUint32(40, m * 2, true); for (let i = 0; i < m; i++) { const a = Math.floor(i * k), z = Math.max(a + 1, Math.floor((i + 1) * k)); let s = 0; for (let j = a; j < z && j < n; j++) s += t[j]; b.setInt16(44 + i * 2, Math.max(-1, Math.min(1, s / (z - a))) * 32767, true); } return b.buffer; }
const nomes = () => encodeURIComponent(`Conversa de Daniel com ${nome(modo.i || 0)}, no Vertex. Jarvis, Claude, GPT, Hermes, Cora, Lia, reels, stories, carrossel.`);
async function transcreve(b) { const r = await (await fetch('/voz', { method: 'POST', headers: { 'Content-Type': 'audio/wav', 'X-Antes': nomes(), 'X-Quem': EU }, body: b })).json(); if (!r.ok) throw Error(r.texto); if (r.saiu) { desliga(); window.D27Central.avisa?.('A conversa por voz continua em outro lugar.'); return null; } return r.texto; }
/* Mesmos tempos do Jarvis: 320 ms de silêncio já transcreve, 750 ms encerra a fala, 1100 ms se a frase ficou no ar. */
let guarda = [], base = .006, falou = 0, quieto = 0, grava = false, seguido = 0, parado = 0, previa = null; const zera = () => { guarda = []; falou = quieto = seguido = 0; grava = false; previa = null; };
function ouve(d, e, ms) {
  nivel += (Math.min(1, e * 9) - nivel) * .4; const dizendo = modo.st === 'diz', segue = modo.st === 'pensa' && pedido && !pedido.forte && !pedido.soou; if (!(escutando || grava || dizendo || segue)) { guarda = []; seguido = 0; return; }
  guarda.push(d); const forte = e > (dizendo && !grava ? Math.max(.035, base * 5) : Math.max(.011, base * 2.6));
  if (!grava) { while (guarda.length > 14) guarda.shift(); if (forte) seguido += ms; else { seguido = Math.max(0, seguido - ms * 1.5); base = Math.min(.03, base * .96 + e * .04); }
    if (seguido < (dizendo ? 260 : segue ? 170 : 90)) { if (escutando && (parado += ms) > 90000) desliga(); return; } grava = true; falou = seguido; quieto = 0; parado = 0; escutando = false; if (dizendo || segue) interrompe(); est('fala', ''); return; }
  if (forte) { falou += ms; quieto = 0; previa = null; } else quieto += ms; if (quieto > 320 && !previa && falou > 240) { const p = previa = { r: null }; p.vem = transcreve(wav(guarda, mic.taxa)).then((t) => (p.r = { t, fim: T().terminou(t) }), (x) => (p.r = { erro: x.message })); }
  if (quieto > (previa?.r?.fim ? 750 : 1100) || guarda.length * ms > 90000) fecha();
}
async function fecha() { const p = guarda, ok = falou > 240, taxa = mic.taxa, g = G, vem = previa?.vem; zera(); if (!ok) return retoma(); est('pensa'); try { let r = await vem; if (g !== G) return; const t = typeof r?.t === 'string' ? r.t : r && r.t === null ? null : await transcreve(wav(p, taxa)); if (g !== G || t === null) return; recebe(t); } catch (x) { if (g === G) falhou(x.message); } }
const retoma = () => { const t = junta; junta = ''; t ? responde(t) : escuta(); };
const escuta = () => { if (modo.i == null) return; zera(); parado = 0; escutando = true; est('ouve', ''); };
/** Falou por cima. Se a resposta mal tinha começado, era a mesma frase continuando. */
function interrompe() { const p = pedido; if (p && !p.forte) { if (!p.soou || Date.now() - p.soou < 900) junta = p.texto; p.para.abort(); } pedido = null; cala(); }
function recebe(t) { if (T().fantasma(t)) return retoma(); if (T().tchau(t)) return desliga(); if (junta) { t = junta.replace(/[.…]+$/, '') + ' ' + t; junta = ''; } responde(t); }
const falhou = (t) => { window.D27Central.avisa?.(t, true); escuta(); };
async function responde(texto) {
  const i = modo.i, g = G; cala(); const eu = vez, p = pedido = { texto, para: new AbortController(), forte: false, soou: 0 }, desde = new Date(Date.now() - 1).toISOString(); est('pensa', 'Você: ' + texto); const F = fila(eu, () => { p.soou ||= Date.now(); if (modo.st !== 'diz') est('diz'); });
  let lido = 0, dito = 0, cortou = false; const solta = (t, fim) => { if (eu !== vez) return; if (!lido) { const c = T().comeco(t, fim); if (c) { lido = dito = c; F.poe(t.slice(0, c)); } else if (!fim) return; } const x = T().frases(t, lido, fim); lido = x.ate; for (const f of x.l) { if (cortou) return; if (dito > 900) { cortou = true; return F.poe('O resto está na tela.'); } dito += f.length; F.poe(f); } };
  try {
    const r = await pede('/fala', { texto, para: i }, p.para.signal), de = new TextDecoder(); if (!r.ok) throw Error('O Vertex não aceitou a fala.'); let resto = '', todo = '', ult = null; const linha = (l) => { if (!l.trim()) return; const x = JSON.parse(l); if (x.tipo === 'erro') throw Error(x.texto); ult = x; if (x.tipo === 'pedaco') { todo += x.texto; modo.frase = todo; pinta(); solta(todo, false); } if (x.tipo === 'aviso') { p.forte = true; F.poe(x.texto); } };
    for (const rd = r.body.getReader(); ;) { const { done, value } = await rd.read(); if (done) break; const l = (resto + de.decode(value, { stream: true })).split('\n'); resto = l.pop(); l.forEach(linha); } linha(resto);
    if (ult?.tipo === 'fim') solta(todo || ult.texto, true); else if (ult?.tipo === 'siga') await segueForte(i, desde, eu, solta, F, () => { lido = 0; }); else throw Error('A resposta parou no meio.');
    window.D27Central.puxa?.(); await F.fim(); if (eu === vez && g === G) { pedido = null; escuta(); }
  } catch (x) { if (x.name === 'AbortError' || eu !== vez || g !== G) return; pedido = null; falhou(x.message); }
}
/** A resposta do Claude ou do GPT chega pelo caminho de sempre; aqui ela só é lida enquanto é escrita. */
async function segueForte(i, desde, eu, solta, F, zeraLido) {
  const k = i ? 'p:' + i : 'caio', t0 = Date.now(); let visto = '', solo = 0; while (eu === vez && Date.now() - t0 < 300000) {
    const y = (await fetch('/vivo').then((r) => r.json()).catch(() => ({})))[k]; if (y?.texto && y.texto !== visto) { if (visto && !y.texto.startsWith(visto.slice(0, 40))) zeraLido(); visto = y.texto; modo.frase = visto.slice(-400); pinta(); solta(visto, false); }
    if (Date.now() - solo > 700) { solo = Date.now(); await window.D27Central.puxa?.(); } const n = msgs(i).filter((m) => m.quando > desde && m.de !== 'daniel'), m = n.find((x) => x.de !== 'aviso' || x.comecou) || n.at(-1);
    if (m && !(i ? P().falando?.includes(i) : P().pensando)) { if (m.de === 'aviso' && !m.comecou) throw Error(m.texto); const u = n.filter((x) => x.de !== 'aviso').at(-1) || m; if (!visto) zeraLido(); solta(u.texto, true); modo.frase = u.texto.slice(0, 400); if (u.acoes?.length) F.poe('Deixei a proposta na tela para você confirmar.'); if (n.some((x) => x.comecou)) F.poe('Já comecei. A entrega chega aqui na conversa.'); return; } await dorme(260);
  }
}
async function liga(i) {
  if (modo.i === i) return desliga(); desliga(); cala(); window.D27Voz?.para?.(); modo.i = i; const g = G = {}; est('liga', ''); ctx(); let s = null;
  try { const a = await window.D27Voz?.libera?.(); if (a) throw Error(a); if (a === null) return g === G && desliga(); s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); } catch (x) { if (g === G) { desliga(); window.D27Central.avisa?.(x.name === 'NotFoundError' ? 'Não encontrei um microfone neste PC.' : x.name === 'NotAllowedError' ? 'O microfone não está liberado para o Vertex.' : x.message, true); } return; }
  if (g !== G) return s.getTracks().forEach((t) => t.stop()); const x = ctx(), src = x.createMediaStreamSource(s), pr = x.createScriptProcessor(2048, 1, 1), mudo = x.createGain(); mudo.gain.value = 0; src.connect(pr); pr.connect(mudo); mudo.connect(x.destination); mic = { s, src, pr, mudo, taxa: x.sampleRate }; s.getAudioTracks()[0].onended = () => { if (g === G) { desliga(); window.D27Central.avisa?.('O microfone foi desconectado.', true); } };
  pr.onaudioprocess = (v) => { const d = new Float32Array(v.inputBuffer.getChannelData(0)); let e = 0; for (const y of d) e += y * y; ouve(d, Math.sqrt(e / d.length), d.length / x.sampleRate * 1000); };
  try { let r = await (await fetch('/voz-aquece?fala=tudo&quem=' + EU, { method: 'POST' })).json(); for (let n = 0; r.pronta === false && g === G && n < 60; n++) { est('acorda'); await dorme(1500); r = await (await fetch('/voz-aquece?fala=so', { method: 'POST' })).json(); } } catch { /* ele tenta de novo na primeira fala */ } if (g === G) escuta();
}
function desliga() { if (modo.i == null) return; G = null; pedido?.para.abort(); pedido = null; junta = ''; escutando = false; zera(); if (mic) { mic.pr.onaudioprocess = null; for (const k of ['pr', 'src', 'mudo']) mic[k].disconnect(); mic.s.getTracks().forEach((t) => { t.onended = null; t.stop(); }); mic = null; } nivel = 0; modo.i = null; modo.st = modo.frase = ''; cala(); pinta(); }
document.addEventListener('click', (v) => { const b = v.target.closest?.('[data-ouve],[data-voz-modo],[data-voz-fim],.fa-p'); if (!b) return; v.stopPropagation(); v.preventDefault(); if (b.dataset.ouve) return void le(b.dataset.ouve); if (b.dataset.vozModo) return void liga(+b.dataset.vozModo); if ('vozFim' in b.dataset) return desliga(); if (modo.st === 'diz') { cala(); pedido = null; escuta(); } }, true);
addEventListener('keydown', (v) => { if (v.key === 'Escape' && (modo.i != null || lendo)) { desliga(); cala(); } });
let q = 0; new MutationObserver(() => { q ||= requestAnimationFrame(() => { q = 0; marca(prepara && !!lendo); pinta(); if (modo.i != null && !document.querySelector(`.cv-f[data-c="${modo.i}"],.fl-j[data-i="${modo.i}"]`)) desliga(); }); }).observe(document.body, { childList: true, subtree: true });
const velho = window.D27Vivo; window.D27Vivo = { para: () => { velho?.para?.(); desliga(); cala(); } };
window.D27Fala = { botao, botaoModo, le, liga, desliga, cala, get modo() { return { ...modo }; }, get lendo() { return lendo; }, get nivel() { return volume(); } };
})();
