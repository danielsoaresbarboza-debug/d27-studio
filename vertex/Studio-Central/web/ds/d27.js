/* O papel de parede é o Vertex inteiro. ?resumo=1 abre a versão resumida, recusada pelo Daniel em 29/12. */
{ const q = new URLSearchParams(location.search); if (q.has('fundo') && q.has('resumo') && location.pathname === '/') location.replace('/fundo-mesa.html' + location.search); }
/* D27 Design System — partes desenhadas: ícones, Anel 27, orbe. Sem dependências. */
(function (g) {
  const NS = 'http://www.w3.org/2000/svg';
  // Ícones próprios, 24 x 24, traço 1.6
  const I = {
    expediente: 'M4 20V9.5L12 4l8 5.5V20M9.5 20v-6h5v6', universo: 'M12 12m-3 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0M3.2 15.8c-1.4-2.6 1.4-6.8 6.2-9.4s9.8-2.6 11.3 0-1.4 6.8-6.2 9.4-9.8 2.6-11.3 0', conselho: 'M12 6m-2.6 0a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0-5.2 0M5.5 16m-2.6 0a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0-5.2 0M18.5 16m-2.6 0a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0-5.2 0M10 8.2 7 13.8M14 8.2l3 5.6M8.4 16h7.2',
    decisoes: 'M12 3l9 9-9 9-9-9zM8.7 12.2l2.3 2.3 4.4-4.8', missoes: 'M4 5h4v14H4zM10 5h4v9h-4zM16 5h4v6h-4z', memoria: 'M12 5.2C10.6 3.4 7.4 3.8 6.8 6.4 4.4 6.8 3.6 9.6 5 11.4c-1.6 1.7-.9 4.8 1.6 5.3.5 2.6 3.9 3.4 5.4 1.4zM12 5.2c1.4-1.8 4.6-1.4 5.2 1.2 2.4.4 3.2 3.2 1.8 5 1.6 1.7.9 4.8-1.6 5.3-.5 2.6-3.9 3.4-5.4 1.4', conteudo: 'M7 4h10v16H7zM4 7v10M20 7v10M10 14l2-2.4 1.4 1.5L15 11', ferramentas: 'M5 5h5.5v5.5H5zM13.5 5H19v5.5h-5.5zM5 13.5h5.5V19H5zM16.2 13.4v5.7M13.4 16.2h5.7',
    central: 'M12 8.2m-3.4 0a3.4 3.4 0 1 0 6.8 0a3.4 3.4 0 1 0-6.8 0M5 20c.5-4 3.3-6 7-6s6.500 2 7 6', ajustes: 'M4 7h9M17 7h3M15 7m-2 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0M4 17h3M11 17h9M9 17m-2 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0', mic: 'M12 4a2.6 2.6 0 0 1 2.600 2.600v4.800a2.600 2.600 0 0 1-5.200 0V6.600A2.600 2.600 0 0 1 12 4M6 11.500a6 6 0 0 0 12 0M12 17.500V20.500', enviar: 'M5 12h13M12.500 6.500 18 12l-5.500 5.500', busca: 'M10.500 10.500m-5.500 0a5.500 5.500 0 1 0 11 0a5.500 5.500 0 1 0-11 0M15 15l5 5', mais: 'M12 5v14M5 12h14', agenda: 'M4 6h16v14H4zM4 10.500h16M8.500 3.500v4M15.500 3.500v4', ideia: 'M9 17.500h6M10 20.500h4M12 3.500a6 6 0 0 0-3.500 10.900c.5.400.7.900.7 1.600h5.600c0-.7.2-1.200.7-1.600A6 6 0 0 0 12 3.500', roteiro: 'M5 5h14v10H5zM9 19h6M12 15v4M10.500 8v4l3.500-2z', doc: 'M7 3.500h7l4 4V20.500H7zM14 3.500v4h4M10 12h5M10 15.500h5', fechar: 'M6 6l12 12M18 6 6 18',
  };
  const icone = (n, t = 24) => `<svg class="d-ic" width="${t}" height="${t}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${I[n]}"/></svg>`;

  // Estados: forma + cor + nome. Mesma lista do D27 Visual.
  const E = {
    running: ['Em execução', '--d27-executando'], queued: ['Na fila', '--d27-fila'], reviewing: ['Em revisão', '--d27-revisao'], awaiting: ['Esperando você', '--d27-aguarda'], done: ['Concluída', '--d27-ok'], failed: ['Falhou', '--d27-falha'], off: ['Não conectado', '--d27-off'],
  };
  const F = { running: '<circle cx="8" cy="8" r="6"/><circle cx="8" cy="8" r="2.6" fill="currentColor" stroke="none"/>', queued: '<circle cx="8" cy="8" r="5.800" stroke-dasharray="3 2.700"/>', reviewing: '<path d="M3.400 11.600A5.800 5.800 0 0 1 8 2.200M12.600 4.400A5.800 5.800 0 0 1 8 13.800"/><circle cx="8" cy="8" r="1.700" fill="currentColor" stroke="none"/>', awaiting: '<path d="M8 1.600 14.400 8 8 14.400 1.600 8ZM8 5v3.400M8 10.900v.1"/>', done: '<circle cx="8" cy="8" r="6"/><path d="m5.300 8.200 1.900 1.900 3.600-4"/>', failed: '<circle cx="8" cy="8" r="6"/><path d="m6 6 4 4m0-4-4 4"/>', off: '<circle cx="8" cy="8" r="5.700" stroke-dasharray="1 2.400"/><path d="m3 13 10-10"/>' };
  const marca = (e, t = 16) => `<svg width="${t}" height="${t}" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round" style="color:var(${E[e][1]})" aria-hidden="true">${F[e]}</svg>`;
  const estado = (e, texto) => `<span class="d-estado">${marca(e)}${texto || E[e][0]}</span>`;

  /** Anel 27: 27 divisões, a assinatura do sistema. valor 0..1, ou null quando não há medida. */
  function anel(valor, { estado: e = 'running', t = 56, dentro = '' } = {}) {
    const n = 27, on = valor == null ? 0 : Math.round(valor * n); let s = '';
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 - Math.PI / 2, c = Math.cos(a), y = Math.sin(a), big = i % 9 === 0, r0 = big ? 21 : 22.500; s += `<line x1="${(28 + c * r0).toFixed(2)}" y1="${(28 + y * r0).toFixed(2)}" x2="${(28 + c * 26.500).toFixed(2)}" y2="${(28 + y * 26.500).toFixed(2)}" stroke="${i < on ? `var(${E[e][1]})` : 'rgba(170,205,218,.24)'}" stroke-width="${i < on ? 2.500 : 1.700}" stroke-linecap="round"/>`; }
    return `<svg class="d-anel" width="${t}" height="${t}" viewBox="0 0 56 56" role="img" aria-label="${valor == null ? 'Sem medida informada' : `${on} de 27 partes`}">${s}${dentro ? `<text x="28" y="29">${dentro}</text>` : `<g transform="translate(20 20)" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round" style="color:var(${E[e][1]})">${F[e]}</g>`}</svg>`;
  }

  /** Orbe de vidro. ligado=false mostra vidro apagado: nunca parece conectado sem estar. */
  const FS = `precision highp float;varying vec2 p;uniform float t,on,sel,sd;uniform vec3 c;
  float h(vec3 q){q=fract(q*.1031);q+=dot(q,q.zyx+31.32);return fract((q.x+q.y)*q.z);}
  float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
  float fb(vec3 q){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(q);q=q*2.03+9.1;a*=.5;}return s;}
  void main(){float r=length(p)/.74;vec3 o=vec3(0.);float al=0.;vec3 L=normalize(vec3(-.55,.72,.62));
   if(r<1.03){float z=sqrt(max(0.,1.-r*r));vec3 N=vec3(p/.74,z);float fr=pow(1.-z,3.);
    vec3 q=N*1.35+sd;float w=fb(q+vec3(0.,t*.1,t*.06));float a=0.,d=0.;vec3 col=vec3(0.);
    for(int i=0;i<7;i++){float k=float(i)/7.;vec3 s=vec3(p/.74*(1.-k*.12),z*(1.-2.*k));float f=fb(s*1.9+sd+w*1.7+vec3(t*.05,-t*.08,0.));float den=smoothstep(.5,.78,f)*smoothstep(1.,.35,length(s));col+=mix(c*.7,mix(c,vec3(1.),.55),smoothstep(.6,.82,f))*den*(1.-k*.55);}
    float lit=mix(.34,1.,on);o=c*.06+col*mix(.36,.72,on)*lit;o+=c*exp(-r*r*3.2)*.34*lit;
    o+=vec3(.05,.085,.1)*(.35+.65*N.y)*.7;o+=mix(vec3(.55,.72,.78),c,.55)*fr*(.42+.55*clamp(dot(N,L)*.5+.5,0.,1.))*mix(.6,1.15,on);
    vec3 H=normalize(L+vec3(0,0,1));o+=vec3(1.)*pow(max(dot(N,H),0.),90.)*.8;vec2 m=(p/.74-vec2(-.34,.5))*vec2(1.5,3.2);o+=vec3(.8,.93,1.)*smoothstep(1.,0.,length(m))*.17;
    o+=c*pow(max(dot(N,-L),0.),3.)*.5*mix(.7,1.,on);al=smoothstep(1.012,.985,r);o*=al;}
   float g=exp(-max(r-1.,0.)*5.5)*(1.-al)*smoothstep(1.,.8,length(p));o+=c*g*(.05+.17*on+.16*sel);gl_FragColor=vec4(o,max(al,max(o.r,max(o.g,o.b))));}`;
  let GL, cv, pr, U; const orbes = new Set();
  function pronto() {
    if (GL !== undefined) return GL; cv = document.createElement('canvas'); GL = cv.getContext('webgl', { premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: false }) || null; if (!GL) return null;
    const sh = (t, s) => { const x = GL.createShader(t); GL.shaderSource(x, s); GL.compileShader(x); return x; }; pr = GL.createProgram(); GL.attachShader(pr, sh(GL.VERTEX_SHADER, 'attribute vec2 a;varying vec2 p;void main(){p=a;gl_Position=vec4(a,0.,1.);}')); GL.attachShader(pr, sh(GL.FRAGMENT_SHADER, FS)); GL.linkProgram(pr); GL.useProgram(pr);
    GL.bindBuffer(GL.ARRAY_BUFFER, GL.createBuffer()); GL.bufferData(GL.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), GL.STATIC_DRAW); GL.enableVertexAttribArray(0); GL.bindAttribLocation(pr, 0, 'a'); GL.linkProgram(pr); GL.useProgram(pr); GL.vertexAttribPointer(0, 2, GL.FLOAT, false, 0, 0); U = {}; for (const k of ['t', 'on', 'sel', 'sd', 'c']) U[k] = GL.getUniformLocation(pr, k); return GL;
  }
  function pinta(e, t) { const G = pronto(); if (!G) return; const S = e._s; if (cv.width !== S) { cv.width = cv.height = S; } G.viewport(0, 0, S, S); G.clearColor(0, 0, 0, 0); G.clear(G.COLOR_BUFFER_BIT); const h = /^#([0-9a-f]{6})$/i.exec(e.getAttribute('cor') || '') ? parseInt(e.getAttribute('cor').slice(1), 16) : 0x9fb4bc; G.uniform3f(U.c, (h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255); G.uniform1f(U.t, t); G.uniform1f(U.on, e.hasAttribute('ligado') ? 1 : 0); G.uniform1f(U.sel, e.hasAttribute('escolhido') ? 1 : 0); G.uniform1f(U.sd, e._k); G.drawArrays(G.TRIANGLES, 0, 3); const c = e._c.getContext('2d'); c.clearRect(0, 0, S, S); c.drawImage(cv, 0, 0); }
  let raf = 0, ult = 0; const calmo = g.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: true };
  function laco(t) { raf = 0; if (!orbes.size) return; if (!document.hidden && t - ult > 40) { ult = t; orbes.forEach((e) => { if (e.hasAttribute('ligado')) pinta(e, t / 1000); }); } if (!calmo.matches && [...orbes].some((e) => e.hasAttribute('ligado'))) raf = requestAnimationFrame(laco); }
  if (g.customElements && !customElements.get('d27-orbe')) customElements.define('d27-orbe', class extends HTMLElement {
    static get observedAttributes() { return ['cor', 'ligado', 'escolhido']; }
    connectedCallback() { const t = +this.getAttribute('tamanho') || 120; this._k = [...(this.id || this.getAttribute('cor') || 'x')].reduce((a, x) => (a * 31 + x.charCodeAt(0)) % 997, 7) / 10; this._s = Math.round(t * Math.min(2, g.devicePixelRatio || 1)); this.style.cssText += `;display:block;width:${t}px;height:${t}px`; this._c = document.createElement('canvas'); this._c.width = this._c.height = this._s; this._c.style.cssText = 'width:100%;height:100%;display:block'; this.replaceChildren(this._c); this.setAttribute('aria-hidden', 'true'); orbes.add(this); pinta(this, 3); if (!raf) raf = requestAnimationFrame(laco); }
    disconnectedCallback() { orbes.delete(this); }
    attributeChangedCallback() { if (this._c) { pinta(this, 3); if (!raf) raf = requestAnimationFrame(laco); } }
  });
  g.D27 = { icone, estado, marca, anel, ESTADOS: E, ICONES: Object.keys(I) };
})(window);
