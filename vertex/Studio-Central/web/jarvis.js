// Jarvis não tem rosto: é uma esfera de luz azul com uma lua em órbita. Este arquivo desenha a esfera e a trilha vertical das peças. Só tela.
(() => {
'use strict';
const lua = (r, d, c, t, inv) => `<g class="jv-o ${inv ? 'inv' : ''}" style="--d:${d}s" transform="rotate(${t})"><ellipse rx="${r}" ry="${r * 0.34}" stroke="${c}"/><g class="jv-l"><circle r="${inv ? 1.7 : 3.1}" fill="${inv ? '#ffd661' : '#f2fdff'}"/><circle r="${inv ? 3.6 : 7}" fill="${c}" opacity=".28"/></g></g>`;
let n = 0;
const desenho = (cls = '', vai = false) => { const i = 'jv' + n++; return `<span class="jv ${cls} ${vai ? 'vai' : ''}" aria-hidden="true"><svg viewBox="-60 -60 120 120" fill="none"><defs><radialGradient id="${i}a" cx=".38" cy=".32" r=".8"><stop stop-color="#f1feff"/><stop offset=".22" stop-color="#8fecff"/><stop offset=".55" stop-color="#1c9fe0"/><stop offset="1" stop-color="#062a52"/></radialGradient><radialGradient id="${i}b"><stop stop-color="#37c8ff" stop-opacity=".55"/><stop offset="1" stop-color="#1583d6" stop-opacity="0"/></radialGradient><clipPath id="${i}c"><circle r="24"/></clipPath></defs><circle class="jv-h" r="56" fill="url(#${i}b)"/><g class="jv-m" stroke="#58cdf5" stroke-width="1" opacity=".5"><circle r="51" stroke-dasharray="1.500 6.500" stroke-width="3"/></g><circle class="jv-n" r="24" fill="url(#${i}a)"/><g clip-path="url(#${i}c)" stroke="#dff9ff" stroke-width=".8" opacity=".38"><g class="jv-g"><ellipse rx="8" ry="24"/><ellipse rx="17" ry="24"/></g><ellipse rx="24" ry="8"/><path d="M-24 0H24"/></g><ellipse cx="-8" cy="-11" rx="8" ry="4.500" fill="#fff" opacity=".55" transform="rotate(-34 -8 -11)"/><g stroke-width="1.100">${lua(41, 7, '#5fd8ff', -24)}${lua(35, 11, '#ffbf00', 38, true)}</g></svg></span>`; };
/* ---------- esfera de luz ----------
   Uma só imagem viva, desenhada pela placa de vídeo e copiada para cada lugar da tela. Sem placa, fica o desenho antigo. */
const LUZ = `precision highp float;
uniform vec2 R;uniform float T,F,E,V,L;
float h(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),
mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return n(p)*.55+n(p*2.03+7.)*.28+n(p*4.1+3.)*.17;}
mat2 r(float a){float s=sin(a),c=cos(a);return mat2(c,-s,s,c);}
void main(){
vec2 u=(gl_FragCoord.xy*2.-R)/min(R.x,R.y)*1.22;
float br=1.+.012*sin(T*1.1)+V*.035;
float S=.70*br;
float a=atan(u.y,u.x);
float wob=(n(vec3(cos(a)*1.6,sin(a)*1.6,F*.9))-.5)*(.012+.05*V+.02*E);
float d=length(u)/(S+wob);
vec3 col=vec3(0.);
float hal=exp(-max(d-1.,0.)*4.6)*step(1.,d);
col+=vec3(.05,.24,.75)*hal*(.42+.22*V+.12*E);
col+=vec3(.25,.65,1.)*exp(-abs(d-1.)*46.)*.38;
if(d<1.){
float z=sqrt(1.-d*d);
vec3 N=vec3(u/(S+wob),z);
float fr=pow(1.-z,2.4);
vec3 acc=vec3(0.);
for(int i=0;i<9;i++){
float k=float(i)/8.;
vec3 p=vec3(N.xy,mix(z,-z,k));
p.xz*=r(F*.32);p.xy*=r(F*.13+.5);
vec3 q=p*1.12;
vec3 w=vec3(fb(q+F*.22),fb(q+vec3(5.2,1.3,-F*.18)),fb(q+vec3(-2.,F*.2,8.)));
float v=fb(q+w*2.3);
float rid=pow(1.-abs(v*2.-1.),10.);
float vv=smoothstep(.42,.8,v);
float fade=(1.-k*.65)*smoothstep(1.,.55,length(p));
acc+=mix(vec3(.05,.28,.95),vec3(.22,.74,1.),rid)*rid*fade*.40;
acc+=vec3(.02,.09,.36)*vv*fade*.20;
}
float core=exp(-dot(N.xy,N.xy)*5.5);
col=vec3(.008,.025,.075)+acc*(.95+.7*E+.7*V);
col+=vec3(.12,.42,1.)*core*(.16+.28*V+.14*E);
col+=vec3(.12,.50,1.)*fr*.85;
vec2 sp=N.xy-vec2(-.42,.52);
col+=vec3(.7,.88,1.)*exp(-dot(sp*vec2(1.,1.7)*r(.7),sp*vec2(1.,1.7)*r(.7))*16.)*.15;
float lo=pow(max(dot(N,normalize(vec3(.5,-.75,.25))),0.),5.);
col+=vec3(.05,.55,.8)*lo*.4;
}
for(int j=0;j<2;j++){
float rr=1.03+.0*float(j);
mat2 tl=r(.38);
vec2 e=tl*u;
float tq=.27;
float er=length(vec2(e.x,e.y/tq));
float back=step(0.,e.y);
float vis=(back>.5&&d<1.)?0.:1.;
float ang=atan(e.y/tq,e.x);
float A=L;
float dl=mod(A-ang,6.2831853);
float w=abs(er-rr)*mix(tq,1.,abs(cos(ang)));
if(j==0){
col+=vec3(.3,.7,1.)*exp(-w*230.)*.10*vis;
col+=vec3(.45,.85,1.)*exp(-w*170.)*exp(-dl*1.7)*.75*vis;
}else{
vec2 m=vec2(cos(A)*rr,sin(A)*rr*tq);
float dm=length(e-m);float mb=step(0.,sin(A));
float mv=(mb>.5&&d<1.)?0.:1.;
float sz=1.-.18*sin(A);
col+=(vec3(.85,.97,1.)*smoothstep(.026*sz,.014*sz,dm)+vec3(.2,.6,1.)*exp(-dm*21.)*.65)*mv;
}
}
if(L>=0.&&V>.01&&d>1.){float x=d-1.;float rp=sin((x*13.-T*5.));col+=vec3(.12,.45,1.)*pow(max(rp,0.),14.)*exp(-x*5.5)*V*.38;}
col=1.-exp(-col*1.55);
col+=(h(vec3(gl_FragCoord.xy,T))-.5)*.012;
float bo=1.-smoothstep(1.06,1.21,max(abs(u.x),abs(u.y)));col=max(col,0.)*bo;float al=max(max(col.r,max(col.g,col.b)),(1.-smoothstep(.985,1.,d)));gl_FragColor=vec4(col,al);
}`;
const luz = (() => {
  const c = document.createElement('canvas'), R = document.documentElement, FUNDO = new URLSearchParams(location.search).has('fundo'), ESC = matchMedia('(prefers-reduced-motion: reduce)');
  let g, U, ruim = false; const liga = () => { g = c.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: true, powerPreference: 'low-power' }); if (!g) return false; const p = g.createProgram(), sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); g.attachShader(p, o); }; sh(g.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'); sh(g.FRAGMENT_SHADER, LUZ); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) return false; g.useProgram(p); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); const a = g.getAttribLocation(p, 'a'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0); U = {}; for (const k of 'RTFEVL') U[k] = g.getUniformLocation(p, k); return true; };
  try { if (!liga()) return null; } catch { return null; }
  c.addEventListener('webglcontextlost', (v) => { v.preventDefault(); ruim = true; }); c.addEventListener('webglcontextrestored', () => { try { ruim = !liga(); } catch { ruim = true; } });
  // velocidade, energia e giro da lua: calmo, ouvindo, pensando, falando
  const M = [[.45, 0, .55], [.65, .12, .7], [1.9, 1, 1.9], [.95, .3, .8]]; let sp = .45, E = 0, V = 0, om = .55, f = 3, L = 3.5, t = 0, antes = 0, feito = 0, chave = '';
  const todos = () => [...document.querySelectorAll('.jv>canvas')].filter((x) => x.clientWidth);
  const estado = () => { const v = document.querySelector('#vv:not([hidden])')?.className || ''; return /\bdiz\b/.test(v) || document.querySelector('.lug .jv.vai') ? 3 : /\b(pensa|escreve)\b/.test(v) || document.querySelector('.jv.vai') ? 2 : /\b(ouve|fala)\b/.test(v) ? 1 : 0; };
  const poe = (x) => { const n = Math.min(720, Math.round(x.clientWidth * Math.min(devicePixelRatio || 1, 2))); if (!n || ruim) return; if (x.width !== n) x.width = x.height = n; const k = x.getContext('2d'); k.clearRect(0, 0, n, n); k.imageSmoothingQuality = 'high'; k.drawImage(c, 0, 0, n, n); };
  const pinta = (l) => { const n = Math.max(96, Math.min(720, ...[Math.max(...l.map((x) => Math.round(x.clientWidth * Math.min(devicePixelRatio || 1, 2))))])); if (c.width !== n) c.width = c.height = n; g.viewport(0, 0, n, n); g.uniform2f(U.R, n, n); g.uniform1f(U.T, t); g.uniform1f(U.F, f); g.uniform1f(U.E, E); g.uniform1f(U.V, V); g.uniform1f(U.L, L); g.drawArrays(g.TRIANGLES, 0, 3); feito = 1; l.forEach(poe); };
  function anda(agora) {
    requestAnimationFrame(anda); if (ruim || agora - antes < (FUNDO ? 48 : 31)) return; const dt = Math.min((agora - antes) / 1000, .08); antes = agora; const l = todos(); if (!l.length) return;
    const s = estado(), m = R.dataset.vivo, parado = ESC.matches || m === 'parado' || (m === 'leve' && !s); if (parado) { const k = l.map((x) => x.clientWidth).join() + s; if (k !== chave || !feito) { chave = k; pinta(l); } return; } chave = '';
    t += dt; const k = 1 - Math.exp(-dt * 3); sp += (M[s][0] - sp) * k; E += (M[s][1] - E) * k; om += (M[s][2] - om) * k; const v = s === 3 ? Math.max(0, .45 + .35 * Math.sin(t * 7.3) * Math.sin(t * 2.1) + .25 * Math.sin(t * 11.7)) : s === 1 ? .22 + .12 * Math.sin(t * 2.4) : 0; V += (v - V) * (1 - Math.exp(-dt * 9)); f += dt * sp; L = (L + dt * om) % 6.2831853; pinta(l);
  }
  requestAnimationFrame(anda); new MutationObserver(() => { if (!feito) return; for (const x of document.querySelectorAll('.jv>canvas:not([data-ok])')) { x.dataset.ok = 1; poe(x); } chave = ''; }).observe(document.body, { childList: true, subtree: true });
  return { get ruim() { return ruim; } };
})();
window.D27Jarvis = (cls = '', vai = false) => luz && !luz.ruim ? `<span class="jv jv-luz ${cls} ${vai ? 'vai' : ''}" aria-hidden="true"><canvas></canvas></span>` : desenho(cls, vai);
const K = window.D27Central; if (!K) return; const e = K.e, $ = (s, r = document) => r.querySelector(s);
const hora = (t) => { if (!t) return ''; const d = new Date(t), h = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); return d.toDateString() === new Date().toDateString() ? h : d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) + ' ' + h; };
const IA = { claude: 'Claude', codex: 'GPT', hermes: 'Hermes', opencode: 'OpenCode', ollama: 'Ollama', gemini: 'Gemini', grok: 'Grok' };
let sel = null, abre = null, vivos = {};
const lista = () => K.P()?.fluxos || [], ativo = () => lista().find((f) => f.id === sel) || lista().find((f) => !f.fim) || null;
const cara = (x) => x.quem === 0 ? window.D27Jarvis('jv-p') : x.quem === -1 ? '<img class="eu-f" src="retratos/daniel.webp" alt="">' : `<img src="retratos/p${String(x.quem).padStart(2, '0')}.webp" alt="">`;
function botoes(f, x) {
  if (x.estado === 'erro') return x.k === 'legenda' ? `<button class="d-bt" data-m="${e(f.legendaM)}">Ver a legenda</button>` : `<button class="d-bt is-principal" data-a="repetir" data-id="${e(f.m)}">Tentar de novo</button><button class="d-link" data-m="${e(f.m)}">Detalhes</button>`;
  if (x.estado !== 'voce') return x.k === 'posta' && x.estado === 'feito' ? `<button class="d-link" data-fx="desfaz" data-f="${f.id}">Desfazer</button>` : '';
  if (x.k === 'aprova') return `<button class="d-bt is-principal" data-m="${e(f.m)}">Ler e aprovar</button>`; if (x.k === 'legenda') return `<button class="d-bt is-principal" data-m="${e(f.legendaM)}">Ler legenda</button>`;
  if (x.k === 'arte') { const n = { motor: 'Levar ao Editorex', ponto: 'Mandar ao Promptex', canva: 'Copiar e abrir o Canva' }[x.app], p = { ponto: 'Já gravei' }[x.app] || 'Arte pronta'; return `<button class="d-bt ${x.levou ? '' : 'is-principal'}" data-fx="levar" data-f="${f.id}">${x.levou ? 'Levar de novo' : n}</button><button class="d-bt ${x.levou ? 'is-principal' : ''}" data-fx="arte" data-f="${f.id}">${p}</button>`; }
  return `<button class="d-bt is-principal" data-fx="posta" data-f="${f.id}">Postei</button><button class="d-bt" data-fx="legenda" data-f="${f.id}">Copiar legenda</button>`;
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
K.trilha = painel; K.fluxos = lista;
document.addEventListener('click', async (v) => {
  const b = v.target.closest?.('[data-fx]'); if (!b) return; const a = b.dataset.fx, id = b.dataset.f, f = lista().find((x) => x.id === id);
  if (a === 'ver') { sel = id; return K.refazTrilha(); } if (a === 'abre') { abre = abre === id ? null : id; return K.refazTrilha(); }
  if (a === 'legenda') { const m = [...K.P().missoes, ...K.P().concluidas].find((x) => x.id === (f.legendaM || f.m)), t = m?.texto || ''; let l = t; try { const j = JSON.parse((/```(?:json)?\s*([\s\S]*?)```/.exec(t)?.[1] || t).trim()); l = j.carrossel?.legenda || j.legenda || t; } catch { l = /##\s*Legenda\s*\n([\s\S]*?)(?:\n##|$)/i.exec(t)?.[1]?.trim() || t; } if (f.formato === 'stories' || (f.formato === 'reels' && !f.legendaM)) return K.avisa('Esta peça não tem legenda.', true); const r = await K.faz({ tipo: 'copiar', texto: l }); if (r.ok) K.avisa('Legenda copiada.'); return; }
  if (a === 'levar') { const r = f.app === 'canva' ? await (async () => { const m = K.P().concluidas.find((x) => x.id === f.m), c = await K.faz({ tipo: 'copiar', texto: m.texto }); if (c.ok) K.faz({ tipo: 'abrir', url: 'https://www.canva.com/' }); return c; })() : await K.leva(f.m, f.app, b, { fotos: true }); if (r?.ok !== false) K.faz({ tipo: 'fluxo-passo', id, passo: 'levou' }); return; }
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
