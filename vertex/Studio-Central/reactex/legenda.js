/* Legenda do Reactex: prepara o som para o transcritor, junta as palavras em frases e desenha na tela. Funções puras, sem depender do app. */
(() => {
  const VAO = 0.3, // pausa curta colocada entre um trecho de fala e outro, para o transcritor não se perder no silêncio
    MAX_PEDACO = 27; // segundos por pedido: o transcritor trabalha em janelas de 30

  /** Junta os trechos de fala em pedaços de até 27 s e guarda de onde cada um veio. */
  function pedacos(trechos) {
    const curtos = [];
    for (const f of trechos) for (let a = f.a; a < f.b - 0.02; a += MAX_PEDACO) curtos.push({ a, b: Math.min(f.b, a + MAX_PEDACO) });
    const out = [];
    let p = null;
    for (const f of curtos) {
      const d = f.b - f.a;
      if (!p || p.dur + VAO + d > MAX_PEDACO) out.push((p = { dur: 0, partes: [] }));
      const t = p.partes.length ? p.dur + VAO : 0;
      p.partes.push({ t, a: f.a, b: f.b });
      p.dur = t + d;
    }
    return out;
  }

  /** Som mono de um pedaço em WAV de 16 kHz. */
  function wav(som, taxa, pedaco) {
    const m = Math.ceil((pedaco.dur + VAO) * 16000),
      b = new DataView(new ArrayBuffer(44 + m * 2)),
      txt = (i, s) => [...s].forEach((c, j) => b.setUint8(i + j, c.charCodeAt(0))),
      k = taxa / 16000;
    txt(0, 'RIFF'), b.setUint32(4, 36 + m * 2, true), txt(8, 'WAVEfmt '), b.setUint32(16, 16, true), b.setUint16(20, 1, true), b.setUint16(22, 1, true);
    b.setUint32(24, 16000, true), b.setUint32(28, 32000, true), b.setUint16(32, 2, true), b.setUint16(34, 16, true), txt(36, 'data'), b.setUint32(40, m * 2, true);
    for (const { t, a, b: fim } of pedaco.partes) {
      const n = Math.floor((fim - a) * 16000), i0 = Math.round(t * 16000);
      for (let i = 0; i < n && i0 + i < m; i++) {
        const de = Math.floor(a * taxa + i * k), ate = Math.max(de + 1, Math.floor(a * taxa + (i + 1) * k));
        let s = 0;
        for (let j = de; j < ate; j++) s += som[j] || 0;
        b.setInt16(44 + (i0 + i) * 2, Math.max(-1, Math.min(1, s / (ate - de))) * 32767, true);
      }
    }
    return b.buffer;
  }

  /** Volta o tempo das palavras do pedaço para o tempo da gravação. */
  function devolve(palavras, pedaco) {
    return palavras.map((p) => {
      const meio = (p.a + p.b) / 2,
        f = pedaco.partes.reduce((m, x) => {
          const d = Math.max(0, x.t - meio, meio - (x.t + x.b - x.a));
          return !m || d < m.d ? { d, x } : m;
        }, null).x,
        v = (s) => Math.max(f.a, Math.min(f.b, f.a + s - f.t));
      return { t: p.t, a: v(p.a), b: Math.max(v(p.a) + 0.04, v(p.b)) };
    });
  }

  /** Frases curtas: quebra na pausa, no ponto e no tamanho. */
  function frases(palavras, { letras = 34, palavrasMax = 7 } = {}) {
    const out = [];
    let f = null;
    for (const p of palavras) {
      const u = f?.ps.at(-1),
        n = f ? f.ps.reduce((s, x) => s + x.t.length + 1, 0) : 0;
      if (!f || p.a - u.b > 0.45 || /[.!?…]["”']?$/.test(u.t) || (/[,;:]$/.test(u.t) && n > letras * 0.5) || n + p.t.length > letras || f.ps.length >= palavrasMax) out.push((f = { ps: [] }));
      f.ps.push({ ...p });
    }
    // uma palavra sozinha no fim da frase volta para a linha anterior, se couber
    for (let i = out.length - 1; i > 0; i--) {
      const a = out[i - 1], b = out[i];
      if (b.ps.length === 1 && a.ps.length < palavrasMax + 1 && b.ps[0].a - a.ps.at(-1).b < 0.45 && !/[.!?…]$/.test(a.ps.at(-1).t) && texto(a).length + b.ps[0].t.length < letras + 8) a.ps.push(...out.splice(i, 1)[0].ps);
    }
    out.forEach(limites);
    return out;
  }
  const texto = (f) => f.ps.map((p) => p.t).join(' ');
  function limites(f) {
    f.a = f.ps[0].a;
    f.b = f.ps.at(-1).b;
    return f;
  }

  /** Troca o texto de uma frase e mantém o tempo dela. */
  function corrige(f, novo) {
    const l = novo.trim().split(/\s+/).filter(Boolean);
    if (!l.length) return false;
    if (l.length === f.ps.length) f.ps.forEach((p, i) => (p.t = l[i]));
    else {
      const tot = l.reduce((s, x) => s + x.length + 1, 0);
      let t = f.a;
      f.ps = l.map((x) => {
        const d = ((f.b - f.a) * (x.length + 1)) / tot, p = { t: x, a: t, b: t + d };
        t += d;
        return p;
      });
    }
    return true;
  }

  /** Frase e palavra que aparecem em um instante da gravação. A frase segura na tela até a próxima quando a pausa é curta. */
  function em(lista, s) {
    for (let i = 0; i < lista.length; i++) {
      const f = lista[i], prox = lista[i + 1], fim = prox && prox.a - f.b < 0.7 ? prox.a : f.b + 0.25;
      if (s < f.a - 0.04) return null;
      if (s < fim) {
        let k = 0;
        f.ps.forEach((p, j) => p.a <= s + 0.03 && (k = j));
        return { i, k, f };
      }
    }
    return null;
  }

  /** Divide em uma ou duas linhas parecidas. */
  function linhas(ps, mede, larg) {
    const w = (l) => mede(l.map((p) => p.t).join(' '));
    if (w(ps) <= larg || ps.length < 2) return [ps];
    let m = null;
    for (let i = 1; i < ps.length; i++) {
      const v = Math.max(w(ps.slice(0, i)), w(ps.slice(i)));
      if (!m || v < m.v) m = { v, i };
    }
    return [ps.slice(0, m.i), ps.slice(m.i)];
  }

  const ALTURA = { meio: 0, baixo: 0.77, cima: 0.13 };
  /** Desenhista com memória: só refaz a imagem quando muda a frase, a palavra ou o estilo. Devolve { im, y, w, h, chave }. */
  function desenhista() {
    let cv = null, x = null, feito = null;
    return (lista, s, { w, h, corte, modo, lugar, tamanho }) => {
      if (!lista?.length || modo === 'nao' || s == null) return null;
      const q = em(lista, s);
      if (!q) return null;
      const txt = texto(q.f), corpo = Math.round(w * (tamanho === 'grande' ? 0.082 : 0.064)), alto = Math.round(corpo * 3.2),
        centro = lugar === 'meio' ? (corte > 0 && corte < 1 ? corte : 0.7) : ALTURA[lugar] || 0.77,
        chave = [w, h, corpo, modo, q.i, modo === 'palavra' ? q.k : '', txt].join('|'),
        y = Math.round(Math.max(0, Math.min(h - alto, h * centro - alto / 2)));
      if (feito === chave) return { im: cv, y, w, h: alto, chave };
      if (!cv || cv.width !== w || cv.height !== alto) (cv = new OffscreenCanvas(w, alto)), (x = cv.getContext('2d'));
      x.clearRect(0, 0, w, alto);
      let c = corpo;
      const fonte = () => (x.font = `700 ${c}px IS, system-ui, sans-serif`), mede = (t) => x.measureText(t).width, larg = w * 0.86;
      fonte();
      let l = linhas(q.f.ps, mede, larg);
      const maior = Math.max(...l.map((k) => mede(k.map((p) => p.t).join(' '))));
      if (maior > larg) (c = Math.floor((c * larg) / maior)), fonte();
      x.textBaseline = 'middle';
      x.lineJoin = 'round';
      const passo = c * 1.2, esp = mede(' ');
      let n = 0;
      l.forEach((k, i) => {
        const ly = alto / 2 + (i - (l.length - 1) / 2) * passo;
        let px = (w - mede(k.map((p) => p.t).join(' '))) / 2;
        const itens = k.map((p) => {
          const o = { t: p.t, px, on: modo === 'palavra' && n === q.k };
          px += mede(p.t) + esp;
          n++;
          return o;
        });
        x.strokeStyle = '#000';
        x.lineWidth = c * 0.2;
        x.shadowColor = '#000a';
        x.shadowBlur = c * 0.22;
        for (const o of itens) x.strokeText(o.t, o.px, ly);
        x.shadowBlur = 0;
        for (const o of itens) (x.fillStyle = o.on ? '#ffd02e' : '#fff'), x.fillText(o.t, o.px, ly);
      });
      feito = chave;
      return { im: cv, y, w, h: alto, chave };
    };
  }

  const L = { pedacos, wav, devolve, frases, texto, corrige, em, linhas, desenhista };
  if (typeof module === 'object' && module.exports) module.exports = L;
  else globalThis.RXLegenda = L;
})();
