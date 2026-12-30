'use strict';
/* O Jarvis, em um lugar só: o Vertex e a área de trabalho usam este desenho. A cor vem de fora (matiz e força) e o movimento muda com o que ele faz. */
(() => {
const GLSL = `precision highp float;
uniform vec2 R,P;uniform float T,F,E,V,L,W,S,B;uniform vec3 C,G,D;
float h(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),
mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return n(p)*.55+n(p*2.03+7.)*.28+n(p*4.1+3.)*.17;}
mat2 r(float a){float s=sin(a),c=cos(a);return mat2(c,-s,s,c);}
// Uma órbita inclinada: a linha, o rastro e o corpo que corre nela. A parte de trás some atrás da esfera.
vec3 orbita(vec2 u,float d,float rr,float gira,float q,float A,float cauda,float forte,float corpo){
vec2 e=r(gira)*u;float er=length(vec2(e.x,e.y/q));vec2 gr=vec2(e.x,e.y/(q*q))/max(er,.001);
float w=abs(er-rr)/max(length(gr),.001);float vis=(e.y>0.&&d<1.)?0.:1.;float fundo=e.y>0.?.55:1.;
float dl=mod(A-atan(e.y/q,e.x),6.2831853);
vec3 c=C*exp(-w*190.)*.26*vis*fundo+mix(C,G,.6)*exp(-w*120.)*exp(-dl*cauda)*1.35*vis*fundo;
vec2 m=vec2(cos(A),sin(A)*q)*rr;float dm=length(e-m),tr=sin(A)>0.?1.:0.;float mv=(tr>.5&&d<1.)?0.:1.;float sz=corpo*(1.-.2*sin(A));
c+=(mix(G,vec3(1.),.65)*smoothstep(.027*sz,.013*sz,dm)+C*exp(-dm*20./sz)*.75)*mv;
return c*forte;}
void main(){
vec2 u=(gl_FragCoord.xy*2.-R)/min(R.x,R.y)*1.22;
float br=1.+.014*sin(T*1.1)+V*.04+B*.05;
float Sz=mix(.70,.585,W)*br;
float a=atan(u.y,u.x),l=length(u);
float wob=(n(vec3(cos(a)*1.6,sin(a)*1.6,F*.9))-.5)*(.012+.06*V+.022*E)+(n(vec3(cos(a)*4.,sin(a)*4.,T*2.6))-.5)*.05*V;
float d=l/(Sz+wob);
vec3 col=vec3(0.);
col+=C*exp(-max(d-1.,0.)*4.4)*step(1.,d)*(.34+.24*V+.20*E+.35*B);
col+=G*exp(-abs(d-1.)*46.)*(.34+.3*B);
if(d<1.){
float z=sqrt(1.-d*d);vec3 N=vec3(u/(Sz+wob),z);float fr=pow(1.-z,2.3);vec3 acc=vec3(0.);
for(int i=0;i<9;i++){
float k=float(i)/8.;vec3 p=vec3(N.xy-P*.16*(1.-k),mix(z,-z,k));
p.xz*=r(F*.32+P.x*.5);p.yz*=r(P.y*.4);p.xy*=r(F*.13+.5);
vec3 q=p*1.12;vec3 w=vec3(fb(q+F*.22),fb(q+vec3(5.2,1.3,-F*.18)),fb(q+vec3(-2.,F*.2,8.)));
float v=fb(q+w*2.3);float rid=pow(1.-abs(v*2.-1.),10.);float vv=smoothstep(.42,.8,v);float fade=(1.-k*.65)*smoothstep(1.,.55,length(p));
acc+=mix(C*.85,G,rid*.75)*rid*fade*.40;acc+=D*vv*fade*.20;}
vec2 nu=N.xy-P*.34;float core=exp(-dot(nu,nu)*5.5);
col=D*.12+acc*(1.12+.75*E+.7*V+.6*B);
col+=mix(C,G,.35)*core*(.15+.34*V+.20*E+.4*B);
col+=C*fr*.80+G*pow(1.-z,5.)*.45;
vec2 sp=N.xy-vec2(-.42,.52)-P*.18;sp=(sp*vec2(1.,1.7))*r(.7);
col+=mix(G,vec3(1.),.6)*exp(-dot(sp,sp)*16.)*.20;
float lo=pow(max(dot(N,normalize(vec3(.5,-.75,.25))),0.),5.);col+=mix(C,G,.2)*lo*.38;
// faixa de brilho que passa de vez em quando, como luz em metal
float fx=N.x*.8+N.y*.6;col+=G*exp(-pow((fx-(fract(T*.055)*7.-3.5))*5.,2.))*.13*z;
}
// calmo: uma lua. Trabalhando: três órbitas que balançam como um giroscópio, e poeira de luz
col+=orbita(u,d,mix(1.03,.80,W),.38+.25*W*sin(T*.5),mix(.27,.34,W)+.05*W*sin(T*.8),L,mix(1.7,1.1,W),1.,1.);
if(W>.01){
col+=orbita(u,d,.93,-1.02+.45*sin(T*.37),.30+.12*sin(T*.61),-L*1.37+2.,1.0,W,.85);
col+=orbita(u,d,1.05,1.62+.35*sin(T*.29+2.),.24+.10*sin(T*.53+1.),L*.83+4.,.8,W,1.1);
for(int i=0;i<14;i++){float k=float(i);float rr=.72+.36*fract(k*.618),q=.22+.75*fract(k*.377),A=T*(1.1+1.5*fract(k*.71))*(mod(k,2.)<.5?1.:-1.)+k*2.4;
vec2 e=r(k*1.13+T*.12)*u;float dm=length(e-vec2(cos(A),sin(A)*q)*rr);float mv=(sin(A)>0.&&d<1.)?0.:1.;
col+=mix(C,G,fract(k*.29))*(exp(-dm*54.)*1.9+exp(-dm*15.)*.16)*W*mv*(.6+.4*sin(T*5.+k*3.));}
float rg=Sz+.115,sg=smoothstep(.15,.25,abs(fract(a/6.2831853*9.+T*.22)-.5)*2.-.35);
col+=C*exp(-abs(l-rg)*190.)*sg*.34*W;}
// ouvindo: anéis que chegam. Falando: coroa que acompanha a voz
if(d>1.){float x=d-1.;
if(S>.01)col+=G*pow(max(sin(x*17.+T*5.5),0.),12.)*exp(-x*4.2)*S*(.22+.5*V);
if(V>.01){float bin=floor((a/6.2831853+.5)*84.),am=V*(.03+.30*pow(n(vec3(cos(bin*.0748)*3.2,sin(bin*.0748)*3.2,T*3.8))*.75+.45*h(vec3(bin,3.,floor(T*9.)))*.55,1.6)),rai=smoothstep(.12,.34,abs(fract((a/6.2831853+.5)*84.)-.5)<.5?.5-abs(fract((a/6.2831853+.5)*84.)-.5):0.);col+=mix(G,C,smoothstep(0.,am,x*Sz))*smoothstep(am,0.,x*Sz)*rai*1.15*(1.-S);
col+=C*pow(max(sin(x*13.-T*5.),0.),14.)*exp(-x*5.5)*V*.32*(1.-S);}}
// terminou: uma onda de luz abre
if(B>.01){float on=Sz+(1.-B)*.62;col+=G*exp(-abs(l-on)*34.)*B*B*.9;}
col=1.-exp(-col*1.55);
col+=(h(vec3(gl_FragCoord.xy,T))-.5)*.012;
float bo=1.-smoothstep(1.07,1.21,max(abs(u.x),abs(u.y)));col=max(col,0.)*bo;
float al=max(max(col.r,max(col.g,col.b)),(1.-smoothstep(.985,1.,d)));gl_FragColor=vec4(col,al);
}`;
/** Ouro é a cor de fábrica. Matiz de 0 a 360 e força de 0 (prata) a 1. */
const OURO = { h: 43, s: 1 };
const hsl = (h, s, l) => { h = (((h % 360) + 360) % 360) / 30; const a = s * Math.min(l, 1 - l), f = (k) => { const x = (k + h) % 12; return l - a * Math.max(-1, Math.min(x - 3, 9 - x, 1)); }; return [f(0), f(8), f(4)]; };
const arruma = (c) => ({ h: Number.isFinite(+c?.h) ? ((+c.h % 360) + 360) % 360 : OURO.h, s: Number.isFinite(+c?.s) ? Math.max(0, Math.min(1, +c.s)) : OURO.s });
/** Três tons: o corpo, a luz e o fundo. */
const tons = (c) => { const { h, s } = arruma(c), q = s < .15 ? .62 : .5, am = Math.exp(-(((h - 46) / 24) ** 2)); return { corpo: hsl(h - 14 * am, s, q), luz: hsl(h - 3 * am, s, .72), fundo: hsl(h - 22 * am, s, .19) }; };
const css = (c) => { const t = tons(c), x = (v) => '#' + v.map((y) => Math.round(y * 255).toString(16).padStart(2, '0')).join(''), { h, s } = arruma(c); return { cor: x(hsl(h, s, s < .15 ? .7 : .55)), clara: x(t.luz), escura: x(t.fundo), gira: Math.round(h - OURO.h) + 'deg', forca: s.toFixed(2) }; };
/** Movimento: cada situação tem o seu, e a passagem é suave. nivel é a voz de verdade, quando existe. */
const JEITO = { calmo: [.30, 0, .42, 0, 0], ouve: [.60, .12, .85, .10, 1], fala: [.75, .2, 1, .15, 1], pensa: [1.75, 1, 2.3, 1, 0], diz: [1.05, .35, 1.25, .42, 0], cuida: [.8, .38, 1.15, .55, 0] };
function motor() {
  const o = { T: 0, F: 3, E: 0, V: 0, L: 3.5, W: 0, S: 0, B: 0, P: [0, 0] }; let sp = .3, om = .42, antes = 'calmo', agiu = 0, suspiro = 9, alvo = [0, 0], volta = 0;
  return { u: o, olha: (x, y) => { const m = Math.hypot(x, y) || 1, k = Math.min(1, m) / m; alvo = [x * k, y * k]; }, festeja: () => { o.B = 1; },
    anda(dt, st, nivel) {
      const m = JEITO[st] || JEITO.calmo, k = 1 - Math.exp(-dt * 2.6), t = o.T; o.T += dt; if (st === 'pensa' || st === 'diz' || st === 'cuida') agiu += dt;
      if (st === 'calmo' && antes !== 'calmo' && agiu > 1.2) o.B = 1; if (st !== antes && st === 'calmo') agiu = 0; antes = st;
      // parado há um tempo: de vez em quando ele suspira ou a lua dá uma volta mais depressa
      if (st === 'calmo' && (suspiro -= dt) < 0) { suspiro = 10 + Math.random() * 12; if (Math.random() < .5) o.B = Math.max(o.B, .32); else volta = 1; } volta *= Math.exp(-dt * .9);
      sp += (m[0] - sp) * k; o.E += (m[1] - o.E) * k; om += (m[2] - om) * k; o.W += (m[3] - o.W) * (1 - Math.exp(-dt * 2)); o.S += (m[4] - o.S) * k; o.B *= Math.exp(-dt * 1.5); if (o.B < .004) o.B = 0;
      const v = nivel ?? (st === 'diz' ? Math.max(0, .45 + .35 * Math.sin(t * 7.3) * Math.sin(t * 2.1) + .25 * Math.sin(t * 11.7)) : st === 'ouve' ? .2 + .12 * Math.sin(t * 2.4) : 0);
      o.V += (Math.min(1, v) - o.V) * (1 - Math.exp(-dt * 11)); o.F += dt * sp; o.L = (o.L + dt * (om + volta * 3)) % 628.318; const vaga = Math.hypot(alvo[0], alvo[1]) < .02 ? [.3 * Math.sin(t * .23), .22 * Math.sin(t * .31 + 1)] : alvo; for (const i of [0, 1]) o.P[i] += (vaga[i] - o.P[i]) * (1 - Math.exp(-dt * 3.2)); return o;
    } };
}
/** Liga um canvas WebGL. Devolve null se a placa não aceitar. */
function pintor(c, op = {}) {
  let g, U; const liga = () => { g = c.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power', ...op }); if (!g) return false; const p = g.createProgram(), sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); g.attachShader(p, o); }; sh(g.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'); sh(g.FRAGMENT_SHADER, GLSL); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) return false; g.useProgram(p); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); const a = g.getAttribLocation(p, 'a'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0); U = {}; for (const k of 'RPTFEVLWSBCGD') U[k] = g.getUniformLocation(p, k); return true; };
  let ruim = false, t = tons(OURO); try { if (!liga()) return null; } catch { return null; } c.addEventListener('webglcontextlost', (v) => { v.preventDefault(); ruim = true; }); c.addEventListener('webglcontextrestored', () => { try { ruim = !liga(); } catch { ruim = true; } });
  return { get ruim() { return ruim; }, cor: (x) => { t = tons(x); }, pinta(n, o) { if (ruim) return false; if (c.width !== n || c.height !== n) c.width = c.height = n; g.viewport(0, 0, n, n); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.uniform2f(U.R, n, n); g.uniform2f(U.P, o.P[0], o.P[1]); for (const k of 'TFEVLWSB') g.uniform1f(U[k], o[k]); g.uniform3fv(U.C, t.corpo); g.uniform3fv(U.G, t.luz); g.uniform3fv(U.D, t.fundo); g.drawArrays(g.TRIANGLES, 0, 3); return true; } };
}
/** No Vertex, as cores já valem antes de a tela abrir. A abertura e os retratos leem daqui. */
const veste = (c) => { const x = css(c), s = document.documentElement.style; s.setProperty('--jv-cor', x.cor); s.setProperty('--jv-clara', x.clara); s.setProperty('--jv-escura', x.escura); s.setProperty('--jv-gira', x.gira); s.setProperty('--jv-forca', x.forca); };
let guardada = null; try { guardada = JSON.parse(localStorage.getItem('vortex.jarvis')); } catch { /* sem armazenamento */ } veste(guardada || OURO);
window.JarvisLuz = { veste, guardada, OURO, arruma, tons, css, motor, pintor };
})();
