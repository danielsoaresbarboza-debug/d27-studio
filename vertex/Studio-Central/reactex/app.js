/* Reactex. Usa Mediabunny e @mediabunny/aac-encoder (MPL-2.0, github.com/Vanilagy/mediabunny) e picojs (MIT, github.com/nenadmarkus/picojs), em lib.js. */
(() => {
const { Entrada, FonteArquivo, FORMATOS, LeitorSom, LeitorQuadros, gravaImagem, gravaSom, ligaAac, AlvoMemoria, Saida, FormatoMp4, AlvoFluxo, FonteTela, FonteSom, ROSTOS } = window.RXLib;
let i;
const { DIVISAO, montaPlano, naFala } = window.RXPlano,
  LEG = window.RXLegenda,
  PROJ = window.RXProjetos;
function recorte(t, x, e, r, A = { x: 0.5, y: 0.5, z: 1 }) {
  let n = e / r,
    s = Math.max(1, A.z || 1),
    a = t,
    o = t / n;
  (o > x && ((o = x), (a = x * n)), (a /= s), (o /= s));
  let F = (c, f, l) => Math.max(0, Math.min(l - f, c * l - f / 2));
  return { x: F(A.x, a, t), y: F(A.y, o, x), w: a, h: o };
}
function enquadra(t, x, e, r, A) {
  if (!t) return { x: 0.5, y: r / A > 0.8 ? 0.42 : 0.5, z: 1 };
  let n = recorte(x, e, r, A),
    s = r / A > 0.8 ? 0.4 : 0.26,
    a = Math.max(1, Math.min(1.9, (s * n.h) / t.t)),
    o = n.h / a;
  return { x: t.x / x, y: (t.y + o * (r / A > 0.8 ? 0.1 : 0.13)) / e, z: a };
}
function luzDoRosto(t, x, e) {
  let r = recorte(t.w, t.h, x, e, t.foco),
    A = t.rosto;
  if (!A) return { x: 0.5, y: 0.42, r: 0.24 };
  let n = t.w / A.w0;
  return { x: (A.x * n - r.x) / r.w, y: (A.y * n - r.y) / r.h, r: Math.max(0.13, Math.min(0.34, ((A.t * n) / r.w) * 0.62)) };
}
var FORCAS = { natural: [0, 0, 0], nitido: [0.5, 0.16, 0.05], forte: [0.85, 0.3, 0.09] },
  VERTICE = `#version 300 es
in vec2 p;out vec2 uv;void main(){uv=p*.5+.5;gl_Position=vec4(p,0.,1.);}`,
  PINTA_IMAGEM = `#version 300 es
precision highp float;in vec2 uv;out vec4 o;uniform sampler2D t;uniform vec4 r;uniform vec2 tam;uniform float escuro,lod;
vec3 g(vec2 q){return textureLod(t,clamp(q,r.xy+.5/tam,r.xy+r.zw-.5/tam),lod).rgb;}
void main(){vec2 q=r.xy+vec2(uv.x,1.-uv.y)*r.zw;if(escuro>0.){o=vec4(textureLod(t,q,5.5).rgb*escuro,1.);return;}
vec2 s=q*tam,c=floor(s-.5)+.5,f=s-c;vec2 a=f*(-.5+f*(1.-.5*f)),b=1.+f*f*(-2.5+1.5*f),d=f*(.5+f*(2.-1.5*f)),e=f*f*(-.5+.5*f),m=b+d,k=c+d/m;
vec2 x0=(c-1.)/tam,x1=k/tam,x3=(c+2.)/tam;vec3 z=g(vec2(x1.x,x0.y))*m.x*a.y+g(vec2(x0.x,x1.y))*a.x*m.y+g(x1)*m.x*m.y+g(vec2(x3.x,x1.y))*e.x*m.y+g(vec2(x1.x,x3.y))*m.x*e.y;
float w=m.x*a.y+a.x*m.y+m.x*m.y+e.x*m.y+m.x*e.y;o=vec4(clamp(z/w,0.,1.),1.);}`,
  PINTA_FINAL = `#version 300 es
precision highp float;in vec2 uv;out vec4 o;uniform sampler2D t;uniform vec2 px;uniform vec3 cima,baixo;uniform float corte,passo,cor;uniform vec3 luz;
float L(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
// luz no rosto e fundo mais escuro, sombra fria e luz quente, sem mexer no vídeo comentado
vec3 cinema(vec3 c,vec2 q){vec2 d=(q-luz.xy)*vec2(1.,px.x/px.y);float r=length(d*vec2(1.,.82))/luz.z;float f=mix(1.,.5,smoothstep(.8,2.9,r));vec3 x=c*mix(1.,f,cor);float l=L(x);
x=mix(x,x*x*(3.-2.*x),.34*cor*(1.-.8*smoothstep(.45,.8,l)));x+=cor*(vec3(-.026,.006,.022)*(1.-smoothstep(0.,.5,l))*smoothstep(0.,.08,l)+vec3(.009,.001,-.007)*smoothstep(.4,.85,l)*(1.-smoothstep(.9,1.,l)));l=L(x);
return clamp(mix(vec3(l),x,1.+.13*cor),0.,1.);}
void main(){vec2 q=uv;bool c=q.y>1.-corte;vec3 k=c?cima:baixo;float y0=c?1.-corte:0.,y1=c?1.:1.-corte;vec2 lo=vec2(0.,y0)+px*.5,hi=vec2(1.,y1)-px*.5,d=px*passo;
#define G(x,y) texture(t,clamp(q+vec2(x,y)*d,lo,hi)).rgb
vec3 e=G(0.,0.);if(k.x<=0.){o=vec4(cor>0.&&!c?cinema(e,q):e,1.);return;}
vec3 a=G(0.,1.),b=G(0.,-1.),l=G(-1.,0.),r=G(1.,0.);float ma=max(L(e),max(max(L(a),L(b)),max(L(l),L(r)))),mi=min(L(e),min(min(L(a),L(b)),min(L(l),L(r))));
float w=sqrt(clamp(min(mi,1.-ma)/max(ma,.001),0.,1.))*mix(-.125,-.2,k.x)*k.x;
// chapado (pele lisa, parede, chiado) quase não recebe
w*=smoothstep(.006,.035,ma-mi);
vec3 n=(e+(a+b+l+r)*w)/(1.+4.*w);
vec3 m=vec3(0.);for(int i=0;i<8;i++){float g=float(i)*.785398;m+=texture(t,clamp(q+vec2(cos(g),sin(g))*px*passo*14.,lo,hi)).rgb;}
float lu=L(n),di=clamp(lu-L(m)*.125,-.12,.12);float cl=lu+di*k.y*(1.-abs(2.*lu-1.));cl=mix(cl,cl*cl*(3.-2.*cl),k.z*2.);
vec3 s=n*(cl/max(lu,.001));s=mix(vec3(L(s)),s,1.+k.z*1.4);o=vec4(clamp(s,0.,1.),1.);if(cor>0.&&!c)o.rgb=cinema(o.rgb,q);}`;
var PINTA_LEGENDA = `#version 300 es
precision highp float;in vec2 uv;out vec4 o;uniform sampler2D t;void main(){o=texture(t,vec2(uv.x,1.-uv.y));}`;
function criaTela(t) {
  let x = t.getContext('webgl2', { alpha: false, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  if (!x) throw Error('Este aparelho não tem o recurso de vídeo necessário (WebGL 2).');
  let e = (d) => {
      let v = x.createProgram();
      for (let [u, h] of [
        [x.VERTEX_SHADER, VERTICE],
        [x.FRAGMENT_SHADER, d],
      ]) {
        let m = x.createShader(u);
        if ((x.shaderSource(m, h), x.compileShader(m), !x.getShaderParameter(m, x.COMPILE_STATUS))) throw Error(x.getShaderInfoLog(m));
        x.attachShader(v, m);
      }
      return (x.bindAttribLocation(v, 0, 'p'), x.linkProgram(v), { p: v, u: (u) => x.getUniformLocation(v, u) });
    },
    r = e(PINTA_IMAGEM),
    A = e(PINTA_FINAL),
    pLeg = e(PINTA_LEGENDA),
    n = x.createBuffer();
  (x.bindBuffer(x.ARRAY_BUFFER, n),
    x.bufferData(x.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), x.STATIC_DRAW),
    x.enableVertexAttribArray(0),
    x.vertexAttribPointer(0, 2, x.FLOAT, false, 0, 0));
  let s = () => {
      let d = x.createTexture();
      x.bindTexture(x.TEXTURE_2D, d);
      for (let [v, u] of [
        [x.TEXTURE_MIN_FILTER, x.LINEAR_MIPMAP_LINEAR],
        [x.TEXTURE_MAG_FILTER, x.LINEAR],
        [x.TEXTURE_WRAP_S, x.CLAMP_TO_EDGE],
        [x.TEXTURE_WRAP_T, x.CLAMP_TO_EDGE],
      ])
        x.texParameteri(x.TEXTURE_2D, v, u);
      return d;
    },
    a = [s(), s()],
    o = s(),
    tLeg = s(),
    legFeita = '',
    F = x.createFramebuffer(),
    c = 0,
    f = 0,
    l = (d, v, u, h, m, E, b, p) => {
      (x.bindTexture(x.TEXTURE_2D, a[d]),
        x.texImage2D(x.TEXTURE_2D, 0, x.RGBA, x.RGBA, x.UNSIGNED_BYTE, v),
        x.generateMipmap(x.TEXTURE_2D),
        x.uniform2f(r.u('tam'), u, h));
      let C = (j, D, g, k, w, T) => {
        (x.viewport(D, t.height - g - w, k, w),
          x.uniform4f(r.u('r'), j.x / u, j.y / h, j.w / u, j.h / h),
          x.uniform1f(r.u('escuro'), T),
          x.uniform1f(r.u('lod'), Math.max(0, Math.log2(j.w / k) - 0.35)),
          x.drawArrays(x.TRIANGLES, 0, 3));
      };
      if ((C(recorte(u, h, t.width, b, p ? void 0 : m), 0, E, t.width, b, p ? 0.45 : 0), p)) {
        let j = Math.min(t.width / u, b / h),
          D = Math.round(u * j),
          g = Math.round(h * j);
        C({ x: 0, y: 0, w: u, h }, Math.round((t.width - D) / 2), E + Math.round((b - g) / 2), D, g, 0);
      }
    };
  return {
    gl: x,
    cv: t,
    desenha({ eu: d, mat: v, corte: u, forca: h = FORCAS.natural, cor: m = 0, sem: E, leg = null }) {
      (c !== t.width || f !== t.height) &&
        ((c = t.width),
        (f = t.height),
        x.bindTexture(x.TEXTURE_2D, o),
        x.texParameteri(x.TEXTURE_2D, x.TEXTURE_MIN_FILTER, x.LINEAR),
        x.texImage2D(x.TEXTURE_2D, 0, x.RGBA8, c, f, 0, x.RGBA, x.UNSIGNED_BYTE, null),
        x.bindFramebuffer(x.FRAMEBUFFER, F),
        x.framebufferTexture2D(x.FRAMEBUFFER, x.COLOR_ATTACHMENT0, x.TEXTURE_2D, o, 0));
      let b = u >= 1 ? f : Math.round((f * u) / 2) * 2;
      (x.bindFramebuffer(x.FRAMEBUFFER, F),
        x.viewport(0, 0, c, f),
        x.clearColor(0, 0, 0, 1),
        x.clear(x.COLOR_BUFFER_BIT),
        x.useProgram(r.p),
        v && b && l(1, v.im, v.w, v.h, v.foco, 0, b, v.inteiro),
        d && b < f && l(0, d.im, d.w, d.h, d.foco, b, f - b),
        x.bindFramebuffer(x.FRAMEBUFFER, null),
        x.viewport(0, 0, c, f),
        x.useProgram(A.p),
        x.bindTexture(x.TEXTURE_2D, o));
      let p = E ? [0, 0, 0] : h;
      (x.uniform2f(A.u('px'), 1 / c, 1 / f), x.uniform1f(A.u('passo'), Math.max(1, c / 1440)), x.uniform1f(A.u('corte'), b / f));
      {
        let C = d && b < f ? luzDoRosto(d, t.width, f - b) : { x: 0.5, y: 0.4, r: 0.2 };
        (x.uniform3f(A.u('luz'), C.x, ((1 - C.y) * (f - b)) / f, C.r), x.uniform1f(A.u('cor'), E ? 0 : m));
      }
      (x.uniform3f(A.u('baixo'), ...p), x.uniform3f(A.u('cima'), p[0] * 0.7, p[1] * 0.5, p[2] * 0.5), x.drawArrays(x.TRIANGLES, 0, 3));
      if (leg) {
        x.useProgram(pLeg.p);
        x.bindTexture(x.TEXTURE_2D, tLeg);
        if (legFeita !== leg.chave) {
          x.pixelStorei(x.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
          x.texParameteri(x.TEXTURE_2D, x.TEXTURE_MIN_FILTER, x.LINEAR);
          x.texImage2D(x.TEXTURE_2D, 0, x.RGBA, x.RGBA, x.UNSIGNED_BYTE, leg.im);
          x.pixelStorei(x.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
          legFeita = leg.chave;
        }
        x.enable(x.BLEND);
        x.blendFunc(x.ONE, x.ONE_MINUS_SRC_ALPHA);
        x.viewport(0, f - leg.y - leg.h, leg.w, leg.h);
        x.drawArrays(x.TRIANGLES, 0, 3);
        x.disable(x.BLEND);
      }
    },
  };
}
var NIVEIS = {
    nao: null,
    leve: { pausa: 0.75, antes: 0.16, depois: 0.24 },
    normal: { pausa: 0.42, antes: 0.1, depois: 0.16 },
    forte: { pausa: 0.26, antes: 0.06, depois: 0.1 },
  },
  PASSO_SOM = 0.01;
function volumes(t, x) {
  let e = Math.round(x * PASSO_SOM),
    r = Math.floor(t.length / e),
    A = new Float32Array(r);
  for (let n = 0; n < r; n++) {
    let s = 0;
    for (let a = n * e, o = a + e; a < o; a++) s += t[a] * t[a];
    A[n] = 10 * Math.log10(s / e + 1e-10);
  }
  return A;
}
var percentil = (t, x) => {
  let e = Float32Array.from(t).sort();
  return e.length ? e[Math.min(e.length - 1, Math.floor(x * e.length))] : -100;
};
function limiar(t) {
  let x = percentil(t, 0.06),
    e = percentil(t, 0.9);
  return e - x < 9 ? null : Math.max(x + 5, Math.min(e - 12, x + (e - x) * 0.42));
}
function achaFala(t, x, e) {
  let r = NIVEIS[e];
  if (!r) return [{ a: 0, b: x }];
  let A = limiar(t);
  if (A == null) return [{ a: 0, b: x }];
  let n = t.length,
    s = new Uint8Array(n),
    a = 0,
    o = false;
  for (let f = 0; f < n; f++) {
    let l = 0,
      d = 0;
    for (let v = Math.max(0, f - 2); v <= Math.min(n - 1, f + 2); v++) ((l += t[v]), d++);
    ((a = l / d), (o = o ? a > A - 4 : a > A), (s[f] = o));
  }
  let F = [];
  for (let f = 0; f < n;) {
    if (!s[f]) {
      f++;
      continue;
    }
    let l = f;
    for (; l < n && s[l];) l++;
    (F.push({ a: f * PASSO_SOM, b: l * PASSO_SOM }), (f = l));
  }
  let c = (f, l) =>
    f.reduce((d, v) => {
      let u = d.at(-1);
      return (u && v.a - u.b < l ? (u.b = Math.max(u.b, v.b)) : d.push({ ...v }), d);
    }, []);
  return (
    (F = c(F, 0.12).filter((f) => f.b - f.a >= 0.09)),
    (F = c(F, r.pausa)),
    F.length
      ? c(
          F.map((f) => ({ a: Math.max(0, f.a - r.antes), b: Math.min(x, f.b + r.depois) })),
          0.04,
        )
      : [{ a: 0, b: x }]
  );
}
function achaCortes(t, x) {
  let e = [],
    r = 0;
  for (let A of t) (A.a - r > 0.02 && e.push({ a: r, b: A.a }), (r = A.b));
  return (x - r > 0.02 && e.push({ a: r, b: x }), e);
}
function trechosQueFicam(t, x) {
  let e = [],
    r = 0;
  for (let A of t) A.fica || (A.a > r && e.push({ a: r, b: A.a }), (r = A.b));
  return (x > r && e.push({ a: r, b: x }), e.length ? e : [{ a: 0, b: x }]);
}
function ganhoIdeal(t) {
  let x = limiar(t) ?? -60,
    e = 0,
    r = 0;
  for (let n of t) n > x && ((e += 10 ** (n / 10)), r++);
  if (!r) return 1;
  let A = -17 - 10 * Math.log10(e / r);
  return 10 ** (Math.max(-6, Math.min(14, A)) / 20);
}
var limita = (t) => {
  let x = Math.abs(t);
  return x < 0.8 ? t : Math.sign(t) * (0.8 + 0.19 * Math.tanh((x - 0.8) / 0.19));
};

var pico = {};
pico.unpack_cascade = function (t) {
  let x = new DataView(new ArrayBuffer(4)),
    e = 8;
  (x.setUint8(0, t[e + 0]), x.setUint8(1, t[e + 1]), x.setUint8(2, t[e + 2]), x.setUint8(3, t[e + 3]));
  let r = x.getInt32(0, true);
  ((e = e + 4), x.setUint8(0, t[e + 0]), x.setUint8(1, t[e + 1]), x.setUint8(2, t[e + 2]), x.setUint8(3, t[e + 3]));
  let A = x.getInt32(0, true);
  e = e + 4;
  let n = [],
    s = [],
    a = [];
  for (let l = 0; l < A; ++l) {
    (Array.prototype.push.apply(n, [0, 0, 0, 0]), Array.prototype.push.apply(n, t.slice(e, e + 4 * Math.pow(2, r) - 4)), (e = e + 4 * Math.pow(2, r) - 4));
    for (let d = 0; d < Math.pow(2, r); ++d)
      (x.setUint8(0, t[e + 0]), x.setUint8(1, t[e + 1]), x.setUint8(2, t[e + 2]), x.setUint8(3, t[e + 3]), s.push(x.getFloat32(0, true)), (e = e + 4));
    (x.setUint8(0, t[e + 0]), x.setUint8(1, t[e + 1]), x.setUint8(2, t[e + 2]), x.setUint8(3, t[e + 3]), a.push(x.getFloat32(0, true)), (e = e + 4));
  }
  let o = new Int8Array(n),
    F = new Float32Array(s),
    c = new Float32Array(a);
  function f(l, d, v, u, h) {
    ((l = 256 * l), (d = 256 * d));
    let m = 0,
      E = 0,
      b = Math.pow(2, r) >> 0;
    for (let p = 0; p < A; ++p) {
      let C = 1;
      for (let j = 0; j < r; ++j)
        C =
          2 * C +
          (u[((l + o[m + 4 * C + 0] * v) >> 8) * h + ((d + o[m + 4 * C + 1] * v) >> 8)] <=
            u[((l + o[m + 4 * C + 2] * v) >> 8) * h + ((d + o[m + 4 * C + 3] * v) >> 8)]);
      if (((E = E + F[b * p + C - b]), E <= c[p])) return -1;
      m += 4 * b;
    }
    return E - c[A - 1];
  }
  return f;
};
pico.run_cascade = function (t, x, e) {
  let r = t.pixels,
    A = t.nrows,
    n = t.ncols,
    s = t.ldim,
    a = e.shiftfactor,
    o = e.minsize,
    F = e.maxsize,
    c = e.scalefactor,
    f = o,
    l = [];
  for (; f <= F;) {
    let d = Math.max(a * f, 1) >> 0,
      v = (f / 2 + 1) >> 0;
    for (let u = v; u <= A - v; u += d)
      for (let h = v; h <= n - v; h += d) {
        let m = x(u, h, f, r, s);
        m > 0 && l.push([u, h, f, m]);
      }
    f = f * c;
  }
  return l;
};
pico.cluster_detections = function (t, x) {
  t = t.sort(function (n, s) {
    return s[3] - n[3];
  });
  function e(n, s) {
    let a = n[0],
      o = n[1],
      F = n[2],
      c = s[0],
      f = s[1],
      l = s[2],
      d = Math.max(0, Math.min(a + F / 2, c + l / 2) - Math.max(a - F / 2, c - l / 2)),
      v = Math.max(0, Math.min(o + F / 2, f + l / 2) - Math.max(o - F / 2, f - l / 2));
    return (d * v) / (F * F + l * l - d * v);
  }
  let r = new Array(t.length).fill(0),
    A = [];
  for (let n = 0; n < t.length; ++n)
    if (r[n] == 0) {
      let s = 0,
        a = 0,
        o = 0,
        F = 0,
        c = 0;
      for (let f = n; f < t.length; ++f)
        e(t[n], t[f]) > x && ((r[f] = 1), (s = s + t[f][0]), (a = a + t[f][1]), (o = o + t[f][2]), (F = F + t[f][3]), (c = c + 1));
      A.push([s / c, a / c, o / c, F]);
    }
  return A;
};
pico.instantiate_detection_memory = function (t) {
  let x = 0,
    e = [];
  for (let A = 0; A < t; ++A) e.push([]);
  function r(A) {
    for (e[x] = A, x = (x + 1) % e.length, A = [], i = 0; i < e.length; ++i) A = A.concat(e[i]);
    return A;
  }
  return r;
};
var cascata = null;
function achaRosto(t, x, e) {
  cascata ||= pico.unpack_cascade(new Int8Array(ROSTOS.buffer, ROSTOS.byteOffset, ROSTOS.byteLength));
  let r = 480 / Math.max(x, e),
    A = Math.round(x * r),
    n = Math.round(e * r),
    s = new OffscreenCanvas(A, n),
    a = s.getContext('2d', { willReadFrequently: true });
  a.drawImage(t, 0, 0, A, n);
  let o = a.getImageData(0, 0, A, n).data,
    F = new Uint8Array(A * n);
  for (let f = 0; f < F.length; f++) F[f] = (2 * o[4 * f] + 7 * o[4 * f + 1] + o[4 * f + 2]) / 10;
  let c = pico
    .cluster_detections(
      pico.run_cascade({ pixels: F, nrows: n, ncols: A, ldim: A }, cascata, {
        shiftfactor: 0.1,
        minsize: Math.round(Math.min(A, n) * 0.1),
        maxsize: Math.max(A, n),
        scalefactor: 1.1,
      }),
      0.2,
    )
    .filter((f) => f[3] > 22)
    .sort((f, l) => l[3] * l[2] - f[3] * f[2])[0];
  return c ? { x: c[1] / r, y: c[0] / r, t: c[2] / r, q: c[3] } : null;
}
var mediana = (t) => t.sort((x, e) => x - e)[t.length >> 1],
  rostoMedio = (t) => {
    let x = t.filter(Boolean);
    return x.length >= Math.max(1, t.length * 0.3) ? { x: mediana(x.map((e) => e.x)), y: mediana(x.map((e) => e.y)), t: mediana(x.map((e) => e.t)) } : null;
  };
var TAXA = 48e3,
  LADO_MAX = 3840,
  TAMANHOS = { 1080: [1080, 1920], '2k': [1440, 2560], '4k': [2160, 3840] },
  respira = () => new Promise((t) => setTimeout(t));
async function abreVideo(t) {
  let x = new Entrada({ source: new FonteArquivo(t), formats: FORMATOS }),
    e = await x.getPrimaryVideoTrack(),
    r = await x.getPrimaryAudioTrack();
  if (!e) throw Error('Não achei imagem neste arquivo.');
  if (!(await e.canDecode())) throw Error('Este aparelho não consegue ler o formato deste vídeo' + (e.codec ? ` (${e.codec.toUpperCase()})` : '') + '.');
  let A = await x.computeDuration(),
    n = await e.computePacketStats(120),
    s = e.displayWidth,
    a = e.displayHeight,
    o = Math.min(1, LADO_MAX / Math.max(s, a)),
    F = false;
  try {
    F = await e.hasHighDynamicRange();
  } catch {}
  return { inp: x, v: e, a: r, dur: A, fps: n.averagePacketRate || 30, w: Math.round(s * o), h: Math.round(a * o), w0: s, h0: a, hdr: F, codec: e.codec };
}
async function leSom(t, x, e = 1 / 0) {
  let r = Math.min(t.dur, e),
    A = Math.ceil(r * TAXA) + 1,
    n = new Float32Array(A),
    s = new Float32Array(A);
  if (!t.a || !(await t.a.canDecode())) return null;
  let a = 0;
  for await (let { buffer: o, timestamp: F } of new LeitorSom(t.a).buffers(0, r)) {
    let c = o.getChannelData(0),
      f = o.numberOfChannels > 1 ? o.getChannelData(1) : c,
      l = o.sampleRate / TAXA,
      d = Math.round(F * TAXA),
      v = Math.floor(o.length / l);
    for (let u = 0; u < v; u++) {
      let h = d + u;
      if (h < 0 || h >= A) continue;
      let m = u * l,
        E = m | 0,
        b = m - E,
        p = Math.min(o.length - 1, E + 1);
      ((n[h] = c[E] + (c[p] - c[E]) * b), (s[h] = f[E] + (f[p] - f[E]) * b));
    }
    F - a > 2 && ((a = F), x?.(F / r), await respira());
  }
  return { E: n, D: s, taxa: TAXA };
}
var mono = (t) => {
  let x = new Float32Array(t.E.length);
  for (let e = 0; e < x.length; e++) x[e] = (t.E[e] + t.D[e]) / 2;
  return x;
};
async function procuraRosto(t, x = 7, e) {
  let r = new OffscreenCanvas(t.w, t.h),
    A = r.getContext('2d'),
    n = [],
    s = e || Array.from({ length: x }, (a, o) => (t.dur * (o + 0.5)) / x);
  for await (let a of new LeitorQuadros(t.v).samplesAtTimestamps(s))
    a && (a.draw(A, 0, 0, t.w, t.h), a.close(), n.push(achaRosto(r, t.w, t.h)), await respira());
  return rostoMedio(n);
}
function misturaSom(t, x, e, r, { sons: A = [], fundo: n = 0 }) {
  let s = Math.ceil(t.dur * TAXA),
    a = new Float32Array(s),
    o = new Float32Array(s),
    F = Math.round(0.006 * TAXA),
    c = (f, l, d, v, u) => {
      let h = Math.round(l * TAXA),
        m = Math.min(Math.round((d - l) * TAXA), f.E.length - h),
        E = Math.round(v * TAXA);
      for (let b = 0; b < m && E + b < s; b++) {
        let p = u * Math.min(1, (b + 1) / F, (m - b) / F);
        ((a[E + b] += f.E[h + b] * p), (o[E + b] += f.D[h + b] * p));
      }
    };
  if ((t.ini && A[0] && c(A[0], t.em(0).mat.s, t.em(0).mat.s + t.ini, 0, A[0].g || 1), x)) for (let f of t.fala) c(x, f.a, f.b, t.ini + f.t, e);
  if (n) {
    let f = null,
      l = (v) => {
        f && A[f.i] && c(A[f.i], f.s, f.s + (v - f.t), f.t, n * (A[f.i].g || 1));
      },
      d = 0.05;
    for (let v = t.ini; v < t.dur; v += d) {
      let u = t.em(v).mat;
      (f && (!u || u.i !== f.i || Math.abs(u.s - (f.s + v - f.t)) > 0.08) && (l(v), (f = null)), u && !f && (f = { i: u.i, s: u.s, t: v }));
    }
    l(t.dur);
  }
  for (let f = 0; f < s; f++) ((a[f] = limita(a[f])), (o[f] = limita(o[f])));
  return { E: a, D: o };
}
var taxaBits = (t, x, e, r) => Math.round(Math.max(16e6, t * x * Math.min(60, e) ** 0.75 * (r === 'hevc' ? 0.52 : 0.74)) / 1e6) * 1e6;
async function escolheCodec(t, x, e, r) {
  let A = r === 'hevc' ? ['hevc', 'avc'] : ['avc', 'hevc'];
  for (let n of A) if (await gravaImagem(n, { width: t, height: x, bitrate: taxaBits(t, x, e, n) })) return n;
  return null;
}
async function geraVideo({
  eu: t,
  itens: x,
  conf: e,
  som: r,
  sons: A,
  g: n,
  tam: s = '2k',
  forca: a,
  cor: o = 0,
  quadros: F = 0,
  prefere: c,
  saida: f,
  anda: l,
  parou: d,
  legenda = null,
}) {
  const desenhaLeg = LEG.desenhista();
  let v = montaPlano({ ...e, itens: x }),
    [u, h] = TAMANHOS[s],
    m =
      F ||
      Math.min(
        60,
        [24, 25, 30, 50, 60].reduce((X, i0) => (Math.abs(i0 - t.fps) < Math.abs(X - t.fps) ? i0 : X)),
      ),
    E = await escolheCodec(u, h, m, c);
  if ((!E && s !== '1080' && (([u, h] = TAMANHOS[1080]), (E = await escolheCodec(u, h, m, c))), !E))
    throw Error('Este aparelho não consegue gravar vídeo por aqui.');
  let b = await gravaSom('aac', { numberOfChannels: 2, sampleRate: TAXA, bitrate: 256e3 });
  b || (ligaAac(), (b = await gravaSom('aac', { numberOfChannels: 2, sampleRate: TAXA, bitrate: 256e3 })));
  let p = new OffscreenCanvas(u, h),
    C = criaTela(p),
    j = Math.floor(v.dur * m),
    D = Array.from({ length: j }, (X, i0) => v.em((i0 + 0.001) / m)),
    g = taxaBits(u, h, m, E),
    k = !f && new AlvoMemoria(),
    w = new Saida({
      format: new FormatoMp4({ fastStart: false }),
      target: k || new AlvoFluxo(new WritableStream({ write: (X) => f.escreve(X.data, X.position) }), { chunked: true, chunkSize: 4 << 20 }),
    }),
    T = new FonteTela(p, { codec: E, bitrate: g, keyFrameInterval: 1, latencyMode: 'quality', hardwareAcceleration: 'no-preference' }),
    P = new FonteSom({ codec: b ? 'aac' : 'opus', bitrate: 256e3 });
  (w.addVideoTrack(T, { frameRate: m }), w.addAudioTrack(P));
  let M = (X, i0) => {
      let r0 = new OffscreenCanvas(X.w, X.h),
        l0 = r0.getContext('2d', { alpha: false }),
        w0 = new LeitorQuadros(X.v).samplesAtTimestamps(i0),
        D0 = -1,
        mr = false;
      return {
        fim: () => w0.return?.(),
        async pega() {
          let { value: Cr } = await w0.next();
          return (Cr && (Cr.timestamp !== D0 && (Cr.draw(l0, 0, 0, X.w, X.h), (D0 = Cr.timestamp), (mr = true)), Cr.close()), mr ? r0 : null);
        },
      };
    },
    O = M(
      t,
      D.filter((X) => X.eu != null).map((X) => X.eu),
    ),
    K = x.map((X, i0) => {
      let r0 = D.filter((l0) => l0.mat?.i === i0).map((l0) => Math.min(l0.mat.s, Math.max(0, X.dur - 0.02)));
      return X.tipo === 'video' && r0.length ? M(X.m, r0) : null;
    }),
    V = misturaSom(v, r, n, x, { sons: A, fundo: e.fundo }),
    U = 0,
    F0 = async (X) => {
      let i0 = Math.min(V.E.length, Math.ceil(X * TAXA));
      for (; U < i0;) {
        let r0 = Math.min(TAXA, i0 - U),
          l0 = new AudioBuffer({ length: r0, numberOfChannels: 2, sampleRate: TAXA });
        (l0.copyToChannel(V.E.subarray(U, U + r0), 0), l0.copyToChannel(V.D.subarray(U, U + r0), 1), await P.add(l0), (U += r0));
      }
    };
  try {
    await w.start();
    let X = performance.now();
    for (let i0 = 0; i0 < j; i0++) {
      if (d?.()) throw Object.assign(Error('Cancelado.'), { cancelou: true });
      let r0 = D[i0],
        l0 = null,
        w0 = null;
      if (r0.eu != null) {
        let D0 = await O.pega();
        D0 && (l0 = { im: D0, w: t.w, h: t.h, foco: r0.corte ? t.foco : t.focoCheia, rosto: t.rosto });
      }
      if (r0.mat) {
        let D0 = x[r0.mat.i],
          mr = D0.tipo === 'foto' ? D0.im : await K[r0.mat.i].pega();
        mr && (w0 = { im: mr, w: D0.w, h: D0.h, foco: D0.foco, inteiro: D0.inteiro });
      }
      if (
        (C.desenha({ eu: l0, mat: w0, corte: r0.corte, forca: a, cor: o, leg: legenda && desenhaLeg(legenda.frases, r0.eu, { ...legenda.estilo, w: u, h, corte: r0.corte }) }), i0 % m === 0 && (await F0(i0 / m + 1)), await T.add(i0 / m, 1 / m), i0 % 6 === 0)
      ) {
        let D0 = (i0 + 1) / j;
        (l?.(D0, ((performance.now() - X) / 1e3 / D0) * (1 - D0)), i0 % 30 === 0 && (await respira()));
      }
    }
    (await F0(v.dur), await w.finalize(), l?.(1, 0));
  } catch (X) {
    try {
      await w.cancel();
    } catch {}
    throw X;
  } finally {
    (O.fim(), K.forEach((X) => X?.fim()), C.gl.getExtension('WEBGL_lose_context')?.loseContext());
  }
  return { blob: k ? new Blob([k.buffer], { type: 'video/mp4' }) : null, w: u, h, fps: m, cod: E, bits: g, dur: v.dur, aac: b };
}
var $ = (t) => document.querySelector(t),
  Nativo = window.Nativo,
  esc = (t) => String(t).replace(/[&<>"]/g, (x) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[x]),
  PADRAO = { formato: 'maior', acaba: 'segue', nivel: 'normal', forca: 'nitido', fundo: 0, abre: 0, tam: '2k', cor: 'natural', quadros: 0, legenda: 'nao', legLugar: 'meio', legTam: 'normal' },
  conf = { ...PADRAO };
try {
  conf = { ...PADRAO, ...JSON.parse(localStorage.getItem('reactex') || '{}') };
} catch {}
var guardaConf = () => {
    try {
      localStorage.setItem('reactex', JSON.stringify(conf));
    } catch {}
  },
  meu = null,
  itens = [],
  somMeu = null,
  sonsItens = [],
  volMeu = null,
  cortes = [],
  ganhoMeu = 1,
  plano = null,
  tela = null,
  agora = 0,
  tocando = false,
  semEfeito = false,
  vezAbre = 0,
  ocupado = false,
  vMeu = $('#vEu'),
  cv = $('#cv'),
  avisa = (t, x) => {
    (($('#anda').textContent = t), $('#anda').classList.toggle('erro', !!x));
  },
  mmss = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`,
  segs = (t) => (t >= 10 ? Math.round(t) + ' s' : t.toFixed(1).replace('.', ',') + ' s'),
  areaMinha = (t) => [1440, 2560 * (1 - t)],
  confPlano = () => ({
    trechos: trechosQueFicam(cortes, meu.dur),
    formato: itens.length ? conf.formato : 'cheia',
    abre: conf.abre,
    acaba: conf.acaba,
    fundo: conf.fundo,
  });
function refaz() {
  if (!meu) return;
  ((plano = montaPlano({ ...confPlano(), itens: itens })),
    (agora = Math.min(agora, Math.max(0, plano.dur - 0.05))),
    ($('#dur').textContent = `Vídeo pronto: ${mmss(plano.dur)}`));
  let t = cortes.filter((e) => !e.fica),
    x = t.reduce((e, r) => e + r.b - r.a, 0);
  (($('#corta').textContent = t.length ? `${t.length} ${t.length > 1 ? 'cortes' : 'corte'}, ${segs(x)} a menos` : 'Sem cortes'), pintaOnda(), acorda());
}
function refazCortes() {
  cortes = volMeu ? achaCortes(achaFala(volMeu, meu.dur, conf.nivel), meu.dur) : [];
}
function reenquadra(t, x, e) {
  let r = DIVISAO[conf.formato] || 0.46;
  (e || !t.mexeu) && ((t.foco = enquadra(x, t.w, t.h, ...areaMinha(r))), (t.focoCheia = enquadra(x, t.w, t.h, 1440, 2560)));
}
async function abreMeu(t, salvo) {
  let x = ++vezAbre;
  ((ocupado = true), botaoGera());
  try {
    avisa('Abrindo a sua gravação…');
    let e = await abreVideo(t);
    if (e.dur > 900) throw Error('Este vídeo passa de 15 minutos. O Reactex é para vídeos curtos.');
    avisa('Ouvindo a sua fala…');
    let r = await leSom(e, (n) => avisa(`Ouvindo a sua fala… ${Math.round(n * 100)}%`));
    if (x !== vezAbre) return;
    avisa('Procurando o seu rosto…');
    let A = await procuraRosto(e).catch(() => null);
    ((meu = e),
      (meu.nome = t.name),
      (meu.rosto = A && { ...A, w0: e.w }),
      (somMeu = r),
      (volMeu = r && volumes(mono(r), r.taxa)),
      (ganhoMeu = volMeu ? ganhoIdeal(volMeu) : 1),
      reenquadra(meu, meu.rosto, true),
      (meu.mexeu = false),
      refazCortes(),
      (meu.arquivo = t),
      (legenda = null),
      vMeu.src && URL.revokeObjectURL(vMeu.src),
      (vMeu.src = URL.createObjectURL(t)),
      (vMeu.volume = 1),
      (agora = 0),
      $('#sEu').classList.add('tem'),
      ($('#sEu span').textContent = t.name),
      avisa(
        [
          !r && 'O vídeo está sem som, então não há silêncio para cortar.',
          volMeu && limiar(volMeu) == null && 'O som é constante, então nada foi cortado.',
          !A && 'Não achei o seu rosto. Arraste a imagem para enquadrar.',
          e.hdr && 'O vídeo está em HDR e vai sair com cor comum. Para a cor ficar igual, grave com o HDR desligado.',
          Math.min(e.w0, e.h0) < 1080 && 'A gravação tem menos de 1080p. A nitidez ajuda, mas não cria detalhe que não foi gravado.',
        ]
          .filter(Boolean)
          .join(' '),
      ),
      salvo && poeSalvo(salvo),
      mostraMesa(),
      pintaLegenda());
    salvo || (await comecaProjeto());
    conf.legenda !== 'nao' && !legenda && somMeu && transcreve();
  } catch (e) {
    avisa(e.message, true);
  } finally {
    ((ocupado = false), botaoGera());
  }
}
async function abreItens(t, salvos) {
  ((ocupado = true), botaoGera());
  try {
    for (let x of t) {
      avisa(`Abrindo ${x.name}…`);
      let e;
      if (x.type.startsWith('image/')) {
        let r = await createImageBitmap(x),
          A = Math.min(1, 3e3 / Math.max(r.width, r.height)),
          n = new OffscreenCanvas(Math.round(r.width * A), Math.round(r.height * A));
        (n.getContext('2d').drawImage(r, 0, 0, n.width, n.height), r.close(), (e = { tipo: 'foto', im: n, w: n.width, h: n.height }));
        let s = achaRosto(n, e.w, e.h);
        ((e.foco = s ? enquadra(s, e.w, e.h, 1440, 2560 * (DIVISAO[conf.formato] || 0.46)) : { x: 0.5, y: 0.45, z: 1 }),
          (e.foco.z = 1),
          (e.w / e.h > 2 || e.w / e.h < 0.45) && (e.inteiro = true));
      } else {
        let r = await abreVideo(x),
          A = await procuraRosto(r, 5).catch(() => null),
          n = document.createElement('video');
        ((n.src = URL.createObjectURL(x)), (n.playsInline = true), (n.preload = 'auto'), (n.muted = true));
        let s = await leSom(r, null, 240).catch(() => null);
        (s && (s.g = Math.min(4, ganhoIdeal(volumes(mono(s), s.taxa)))),
          (e = { tipo: 'video', m: r, dur: r.dur, w: r.w, h: r.h, el: n, som: s, foco: { x: A ? A.x / r.w : 0.5, y: A ? A.y / r.h : 0.45, z: 1 } }));
      }
      ((e.nome = x.name), (e.arquivo = x), (e.chave = salvos?.[t.indexOf(x)]?.chave || novaChave()), salvos && Object.assign(e, salvos[t.indexOf(x)].jeito), itens.push(e));
    }
    ((itens = itens.slice(0, 20)),
      (sonsItens = itens.map((x) => x.som || null)),
      $('#sMat').classList.add('tem'),
      ($('#sMat span').textContent = itens.length > 1 ? `${itens.length} arquivos` : itens[0]?.nome || ''),
      avisa(meu ? '' : 'Agora escolha o seu vídeo.'),
      pintaLista(),
      pintaOpcoes(),
      meu && (refaz(), pintaLista()));
    salvos || (await anotaProjeto(true));
  } catch (x) {
    avisa(x.message, true);
  } finally {
    ((ocupado = false), botaoGera());
  }
}
function mostraMesa() {
  (document.body.classList.add('usa'),
    ($('#mesa').hidden = $('#pe').hidden = $('#novo').hidden = false),
    (tela ||= criaTela(cv)),
    pintaOpcoes(),
    pintaLista(),
    refaz());
}
var botaoGera = () => {
    $('#gera').disabled = ocupado || !meu;
  },
  OPCOES = [
    [
      'legenda',
      'Legenda',
      [
        ['nao', 'Não'],
        ['frase', 'Branca'],
        ['palavra', 'Palavra em amarelo'],
      ],
      () => somMeu,
    ],
    [
      'legLugar',
      'Lugar da legenda',
      [
        ['cima', 'Em cima'],
        ['meio', 'Na divisão'],
        ['baixo', 'Embaixo'],
      ],
      () => somMeu && conf.legenda !== 'nao',
    ],
    [
      'formato',
      'Divisão da tela',
      [
        ['maior', 'Você maior', 46],
        ['meio', 'Meio a meio', 50],
        ['cheia', 'Só você'],
      ],
      () => itens.length,
    ],
    [
      'acaba',
      'Quando o vídeo comentado acabar',
      [
        ['segue', 'Continua dividida'],
        ['cheia', 'Você em tela cheia'],
      ],
      () => itens.some((t) => !t.quando) && conf.formato !== 'cheia',
    ],
    [
      'nivel',
      'Cortar silêncios',
      [
        ['leve', 'Leve'],
        ['normal', 'Normal'],
        ['forte', 'Forte'],
        ['nao', 'Não'],
      ],
      () => volMeu,
    ],
    [
      'forca',
      'Nitidez',
      [
        ['natural', 'Como gravou'],
        ['nitido', 'Nítido'],
        ['forte', 'Forte'],
      ],
      () => 1,
    ],
    [
      'cor',
      'Cor e luz',
      [
        ['natural', 'Como gravou'],
        ['cinema', 'Cinema'],
      ],
      () => 1,
    ],
  ],
  MAIS = [
    [
      'legTam',
      'Tamanho da legenda',
      [
        ['normal', 'Normal'],
        ['grande', 'Grande'],
      ],
      () => somMeu && conf.legenda !== 'nao',
    ],
    [
      'abre',
      'Começar com o vídeo comentado, com som',
      [
        [0, 'Não'],
        [3, '3 s'],
        [5, '5 s'],
        [8, '8 s'],
      ],
      () => itens[0]?.tipo === 'video' && !itens[0].quando,
    ],
    [
      'fundo',
      'Som do vídeo comentado durante a fala',
      [
        [0, 'Mudo'],
        [0.1, 'Baixinho'],
        [0.25, 'Médio'],
      ],
      () => itens.some((t) => t.som),
    ],
    [
      'tam',
      'Tamanho',
      [
        ['1080', '1080p'],
        ['2k', '2K'],
        ['4k', '4K'],
      ],
      () => 1,
    ],
    [
      'quadros',
      'Quadros por segundo',
      [
        [0, 'Como gravou'],
        [30, '30'],
      ],
      () => 1,
    ],
  ],
  opcaoHtml = ([t, x, e]) =>
    `<div class="op"><span>${x}</span><div class="sg">${e.map(([r, A, n]) => `<button data-k="${t}" data-v="${r}" aria-pressed="${String(conf[t]) === String(r)}">${n ? `<i style="--c:${n}%"></i>` : ''}${A}</button>`).join('')}</div>${t === 'cor' && (conf.forca !== 'natural' || conf.cor !== 'natural') ? '<small>Com o vídeo parado, segure a imagem para ver sem os efeitos.</small>' : t === 'tam' ? '<small>2K para passar pelo Edits. 1080p para subir direto no Instagram.</small>' : ''}</div>`,
  maisAberto = false;
function pintaOpcoes() {
  let t = MAIS.filter((x) => x[3]());
  (($('#opcoes').innerHTML =
    OPCOES.filter((x) => x[3]())
      .map(opcaoHtml)
      .join('') + `<details ${maisAberto ? 'open' : ''}><summary>Mais opções</summary>${t.map(opcaoHtml).join('')}</details>`),
    ($('#opcoes details').ontoggle = (x) => {
      maisAberto = x.target.open;
    }));
}
$('#opcoes').onclick = (t) => {
  let x = t.target.closest('[data-k]');
  if (!x) return;
  let e = x.dataset.k,
    r = x.dataset.v;
  ((conf[e] = ['abre', 'fundo', 'quadros'].includes(e) ? +r : r),
    guardaConf(),
    e === 'nivel' && refazCortes(),
    e === 'formato' && meu && reenquadra(meu, meu.rosto),
    e === 'legenda' && (pintaLegenda(), r !== 'nao' && !legenda && transcreve()),
    anotaProjeto(),
    pintaOpcoes(),
    refaz());
};
var aberto = -1;
/** Onde o item aparece, em palavras. */
var momento = (x, i) => {
  if (!x.quando) return 'Automático';
  const m = plano?.marcados.find((k) => k.i === i);
  return m ? `${mmss(plano.ini + m.t)} a ${mmss(plano.ini + m.fim)}` : 'Não aparece: outro começa no mesmo ponto';
};
function pintaLista() {
  const t = $('#lista'),
    aqui = mmss(agora);
  t.hidden = !meu;
  t.innerHTML =
    '<div class="it"><span>Você<small>Arraste a imagem</small></span><button data-z="eu" data-d="-1" aria-label="Afastar você">−</button><button data-z="eu" data-d="1" aria-label="Aproximar você">+</button><button data-c="1" aria-label="Voltar ao enquadramento automático">Auto</button></div>' +
    itens
      .map(
        (x, e) => `<div class="it"><span>${esc(x.nome)}<small>${x.tipo === 'foto' ? 'Foto' : mmss(x.dur)} · <em data-mom="${e}">${momento(x, e)}</em></small></span><button data-i="${e}" data-m="abre" aria-expanded="${aberto === e}">Momento</button><button data-i="${e}" data-m="sobe" aria-label="Mostrar antes" ${e ? '' : 'disabled style="opacity:.3"'}>↑</button><button data-i="${e}" data-m="tira" aria-label="Tirar">✕</button></div>${
          aberto === e
            ? `<div class="mom"><small>Leve o vídeo até o ponto que você quer e toque.</small><div class="sg"><button data-i="${e}" data-m="comeca">Começa aqui <b class="ag">${aqui}</b></button><button data-i="${e}" data-m="termina" ${x.quando ? '' : 'disabled'}>Termina aqui <b class="ag">${aqui}</b></button><button data-i="${e}" data-m="auto" aria-pressed="${!x.quando}">Automático</button><button data-i="${e}" data-m="inteiro">${x.inteiro ? 'Encher a tela' : 'Mostrar inteiro'}</button></div>${
                x.tipo === 'video' && x.dur > 1
                  ? `<label class="tr"><span>Este vídeo começa em <b>${mmss(x.de || 0)}</b></span><input type="range" data-de="${e}" min="0" max="${Math.floor((x.dur - 0.5) * 10) / 10}" step="0.1" value="${x.de || 0}"></label>`
                  : ''
              }</div>`
            : ''
        }`,
      )
      .join('');
}
$('#lista').oninput = (t) => {
  const i = t.target.dataset.de;
  if (i == null) return;
  const x = itens[i];
  x.de = +t.target.value;
  t.target.closest('.tr').querySelector('b').textContent = mmss(x.de);
  const m = plano.marcados.find((k) => k.i === +i);
  if (m) agora = plano.ini + m.t;
  refaz();
  anotaProjeto();
};
$('#lista').onclick = (t) => {
  let x = t.target.closest('button');
  if (!x) return;
  let e = x.dataset;
  if (e.z) {
    let r = quadroAgora()?.corte ? meu.foco : meu.focoCheia;
    ((r.z = Math.max(1, Math.min(2.6, r.z * (e.d > 0 ? 1.1 : 1 / 1.1)))), (meu.mexeu = true));
  }
  if ((e.c && ((meu.mexeu = false), reenquadra(meu, meu.rosto, true)), e.m)) {
    let r = +e.i;
    if (e.m === 'abre') aberto = aberto === r ? -1 : r;
    if (e.m === 'comeca') {
      const s = quadroAgora()?.eu ?? 0,
        q = itens[r].quando;
      itens[r].quando = { a: s, b: q?.b != null && q.b > s + 0.3 ? q.b : null };
    }
    if (e.m === 'termina') {
      const s = quadroAgora()?.eu ?? 0;
      if (s > itens[r].quando.a + 0.3) itens[r].quando.b = s;
      else avisa('O fim precisa ficar depois do começo. Avance o vídeo e toque de novo.', true);
    }
    if (e.m === 'auto') itens[r].quando = null;
    if (['sobe', 'tira'].includes(e.m)) aberto = -1;
    (e.m === 'inteiro' && (itens[r].inteiro = !itens[r].inteiro),
      e.m === 'sobe' && r && itens.splice(r - 1, 0, ...itens.splice(r, 1)),
      e.m === 'tira' && (itens[r].el?.pause(), itens[r].el && URL.revokeObjectURL(itens[r].el.src), itens.splice(r, 1)),
      (sonsItens = itens.map((A) => A.som || null)),
      ($('#sMat span').textContent = itens.length ? `${itens.length} ${itens.length > 1 ? 'arquivos' : 'arquivo'}` : 'Um ou mais vídeos, prints ou fotos'),
      pintaOpcoes());
  }
  (refaz(), pintaLista(), anotaProjeto());
};
function pintaOnda() {
  let t = $('#onda'),
    x = t.getContext('2d'),
    e = t.width,
    r = t.height;
  if ((x.clearRect(0, 0, e, r), !volMeu)) {
    ((x.fillStyle = '#2a2a2d'), x.fillRect(0, r / 2 - 1, e, 2));
    return;
  }
  let A = new Uint8Array(e);
  for (let s of cortes) if (!s.fica) for (let a = Math.floor((s.a / meu.dur) * e); a < (s.b / meu.dur) * e; a++) A[a] = 1;
  for (let s = 0; s < e; s += 4) {
    let a = -90;
    for (let F = Math.floor((s / e) * volMeu.length), c = Math.max(F + 1, ((s + 4) / e) * volMeu.length); F < c; F++) a = Math.max(a, volMeu[F] ?? -90);
    let o = Math.max(4, ((a + 62) / 58) * r);
    ((x.fillStyle = A[s] ? '#e5564b' : '#c9a24a'), x.fillRect(s, (r - o) / 2, 2.6, o));
  }
  for (let s of cortes) s.fica || ((x.fillStyle = '#e5564b26'), x.fillRect((s.a / meu.dur) * e, 0, Math.max(3, ((s.b - s.a) / meu.dur) * e), r));
  for (const m of plano?.marcados || []) {
    const q = itens[m.i].quando.a;
    x.fillStyle = '#ffd27a';
    x.fillRect((q / meu.dur) * e, 0, Math.max(6, ((plano.em(plano.ini + m.fim - 0.01).eu - q) / meu.dur) * e), 7);
  }
  let n = plano && quadroAgora();
  n?.eu != null && ((x.fillStyle = '#fff'), x.fillRect((n.eu / meu.dur) * e - 1.5, 0, 3, r));
}
$('#onda').onclick = (t) => {
  if (!cortes.length) return;
  let x = t.currentTarget.getBoundingClientRect(),
    e = ((t.clientX - x.left) / x.width) * meu.dur,
    r = (14 / x.width) * meu.dur,
    A = cortes.map((n) => [n, Math.max(0, n.a - e, e - n.b)]).sort((n, s) => n[1] - s[1])[0];
  if (A[1] <= r) ((A[0].fica = !A[0].fica), refaz(), pintaLista(), anotaProjeto());
  else {
    let n = plano.fala.find((s) => e >= s.a && e <= s.b);
    n && ((agora = plano.ini + n.t + e - n.a), acertaVideos(true));
  }
};
var quadroAgora = () => plano?.em(Math.min(agora, plano.dur - 0.001)),
  videoPronto = (t) => t && t.readyState >= 2 && !t.seeking;
function desenhaAgora() {
  if (!tela || !plano) return;
  let t = quadroAgora(),
    x = t.mat && itens[t.mat.i],
    e = null,
    r = null;
  (t.eu != null &&
    vMeu.readyState >= 2 &&
    (e = { im: vMeu, w: vMeu.videoWidth, h: vMeu.videoHeight, foco: t.corte ? meu.foco : meu.focoCheia, rosto: meu.rosto }),
    x &&
      (r =
        x.tipo === 'foto'
          ? { im: x.im, w: x.w, h: x.h, foco: x.foco, inteiro: x.inteiro }
          : x.el.readyState >= 2
            ? { im: x.el, w: x.el.videoWidth, h: x.el.videoHeight, foco: x.foco, inteiro: x.inteiro }
            : null));
  try {
    tela.desenha({ eu: e, mat: r, corte: t.corte, forca: FORCAS[conf.forca], cor: +(conf.cor === 'cinema'), sem: semEfeito, leg: legPrevia(legenda?.frases, t.eu, { ...estiloLeg(), w: cv.width, h: cv.height, corte: t.corte }) });
  } catch {}
  $('#pos').value = (agora / plano.dur) * 1e3;
  for (const b of document.querySelectorAll('.ag')) b.textContent = mmss(agora);
  marcaFrase(t.eu);
}
function acertaVideos(t) {
  let x = quadroAgora(),
    e = true,
    r = (A, n, s) => {
      ((A.muted = !s),
        Math.abs(A.currentTime - n) > (t ? 0.03 : 0.22) ? (A.seeking || (A.currentTime = n), (e = false)) : videoPronto(A) || (e = false),
        tocando && A.paused && A.play().catch(() => {}),
        !tocando && !A.paused && A.pause());
    };
  return (
    x.eu != null ? r(vMeu, x.eu, true) : vMeu.pause(),
    itens.forEach((A, n) => {
      A.tipo === 'video' &&
        (x.mat?.i === n
          ? ((A.el.volume = x.abre ? 1 : Math.min(1, conf.fundo || 0)), r(A.el, Math.min(x.mat.s, A.dur - 0.04), x.abre || conf.fundo > 0))
          : A.el.paused || A.el.pause());
    }),
    e
  );
}
var ultimoT = 0,
  rafId = 0;
function passo(t) {
  if (((rafId = 0), !plano)) return;
  let x = acertaVideos(!tocando),
    e = Math.min(0.1, (t - ultimoT) / 1e3);
  ((ultimoT = t),
    tocando && x && ((agora += e), agora >= plano.dur - 0.03 && ((agora = 0), (tocando = false), pintaToca())),
    desenhaAgora(),
    tocando && pintaOnda(),
    (tocando || !x) && (rafId = requestAnimationFrame(passo)));
}
function acorda() {
  rafId || ((ultimoT = performance.now()), (rafId = requestAnimationFrame(passo)));
}
for (let t of ['seeked', 'loadeddata', 'canplay']) vMeu.addEventListener(t, acorda);
var pintaToca = () => {
    (($('#toca').innerHTML = `<svg viewBox="0 0 24 24"><path d="${tocando ? 'M7 5h4v14H7zM13 5h4v14h-4z' : 'M8 5v14l11-7z'}"/></svg>`),
      $('#toca').setAttribute('aria-label', tocando ? 'Parar' : 'Tocar'));
  },
  paraTudo = () => {
    ((tocando = false), pintaToca(), vMeu.pause(), itens.forEach((t) => t.el?.pause()));
  };
$('#toca').onclick = () => {
  plano && ((tocando = !tocando), pintaToca(), tocando || paraTudo(), acorda());
};
$('#pos').oninput = (t) => {
  ((agora = (t.target.value / 1e3) * plano.dur), acorda(), pintaOnda());
};
{
  let t = null;
  ((cv.onpointerdown = (x) => {
    if (!plano) return;
    let e = cv.getBoundingClientRect(),
      r = quadroAgora(),
      A = (x.clientY - e.top) / e.height,
      n = A < r.corte;
    ((t = {
      x: x.clientX,
      y: x.clientY,
      r: e,
      m: n ? itens[r.mat?.i] : meu,
      cima: n,
      s: r,
      andou: false,
      tm: setTimeout(() => {
        !t.andou && !tocando && ((semEfeito = true), desenhaAgora());
      }, 220),
    }),
      cv.setPointerCapture(x.pointerId));
  }),
    (cv.onpointermove = (x) => {
      if (!t?.m) return;
      let e = x.clientX - t.x,
        r = x.clientY - t.y;
      if (!t.andou && Math.hypot(e, r) < 6) return;
      ((t.andou = true), clearTimeout(t.tm), (semEfeito = false));
      let A = t.m,
        n = t.s.corte,
        s = t.cima ? n : 1 - n,
        a = A === meu && !n ? meu.focoCheia : A.foco,
        o = recorte(A.w, A.h, 1440, 2560 * s, a),
        F = (c, f, l) => Math.max(f / 2 / l, Math.min(1 - f / 2 / l, c));
      ((a.x = F(F(a.x, o.w, A.w) - ((e / t.r.width) * o.w) / A.w, o.w, A.w)),
        (a.y = F(F(a.y, o.h, A.h) - ((r / (t.r.height * s)) * o.h) / A.h, o.h, A.h)),
        (A.mexeu = true),
        (t.x = x.clientX),
        (t.y = x.clientY),
        acorda());
    }),
    (cv.onpointerup = cv.onpointercancel =
      () => {
        (clearTimeout(t?.tm), (semEfeito = false), t?.andou && anotaProjeto(), (t = null), acorda());
      }));
}
/* ---------- legenda ---------- */
var legenda = null,
  legPrevia = LEG.desenhista(),
  legVez = 0,
  estiloLeg = () => ({ modo: conf.legenda, lugar: conf.legLugar, tamanho: conf.legTam }),
  pedidos = new Map(),
  nPedido = 0;
document.fonts?.load('700 40px IS').then(() => ((legPrevia = LEG.desenhista()), acorda()), () => {});
/** Quem transcreve é o Vertex, com o motor deste computador. O som não sai daqui. */
addEventListener('message', (ev) => {
  if (ev.source !== parent || !/^http:\/\/127\.0\.0\.1:\d+$/.test(ev.origin) || ev.data?.d27 !== 'transcrito') return;
  const p = pedidos.get(ev.data.n);
  if (p) (pedidos.delete(ev.data.n), ev.data.ok && Array.isArray(ev.data.palavras) ? p.ok(ev.data.palavras) : p.no(Error(ev.data.texto || 'Não deu para transcrever.')));
});
var pedeTexto = (wav) =>
  new Promise((ok, no) => {
    const n = ++nPedido;
    pedidos.set(n, { ok, no });
    setTimeout(() => pedidos.delete(n) && no(Error('O transcritor demorou demais.')), 200000);
    // só o Vertex, no mesmo computador, recebe o som
    const dono = location.ancestorOrigins?.[0];
    if (!/^http:\/\/127\.0\.0\.1:\d+$/.test(dono || '')) return (pedidos.delete(n), no(Error('Abra o Reactex dentro do Vertex para fazer a legenda.')));
    parent.postMessage({ d27: 'transcreve', app: 'reactex', n, wav }, dono, [wav]);
  });
async function transcreve() {
  if (!somMeu || !meu) return;
  const eu = ++legVez,
    de = meu,
    diz = (t, erro) => eu === legVez && (($('#legdiz').textContent = t), $('#legdiz').classList.toggle('erro', !!erro));
  $('#legenda').hidden = false;
  $('#frases').innerHTML = '';
  $('#legref').hidden = true;
  diz('Escrevendo a legenda…');
  try {
    const som = mono(somMeu),
      l = LEG.pedacos(achaFala(volMeu, meu.dur, 'normal')),
      out = [];
    for (let i = 0; i < l.length; i++) {
      out.push(...LEG.devolve(await pedeTexto(LEG.wav(som, somMeu.taxa, l[i])), l[i]));
      if (eu !== legVez || de !== meu) return;
      l.length > 1 && diz(`Escrevendo a legenda… ${Math.round(((i + 1) / l.length) * 100)}%`);
    }
    if (!out.length) throw Error('Não ouvi nenhuma palavra na gravação.');
    legenda = { frases: LEG.frases(out) };
    pintaLegenda();
    anotaProjeto();
    acorda();
  } catch (e) {
    diz(e.message, true);
    if (eu === legVez) $('#legref').hidden = false;
  }
}
function pintaLegenda() {
  const liga = conf.legenda !== 'nao' && !!somMeu;
  $('#legenda').hidden = !liga;
  if (!liga || !legenda) return;
  $('#legdiz').classList.remove('erro');
  $('#legdiz').textContent = 'Toque em uma frase para corrigir. Apague o texto para tirar a frase.';
  $('#legref').hidden = false;
  $('#frases').innerHTML = legenda.frases
    .map((f, i) => `<div class="fr" data-f="${i}"><button data-vai="${i}" aria-label="Ir para esta frase">${mmss(plano ? plano.ini + naFala(plano.fala, f.a) : f.a)}</button><input value="${esc(LEG.texto(f))}" data-fr="${i}" aria-label="Frase ${i + 1}" enterkeyhint="done"></div>`)
    .join('');
}
var fraseMarcada = -1;
function marcaFrase(s) {
  if (!legenda || conf.legenda === 'nao') return;
  const i = s == null ? -1 : (LEG.em(legenda.frases, s)?.i ?? -1);
  if (i === fraseMarcada) return;
  fraseMarcada = i;
  document.querySelectorAll('.fr').forEach((d) => d.classList.toggle('on', +d.dataset.f === i));
  const d = tocando && document.querySelector('.fr.on'),
    c = $('#frases');
  if (d) c.scrollTop = d.offsetTop - c.offsetTop - c.clientHeight / 2 + 20;
}
var vaiFrase = (i) => ((agora = plano.ini + naFala(plano.fala, legenda.frases[i].a) + 0.05), acertaVideos(true), acorda(), pintaOnda());
$('#frases').onclick = (t) => {
  if (t.target.dataset.vai) vaiFrase(+t.target.dataset.vai);
};
$('#frases').addEventListener('focusin', (t) => t.target.dataset.fr && !tocando && vaiFrase(+t.target.dataset.fr));
$('#frases').onkeydown = (t) => {
  if (t.key === 'Enter') t.target.blur();
};
$('#frases').addEventListener('focusout', (t) => {
  const i = +t.target.dataset.fr,
    f = t.target.dataset.fr && legenda?.frases[i];
  if (!f || t.target.value.trim() === LEG.texto(f)) return;
  if (!LEG.corrige(legenda.frases[i], t.target.value)) (legenda.frases.splice(i, 1), (fraseMarcada = -1), pintaLegenda());
  (acorda(), anotaProjeto());
});
$('#legref').onclick = () => transcreve();

/* ---------- projeto guardado neste aparelho ---------- */
var projeto = null,
  fila = Promise.resolve(),
  relogio = 0,
  novaChave = () => (projeto?.id || 'solto') + '/' + crypto.randomUUID(),
  jeitoDe = (x) => ({ foco: x.foco, inteiro: !!x.inteiro, quando: x.quando || null, de: x.de || 0 }),
  mb = (n) => (n > 1e9 ? (n / 1e9).toFixed(1).replace('.', ',') + ' GB' : Math.max(1, Math.round(n / 1e6)) + ' MB'),
  dizGuardado = (t, erro) => (($('#guardado').textContent = t), $('#guardado').classList.toggle('erro', !!erro));
/** Uma gravação nova começa um projeto novo. */
async function comecaProjeto() {
  clearTimeout(relogio);
  projeto = { id: crypto.randomUUID(), criado: Date.now(), postos: new Set() };
  meu.chave = novaChave();
  for (const x of itens) x.chave = novaChave();
  navigator.storage?.persist?.().catch(() => {});
  return anotaProjeto(true);
}
function anotaProjeto(ja) {
  if (!projeto || !meu) return;
  clearTimeout(relogio);
  if (!ja) return void (relogio = setTimeout(() => anotaProjeto(true), 700));
  const p = projeto,
    m = meu,
    l = [...itens],
    ficha = {
      id: p.id,
      criado: p.criado,
      quando: Date.now(),
      nome: m.nome,
      dur: plano?.dur || m.dur,
      tamanho: [m, ...l].reduce((s, x) => s + (x.arquivo?.size || 0), 0),
      conf: { ...conf },
      meu: { chave: m.chave, nome: m.nome, foco: m.foco, focoCheia: m.focoCheia, mexeu: !!m.mexeu },
      itens: l.map((x) => ({ chave: x.chave, nome: x.nome, jeito: jeitoDe(x) })),
      cortes: cortes.map((c) => ({ ...c })),
      legenda: legenda && structuredClone(legenda),
    };
  return (fila = fila.then(async () => {
    try {
      for (const x of [m, ...l])
        if (!p.postos.has(x.chave)) {
          dizGuardado('Guardando o projeto…');
          await PROJ.poeArquivo(x.chave, x.arquivo);
          p.postos.add(x.chave);
        }
      await PROJ.guarda(ficha);
      await PROJ.limpa(p.id, [m, ...l].map((x) => x.chave));
      dizGuardado('Projeto guardado');
    } catch (e) {
      console.error(e);
      dizGuardado(e?.name === 'QuotaExceededError' ? 'Sem espaço para guardar o projeto. Apague um projeto antigo.' : 'O projeto não foi guardado neste aparelho.', true);
    }
  }));
}
function poeSalvo(p) {
  Object.assign(meu, { chave: p.meu.chave, foco: p.meu.foco, focoCheia: p.meu.focoCheia, mexeu: p.meu.mexeu });
  cortes = p.cortes;
  legenda = p.legenda;
}
async function continua(id) {
  try {
    const p = (await PROJ.lista()).find((x) => x.id === id);
    if (!p) throw Error('Não achei este projeto.');
    $('#projetos').hidden = true;
    avisa('Abrindo o projeto…');
    const pega = async (x) => {
      const b = await PROJ.pegaArquivo(x.chave);
      if (!b) throw Error(`O arquivo ${x.nome} não está mais guardado.`);
      return new File([b], x.nome, { type: b.type });
    };
    const a = await pega(p.meu),
      l = [];
    for (const x of p.itens) l.push(await pega(x));
    conf = { ...PADRAO, ...p.conf };
    if (l.length) await abreItens(l, p.itens);
    projeto = { id: p.id, criado: p.criado, postos: new Set([p.meu, ...p.itens].map((x) => x.chave)) };
    await abreMeu(a, p);
    dizGuardado('Projeto guardado');
  } catch (e) {
    avisa(e.message, true);
    pintaProjetos();
  }
}
async function pintaProjetos() {
  const l = await PROJ.lista().catch(() => []),
    d = $('#projetos');
  d.hidden = !l.length || !!meu;
  if (d.hidden) return;
  const dia = (t) => new Date(t).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  d.innerHTML = `<h2>Continuar um projeto</h2>${l
    .map(
      (p) =>
        `<div class="pj"><button data-abre="${p.id}"><b>${esc(p.nome)}</b><small>${dia(p.quando)}, ${mmss(p.dur)}, ${p.itens.length} ${p.itens.length === 1 ? 'arquivo comentado' : 'arquivos comentados'}, ${mb(p.tamanho)}</small></button><button data-apaga="${p.id}">Apagar</button></div>`,
    )
    .join('')}<small>Ocupam ${mb(l.reduce((s, p) => s + p.tamanho, 0))} neste aparelho. Apagar aqui não apaga os seus vídeos originais.</small>`;
}
$('#projetos').onclick = async (t) => {
  const b = t.target.closest('button');
  if (!b || ocupado) return;
  if (b.dataset.abre) return continua(b.dataset.abre);
  // apagar pede um segundo toque
  if (!b.classList.contains('certo')) return (b.classList.add('certo'), (b.textContent = 'Apagar mesmo?'), void setTimeout(() => b.isConnected && (b.classList.remove('certo'), (b.textContent = 'Apagar')), 4000));
  await PROJ.apaga(b.dataset.apaga).catch(() => {});
  pintaProjetos();
};
pintaProjetos();

var nomeArquivo = () => {
    let t = new Date(),
      x = (e) => String(e).padStart(2, '0');
    return `Reactex_${x(t.getDate())}${x(t.getMonth() + 1)}_${x(t.getHours())}h${x(t.getMinutes())}.mp4`;
  },
  base64 = (t) => {
    let x = '';
    for (let e = 0; e < t.length; e += 32768) x += String.fromCharCode.apply(null, t.subarray(e, e + 32768));
    return btoa(x);
  },
  cancelou = false,
  ultimoFeito = null;
$('#gera').onclick = async () => {
  (paraTudo(), (cancelou = false));
  let t = $('#fim'),
    x = $('#fimc');
  ((x.innerHTML =
    '<h2>Gerando o seu vídeo</h2><p id="gd">Preparando o som…</p><div class="barra"><i></i></div><p>Deixe esta tela aberta até terminar.</p><button class="segundo" id="cancela">Cancelar</button>'),
    t.showModal(),
    ($('#cancela').onclick = () => {
      cancelou = true;
    }),
    (t.oncancel = (n) => n.preventDefault()));
  let e = null;
  try {
    e = await navigator.wakeLock?.request('screen');
  } catch {}
  let r = nomeArquivo(),
    A = false;
  try {
    let n = null,
      s = null,
      a = null;
    if (Nativo)
      (Nativo.comeca(r),
        (A = true),
        (n = {
          escreve: (c, f) => {
            for (let l = 0; l < c.length; l += 1 << 20)
              if (!Nativo.escreve(base64(c.subarray(l, l + (1 << 20))), String(f + l))) throw Error('Faltou espaço no celular para guardar o vídeo.');
          },
        }));
    else
      try {
        s = await navigator.storage.getDirectory();
        for await (let l of s.keys()) l.startsWith('Reactex_') && (await s.removeEntry(l).catch(() => {}));
        let c = await s.getFileHandle(r, { create: true }),
          f = await c.createWritable();
        ((a = [c, f]), (n = { escreve: (l, d) => f.write({ type: 'write', data: l, position: d }) }));
      } catch {
        n = null;
      }
    let o = await geraVideo({
      eu: meu,
      itens: itens,
      conf: confPlano(),
      som: somMeu,
      sons: sonsItens,
      g: ganhoMeu,
      tam: conf.tam,
      forca: FORCAS[conf.forca],
      cor: +(conf.cor === 'cinema'),
      quadros: conf.quadros,
      legenda: legenda && conf.legenda !== 'nao' ? { frases: legenda.frases, estilo: estiloLeg() } : null,
      prefere: Nativo ? 'hevc' : 'avc',
      saida: n,
      parou: () => cancelou,
      anda: (c, f) => {
        ((x.querySelector('.barra i').style.width = c * 100 + '%'),
          ($('#gd').textContent =
            c > 0.99 ? 'Fechando o arquivo…' : `${Math.round(c * 100)}%, faltam ${f > 75 ? Math.ceil(f / 60) + ' min' : Math.max(1, Math.round(f)) + ' s'}`));
      },
    });
    a && (await a[1].close(), (o.blob = await a[0].getFile()));
    let F = `${mmss(o.dur)}, ${o.w} × ${o.h}, ${o.fps} quadros por segundo`;
    if (((ultimoFeito = o), (window.__feito = o), Nativo)) {
      let c = Nativo.termina();
      if (((A = false), !c)) throw Error('Não consegui guardar na galeria.');
      ((x.innerHTML = `<h2>Pronto, já está na galeria</h2><p>${F}</p><button class="ouro" id="ed">Abrir no Edits</button><button class="segundo" id="ou">Mandar para outro aplicativo</button><button class="segundo" id="fe">Fechar</button>`),
        ($('#ed').onclick = () => {
          Nativo.edits(c) || ($('#fimc p').textContent = 'O Edits não está instalado neste celular. Use o botão de baixo.');
        }),
        ($('#ou').onclick = () => Nativo.manda(c)));
    } else {
      let c = URL.createObjectURL(o.blob);
      ((x.innerHTML = `<h2>Vídeo pronto</h2><p>${F}, ${Math.round(o.blob.size / 1e6)} MB</p><video controls playsinline src="${c}"></video><button class="ouro" id="ba">Salvar vídeo</button><button class="segundo" id="fe">Voltar</button>`),
        ($('#ba').onclick = () => {
          let f = document.createElement('a');
          ((f.href = c), (f.download = r), f.click());
        }));
    }
    $('#fe').onclick = () => {
      (x.querySelector('video')?.pause(), t.close());
    };
  } catch (n) {
    (A && Nativo.desiste(),
      n.cancelou
        ? t.close()
        : (console.error(n),
          (x.innerHTML = `<h2>Não deu para gerar</h2><p>${esc(n.message)}</p>${conf.tam !== '1080' ? '<button class="ouro" id="me">Tentar em 1080p</button>' : ''}<button class="segundo" id="fe">Voltar</button>`),
          ($('#fe').onclick = () => t.close()),
          $('#me') &&
            ($('#me').onclick = () => {
              ((conf.tam = '1080'), pintaOpcoes(), t.close(), $('#gera').click());
            })));
  } finally {
    e?.release?.();
  }
};
$('#fEu').onchange = (t) => {
  let x = t.target.files[0];
  ((t.target.value = ''), x && abreMeu(x));
};
$('#fMat').onchange = (t) => {
  let x = [...t.target.files];
  ((t.target.value = ''), x.length && abreItens(x));
};
$('#novo').onclick = async () => {
  await anotaProjeto(true);
  location.reload();
};
for (let [t, x] of [
  ['#sEu', (e) => abreMeu(e[0])],
  ['#sMat', abreItens],
]) {
  let e = $(t);
  ((e.ondragover = (r) => {
    (r.preventDefault(), e.classList.add('alvo'));
  }),
    (e.ondragleave = () => e.classList.remove('alvo')),
    (e.ondrop = (r) => {
      (r.preventDefault(), e.classList.remove('alvo'));
      let A = [...r.dataTransfer.files];
      A.length && x(A);
    }));
}
addEventListener('dragover', (t) => t.preventDefault());
addEventListener('drop', (t) => t.preventDefault());
document.addEventListener('visibilitychange', () => {
  document.hidden && tocando && paraTudo();
});
window.__reactex = {
  ver: () => ({ legenda, projeto, eu: meu, itens: itens, cortes: cortes, P: plano, C: conf, g: ganhoMeu }),
  pronto: () => !ocupado,
  escolhe: escolheCodec,
  TAM: TAMANHOS,
  async testa(t, x) {
    try {
      let e = async (r) => new File([await (await fetch(r)).blob()], r.split('/').pop(), { type: 'video/mp4' });
      ((window.__passo = 'material'),
        await abreItens([await e(x)]),
        (window.__passo = 'fala'),
        await abreMeu(await e(t)),
        (window.__passo = 'gerar ' + itens.length),
        (conf.tam = '1080'),
        $('#gera').click());
    } catch (e) {
      window.__passo = 'ERRO ' + e.message;
    }
  },
};
Nativo?.novidade &&
  (window.novaVersao = (t) => {
    let x = $('#anda');
    ((x.innerHTML = `Versão ${esc(t)} pronta. <button class="liso" style="color:#ffd27a">Atualizar</button>`),
      (x.querySelector('button').onclick = () => Nativo.atualiza()));
  });
})();
