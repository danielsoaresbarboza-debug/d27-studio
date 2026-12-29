'use strict';
const c = document.getElementById('c'), n = document.getElementById('n'); let E0 = { st: 'calmo' };
/* ---------- desenho ---------- */
const luz = (() => {
  let g, U; const liga = () => { g = c.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' }); if (!g) return false; const p = g.createProgram(), sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); g.attachShader(p, o); }; sh(g.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'); sh(g.FRAGMENT_SHADER, window.LUZ); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) return false; g.useProgram(p); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); const a = g.getAttribLocation(p, 'a'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0); U = {}; for (const k of 'RTFEVL') U[k] = g.getUniformLocation(p, k); return true; };
  let ok = liga(); c.addEventListener('webglcontextlost', (v) => { v.preventDefault(); ok = false; }); c.addEventListener('webglcontextrestored', () => { ok = liga(); });
  const M = { calmo: [.45, 0, .55], ouve: [.65, .12, .7], fala: [.8, .2, .8], pensa: [1.9, 1, 1.9], diz: [.95, .3, .8] }, calmo = matchMedia('(prefers-reduced-motion: reduce)').matches; let sp = .45, E = 0, V = 0, om = .55, f = 3, L = 3.5, t = 0, antes = 0;
  const anda = (agora) => { requestAnimationFrame(anda); const s = E0.st in M ? E0.st : 'calmo'; if (!ok || agora - antes < (s === 'calmo' ? (calmo ? 400 : 62) : 31)) return; const dt = Math.min((agora - antes) / 1000, .1); antes = agora; t += dt; const k = 1 - Math.exp(-dt * 3); sp += (M[s][0] - sp) * k; E += (M[s][1] - E) * k; om += (M[s][2] - om) * k; const v = s === 'diz' ? saida() : s === 'ouve' || s === 'fala' ? .12 + entrada * .9 : 0; V += (Math.min(1, v) - V) * (1 - Math.exp(-dt * 12)); f += dt * sp; L = (L + dt * om) % 6.2831853;
    const q = Math.min(devicePixelRatio || 1, 2), w = Math.round(innerWidth * q); if (c.width !== w) c.width = c.height = w; g.viewport(0, 0, w, w); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.uniform2f(U.R, w, w); g.uniform1f(U.T, t); g.uniform1f(U.F, f); g.uniform1f(U.E, E); g.uniform1f(U.V, V); g.uniform1f(U.L, L); g.drawArrays(g.TRIANGLES, 0, 3); };
  requestAnimationFrame(anda);
})();
/* ---------- voz que sai ---------- */
let X = null, an = null, fila = [], toca = null, eu = 0, acabou = false; const buf = new Uint8Array(256);
const ctx = () => { if (!X) { X = new AudioContext(); an = X.createAnalyser(); an.fftSize = 512; an.connect(X.destination); } if (X.state === 'suspended') X.resume(); return X; };
function saida() { if (!an) return 0; if (toca?.fala) return .35 + .3 * Math.abs(Math.sin(performance.now() / 140)); an.getByteTimeDomainData(buf); let s = 0; for (const x of buf) s += (x - 128) ** 2; return Math.min(1, Math.sqrt(s / buf.length) / 34); }
const reserva = () => { const l = speechSynthesis.getVoices().filter((v) => /^pt[-_]BR/i.test(v.lang)); return l.find((v) => /natural|daniel|antonio|antônio/i.test(v.name)) || l[0]; };
async function proxima() {
  if (toca || !fila.length) { if (!toca && acabou) { acabou = false; J.vai('fala-fim', eu); } return; } const x = fila.shift(), meu = eu; toca = {}; const fim = () => { if (meu !== eu) return; toca = null; proxima(); };
  if (x.som) try { const b = await ctx().decodeAudioData(new Uint8Array(x.som).buffer); if (meu !== eu) return; const s = X.createBufferSource(); s.buffer = b; s.connect(an); s.onended = fim; J.vai('som', meu); toca = { para: () => { s.onended = null; try { s.stop(); } catch { /* já parou */ } } }; return s.start(); } catch { /* usa a voz do Windows */ }
  if (meu !== eu) return; const u = new SpeechSynthesisUtterance(x.texto), v = reserva(); u.lang = 'pt-BR'; if (v) u.voice = v; u.rate = 1.08; const lim = setTimeout(() => { speechSynthesis.cancel(); fim(); }, 4000 + x.texto.length * 110); u.onend = u.onerror = () => { clearTimeout(lim); fim(); }; toca = { fala: true, para: () => { clearTimeout(lim); u.onend = u.onerror = null; speechSynthesis.cancel(); } }; speechSynthesis.speak(u); J.vai('som', meu);
}
J.vem('audio', (x) => { if (x.eu < eu) return; if (x.eu > eu) { eu = x.eu; } if (x.fim) acabou = true; else fila.push(x); proxima(); });
J.vem('corta', (k) => { toca?.para?.(); toca = null; fila = []; acabou = false; eu = k; });
/* ---------- microfone ---------- */
let mic = null, quer = false, escutando = false, entrada = 0, corte = true;
function wav(p, taxa) { const n = p.reduce((a, x) => a + x.length, 0), t = new Float32Array(n); let o = 0; for (const x of p) { t.set(x, o); o += x.length; } const k = taxa / 16000, m = Math.floor(n / k), b = new DataView(new ArrayBuffer(44 + m * 2)), w = (i, s) => [...s].forEach((h, j) => b.setUint8(i + j, h.charCodeAt(0))); w(0, 'RIFF'); b.setUint32(4, 36 + m * 2, true); w(8, 'WAVEfmt '); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true); b.setUint32(24, 16000, true); b.setUint32(28, 32000, true); b.setUint16(32, 2, true); b.setUint16(34, 16, true); w(36, 'data'); b.setUint32(40, m * 2, true); for (let i = 0; i < m; i++) { const a = Math.floor(i * k), z = Math.max(a + 1, Math.floor((i + 1) * k)); let s = 0; for (let j = a; j < z && j < n; j++) s += t[j]; b.setInt16(44 + i * 2, Math.max(-1, Math.min(1, s / (z - a))) * 32767, true); } return b.buffer; }
/* 320 ms de silêncio: começa a transcrever. 750 ms com a frase terminada, ou 1100 ms sem saber: envia. */
const PREVIA = 320, PAUSA = 750, PENSA = 1100, LIMITE = 90000; let guarda = [], base = .006, falou = 0, quieto = 0, grava = false, seguido = 0, espera = 0, previa = null;
const zera = () => { guarda = []; falou = quieto = seguido = 0; grava = false; previa = null; };
async function abre() {
  if (mic) return; let s; try { s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); } catch (e) { return J.vai('erro', e.name === 'NotFoundError' ? 'Não encontrei um microfone neste PC.' : 'O Windows não liberou o microfone. Abra Configurações, Privacidade, Microfone e permita aplicativos da área de trabalho.'); }
  if (!quer) return s.getTracks().forEach((t) => t.stop()); const x = ctx(), src = x.createMediaStreamSource(s), pr = x.createScriptProcessor(2048, 1, 1), mudo = x.createGain(); mudo.gain.value = 0; src.connect(pr); pr.connect(mudo); mudo.connect(x.destination); mic = { s, src, pr, mudo, taxa: x.sampleRate }; s.getAudioTracks()[0].onended = () => { if (quer) J.vai('erro', 'O microfone foi desconectado.'); };
  pr.onaudioprocess = (v) => { const d = new Float32Array(v.inputBuffer.getChannelData(0)); let e = 0; for (const y of d) e += y * y; ouve(d, Math.sqrt(e / d.length), d.length / mic.taxa * 1000); };
}
const solta = () => { if (!mic) return; mic.pr.onaudioprocess = null; mic.pr.disconnect(); mic.src.disconnect(); mic.mudo.disconnect(); mic.s.getTracks().forEach((t) => t.stop()); mic = null; entrada = 0; zera(); };
function ouve(d, e, ms) {
  entrada += (Math.min(1, e * 9) - entrada) * .4; const dizendo = E0.st === 'diz', segue = E0.st === 'pensa' && E0.vivo && E0.segue, pode = escutando || grava || ((dizendo || segue) && corte); if (!pode) { guarda = []; seguido = 0; return; }
  guarda.push(d); const forte = e > (dizendo && !grava ? Math.max(.035, base * 5) : Math.max(.011, base * 2.6));
  if (!grava) { while (guarda.length > 14) guarda.shift(); if (forte) seguido += ms; else { seguido = Math.max(0, seguido - ms * 1.5); base = Math.min(.03, base * .96 + e * .04); }
    if (seguido < (dizendo ? 260 : segue ? 170 : 90)) { if (escutando && (espera += ms) > 90000) { espera = 0; J.vai('vivo', false); } return; } grava = true; falou = seguido; quieto = 0; espera = 0; if (dizendo || segue) J.vai('interrompe'); else J.vai('fase', 'fala'); escutando = false; return; }
  if (forte) { falou += ms; quieto = 0; previa = null; } else quieto += ms; if (quieto > PREVIA && !previa && falou > 240) { const p = previa = { r: null }; p.vem = J.previa(wav(guarda, mic.taxa)).then((r) => (p.r = r)); }
  if (quieto > (previa?.r?.terminou ? PAUSA : PENSA) || guarda.length * ms > LIMITE) fecha();
}
async function fecha() { const p = guarda, ok = falou > 240, taxa = mic.taxa, fim = Date.now() - Math.round(quieto), vem = previa?.vem; zera(); if (!ok) return J.vai('fase', 'nada'); J.vai('fase', 'pensa'); const v = await vem; J.ouve(typeof v?.t === 'string' ? { texto: v.t, fim } : { wav: wav(p, taxa), fim }); }
J.vem('escuta', async (v) => { quer = v; if (!v) { escutando = false; return solta(); } zera(); espera = 0; await abre(); escutando = !!mic; }); J.vem('config', (x) => { corte = x.corte; });
J.vem('estado', (x) => { E0 = x; document.body.className = x.ligada === false ? 'off' : ''; n.hidden = !x.decisoes; n.textContent = x.decisoes > 9 ? '9+' : x.decisoes || ''; });
/* ---------- mouse: clique abre, segurar fala, arrastar move ---------- */
let p0 = null, tm = 0, fez = false;
c.addEventListener('pointerdown', (v) => { if (v.button) return; c.setPointerCapture(v.pointerId); p0 = [v.screenX, v.screenY]; fez = false; tm = setTimeout(() => { if (p0 && !fez) { fez = true; J.vai('vivo'); } }, 480); });
c.addEventListener('pointermove', (v) => { if (!p0 || fez) return; if (Math.hypot(v.screenX - p0[0], v.screenY - p0[1]) > 5) { fez = true; clearTimeout(tm); J.vai('arrasta'); } });
const larga = (v) => { if (!p0) return; clearTimeout(tm); p0 = null; J.vai('solta'); if (!fez && v.type === 'pointerup') J.vai('clique'); fez = true; }; c.addEventListener('pointerup', larga); c.addEventListener('pointercancel', larga); addEventListener('contextmenu', (v) => { v.preventDefault(); J.vai('menu'); });
speechSynthesis.getVoices(); J.vai('pronto');
