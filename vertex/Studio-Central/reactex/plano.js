/* O plano do vídeo: a cada instante, o que aparece de Daniel e o que aparece do material comentado. Função pura.
   Item sem "quando" entra na fila automática. Item com quando { a, b } aparece naquele ponto da gravação dele (segundos da gravação, b pode faltar).
   Enquanto um item marcado aparece, a fila automática espera. */
(() => {
  const DIVISAO = { maior: 0.46, meio: 0.5, menor: 0.4, cheia: 0 },
    DUR_FOTO = 4;

  /** Instante da gravação para instante da fala já cortada. Se caiu em um corte, vale o começo do trecho seguinte. */
  function naFala(fala, s) {
    for (const f of fala) {
      if (s < f.a) return f.t;
      if (s <= f.b) return f.t + s - f.a;
    }
    const u = fala.at(-1);
    return u ? u.t + u.b - u.a : 0;
  }

  function montaPlano({ trechos, itens = [], formato = 'maior', abre = 0, acaba = 'segue' }) {
    let voz = 0;
    const fala = trechos.map((p) => {
      const c = { t: voz, a: p.a, b: p.b };
      voz += p.b - p.a;
      return c;
    });
    const de = (p) => (p.tipo === 'video' ? Math.max(0, Math.min(p.de || 0, p.dur - 0.2)) : 0),
      resta = (p) => p.dur - de(p),
      divide = itens.length > 0 && DIVISAO[formato] > 0;

    // marcados: ficam presos ao ponto da fala
    const marcados = itens
      .map((p, i) => ({ p, i }))
      .filter(({ p }) => p.quando)
      .map(({ p, i }) => {
        const t = naFala(fala, p.quando.a),
          natural = p.tipo === 'video' ? resta(p) : DUR_FOTO,
          fim = p.quando.b != null ? naFala(fala, p.quando.b) : t + natural;
        return { i, t, fim: Math.min(voz, fim), de: de(p) };
      })
      .sort((a, b) => a.t - b.t || a.i - b.i);
    marcados.forEach((m, k) => (m.fim = Math.min(m.fim, marcados[k + 1]?.t ?? voz)));
    const vale = marcados.filter((m) => m.fim - m.t > 0.05),
      livre = Math.max(0, voz - vale.reduce((s, m) => s + m.fim - m.t, 0));

    // fila automática
    const fila = itens.map((p, i) => ({ p, i })).filter(({ p }) => !p.quando),
      primeiro = itens.findIndex((p) => p.tipo === 'video'),
      ini = abre && primeiro === 0 && !itens[0].quando ? Math.min(abre, resta(itens[0])) : 0,
      fotos = fila.filter(({ p }) => p.tipo === 'foto').length,
      videos = fila.reduce((s, { p }) => s + (p.tipo === 'video' ? resta(p) : 0), 0) - ini,
      cadaFoto = fotos ? (acaba === 'segue' ? Math.min(8, Math.max(2.5, (livre - Math.max(0, videos)) / fotos)) : DUR_FOTO) : 0;
    const monta = (pula) => {
      const l = [];
      let t = 0;
      for (const { p, i } of fila) {
        const j = i === 0 ? pula : 0,
          d = p.tipo === 'foto' ? cadaFoto : resta(p) - j;
        if (d > 0.05) l.push({ i, t, d, de: de(p) + j }), (t += d);
      }
      return { l, total: t };
    };
    let uma = monta(ini);
    const volta = monta(0);
    if (ini && !uma.l.length) uma = volta;

    const material = (s) => {
      if (!divide) return null;
      let gasto = 0;
      for (const m of vale) {
        if (s < m.t) break;
        if (s < m.fim) return { i: m.i, s: m.de + s - m.t };
        gasto += m.fim - m.t;
      }
      if (!fila.length) return null;
      let l = uma.l,
        j = s - gasto;
      if (j >= uma.total) {
        if (acaba === 'cheia' || !(volta.total > 0)) return null;
        l = volta.l;
        j = (j - uma.total) % volta.total;
      }
      let q = l[0];
      for (const g of l) if (g.t <= j + 1e-6) q = g;
      return q ? { i: q.i, s: q.de + Math.min(q.d, j - q.t) } : null;
    };
    const minha = (s) => {
      let c = fala[0];
      for (const f of fala) {
        if (f.t > s + 1e-6) break;
        c = f;
      }
      return Math.min(c.b, c.a + (s - c.t));
    };
    return {
      dur: ini + voz,
      ini,
      voz,
      fala,
      marcados: vale,
      em(p) {
        if (p < ini) return { abre: true, eu: null, mat: { i: 0, s: de(itens[0]) + p }, corte: 1 };
        const s = Math.min(voz, p - ini),
          mat = material(s);
        return { eu: minha(s), mat, corte: mat ? DIVISAO[formato] : 0 };
      },
    };
  }
  const L = { DIVISAO, DUR_FOTO, montaPlano, naFala };
  if (typeof module === 'object' && module.exports) module.exports = L;
  else globalThis.RXPlano = L;
})();
