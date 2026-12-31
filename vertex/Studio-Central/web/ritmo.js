/* O ritmo da mesa: quem recebe, quem trabalha, quem devolve e o que depende do Daniel.
   Só tela e sem IA: compara o estado novo com o anterior. A conta fica separada do desenho para poder ser testada. */
(() => {
'use strict';
const VIAGEM = 4200; // tempo em que o documento aparece indo ou voltando
/** Quem está com a mão na massa agora: { id: { texto, m } }. */
function ocupados(P) {
  const o = new Map(), poe = (id, texto, m = '') => { if (id > 0 && !o.has(id)) o.set(id, { texto, m }); };
  for (const m of P.missoes || []) if (m.estado === 'running' || P.fazendo?.includes(m.id)) poe(m.dono, m.etapa || m.titulo, m.id);
  for (const f of P.fluxos || []) if (!f.fim) for (const x of f.passos) if (x.estado === 'agora') poe(x.quem, x.nome, x.m || f.m);
  for (const k of Object.keys(P.mesa || {})) poe(+k.split('.')[0], 'Trabalhando no PC');
  for (const id of P.falando || []) poe(id, 'Respondendo você');
  for (const b of P.obras || []) if (b.estado === 'trabalhando' && !b.velho) poe(b.dono, b.titulo);
  return o;
}
/** Guarda o que viu da última vez. Na primeira leitura ninguém viaja: quem já trabalhava só pisca. */
function criarRitmo() {
  let antes = null; const viagem = new Map();
  return (P, agora = Date.now()) => {
    const o = ocupados(P);
    if (antes) { for (const id of o.keys()) if (!antes.has(id)) viagem.set(id, { fase: 'indo', ate: agora + VIAGEM }); for (const [id, x] of antes) if (!o.has(id)) viagem.set(id, { fase: 'volta', ate: agora + VIAGEM, x }); }
    antes = o; const r = new Map();
    for (const [id, x] of o) { const v = viagem.get(id); r.set(id, v?.fase === 'indo' && v.ate > agora ? { fase: 'indo', texto: 'Recebendo o pedido', m: x.m } : { fase: 'trab', ...x }); }
    for (const [id, v] of viagem) { if (v.ate <= agora) viagem.delete(id); else if (v.fase === 'volta' && !o.has(id)) r.set(id, { fase: 'volta', texto: 'Devolvendo para o Jarvis', m: v.x.m }); }
    return { pessoas: r, proxima: Math.min(...[...viagem.values()].map((v) => v.ate)) };
  };
}
const FAZ = { aprova: 'aprovar o texto', legenda: 'aprovar a legenda', posta: 'postar' };
/** O que acontece depois que ele fizer a parte dele, lido do próprio fluxo. */
function depois(f, k, nome) { const p = f.passos[f.passos.findIndex((x) => x.k === k) + 1]; return p ? `Depois: ${p.nome.toLowerCase()}, com ${p.quem < 0 ? 'você' : nome(p.quem)}.` : 'É o último passo.'; }
/** Tudo o que espera o Daniel, uma linha por peça, dizendo o que fazer. */
function espera(P, efeito = () => '') {
  const h = new Date(), hoje = `${h.getFullYear()}-${String(h.getMonth() + 1).padStart(2, '0')}-${String(h.getDate()).padStart(2, '0')}`, l = [], ja = new Set(), fx = (P.fluxos || []).filter((f) => !f.fim), nome = (id) => P.equipe?.find((p) => p.id === id)?.nome || 'A equipe';
  for (const m of P.missoes || []) { if (P.fazendo?.includes(m.id)) continue; const f = fx.find((x) => x.m === m.id || x.legendaM === m.id), erro = m.producao?.erro && m.semResultado && m.estado !== 'running' ? m.producao.erro : '';
    if (m.estado !== 'awaiting_approval' && !erro) continue; ja.add(m.id);
    const en = !erro && P.entrevistas?.[m.id]; if (en) { l.push({ faz: `responder ${en.n ? `${en.n - en.itens.filter((q) => q.r || q.pulou).length || en.n} ${en.n === 1 ? 'pergunta' : 'perguntas'}` : 'umas perguntas'} de ${nome(m.dono)}`, titulo: m.titulo, depois: `Depois: ${nome(m.dono)} termina o texto com as suas respostas.`, dono: m.dono, m: m.id, en: true, bt: 'Responder', fluxo: f?.id || '' }); continue; }
    l.push({ faz: erro ? 'tentar de novo' : m.semResultado ? 'levar o pedido ao chat' : f?.legendaM === m.id ? FAZ.legenda : f ? FAZ.aprova : 'ler e aprovar', titulo: m.titulo, depois: erro || (f && !m.semResultado ? depois(f, f.legendaM === m.id ? 'legenda' : 'aprova', nome) : efeito(m)), dono: m.dono, m: m.id, bt: erro || m.semResultado ? 'Resolver' : 'Ler e decidir', fluxo: f?.id || '', erro: !!erro }); }
  for (const f of fx) { const a = f.passos.find((x) => x.k === f.passo); if (a?.estado !== 'voce' || ja.has(f.m) || f.adiado > hoje) continue; l.push({ faz: FAZ[a.k] || (f.app === 'ponto' ? 'gravar' : f.app === 'motor' ? 'exportar no Editorex' : 'montar a arte'), titulo: (f.teste ? 'Teste: ' : '') + f.tema, depois: a.diz || depois(f, a.k, nome), dono: a.quem, fx: f.formato, bt: 'Abrir', fluxo: f.id }); }
  for (const r of P.conselho || []) if (['decidir', 'colar'].includes(r.estado)) l.push({ faz: r.estado === 'decidir' ? 'decidir o que o Conselho propôs' : 'trazer a resposta do Conselho', titulo: r.tema, depois: '', dono: 0, href: '#conselho', bt: 'Abrir' });
  const teste = (x) => fx.some((f) => f.id === x.fluxo && f.teste); return [...l.filter((x) => !teste(x)), ...l.filter(teste)]; // teste fica por último
}
/** Recado de quem mexe nos aplicativos não é tarefa: fica à parte, e só enquanto é novo. O resto está em Engenharia. */
const recados = (P, agora = Date.now()) => (P.obras || []).filter((b) => b.estado === 'esperando' && agora - new Date(b.atualizado || 0) < 48 * 36e5).map((b) => ({ titulo: b.titulo, diz: b.agora || '', ob: b.id }));
/** O que um setor mostra: quem trabalha vem antes de quem espera, e o chefe aparece quando ninguém se mexe. */
function setor(gente, pessoas, fila) {
  const ordem = { indo: 0, trab: 1, volta: 2 }, at = gente.filter((p) => pessoas.has(p.id)).sort((a, b) => ordem[pessoas.get(a.id).fase] - ordem[pessoas.get(b.id).fase]), ids = new Set(gente.map((p) => p.id)), es = fila.filter((x) => ids.has(x.dono)), chefe = gente.find((p) => p.chefe) || gente[0];
  if (at.length) { const x = pessoas.get(at[0].id); return { fase: x.fase, p: at[0], texto: x.texto, m: x.m, mais: at.length - 1, espera: es.length }; }
  if (es.length) return { fase: 'voce', p: gente.find((p) => p.id === es[0].dono), texto: 'Sua vez: ' + es[0].faz, item: es[0], mais: 0, espera: es.length };
  return { fase: '', p: chefe, texto: 'Livre', mais: 0, espera: 0 };
}
globalThis.D27Ritmo = { VIAGEM, ocupados, criarRitmo, espera, setor, recados };
if (typeof document === 'undefined') return;

/* ---------- desenho ---------- */
const K = () => window.D27Central, le = criarRitmo(); let R = { pessoas: new Map() }, F = [], relogio = 0;
const foto = (p, t) => `<img src="retratos/p${String(p.id).padStart(2, '0')}.webp" alt="" width="${t}" height="${t}">`;
const abre = (x) => x.en ? `data-en="abre" data-id="${K().e(x.m)}"` : x.m ? `data-ritmo-m="${K().e(x.m)}"` : x.fx ? `data-px="linha" data-f="${x.fx}" data-id="${K().e(x.fluxo)}"` : `data-ritmo-ir="${x.href}"`;
function atualiza(P, efeito) { R = le(P); F = espera(P, efeito); clearTimeout(relogio); if (Number.isFinite(R.proxima)) relogio = setTimeout(() => { if (K()?.tela() === 'hoje' && document.activeElement?.id !== 'cq') K().pinta(); }, Math.max(60, R.proxima - Date.now() + 40)); }
/** O caminho só aparece aqui quando a peça não tem fluxo: com fluxo, ele já está em Conteúdo em produção. */
function passos(P, x) { const m = x.fluxo ? null : P.missoes.find((y) => y.id === x.m), l = m?.etapas.length > 1 ? m.etapas.map((s, i) => [s.nome, s.quem, i < (m.indice ?? m.feitas) ? 'ok' : i === (m.indice ?? m.feitas) ? 'ag' : '']) : [];
  let achou = false; return l.length ? `<ol>${l.slice(0, 7).map(([n, q, c]) => { if (c === 'ag') { if (achou) c = ''; achou = true; } return `<li class="${c}" ${c === 'ag' ? 'aria-current="step"' : ''}><b>${K().e(n)}</b><small>${K().e(q)}</small></li>`; }).join('')}</ol>` : ''; }
function faixa(P) {
  const e = K().e, x = F[0], tr = [...R.pessoas].map(([id, y]) => [P.equipe.find((p) => p.id === id), y]).filter(([p]) => p), diz = ([p, y]) => ({ indo: `Jarvis está passando o pedido para ${p.nome}`, volta: `${p.nome} terminou e está devolvendo ao Jarvis` })[y.fase] || `${p.nome} está trabalhando: ${y.texto}`;
  const anda = tr.length ? `<p class="rt-an"><i></i><span class="priv">${e(diz(tr[0]))}${tr.length > 1 ? `, e mais ${tr.length - 1}` : ''}${x ? '' : '. Você não precisa fazer nada.'}</span></p>` : '';
  if (!x) return tr.length ? `<section class="rt-f">${anda}</section>` : '<section class="rt-f"><p class="rt-an">Ninguém está trabalhando e nada espera você.</p></section>';
  return `<section class="rt-f voce"><div class="rt-v"><div><h2>Sua vez: ${e(x.faz)}</h2><p class="priv" title="${e(x.titulo)}">${e(x.titulo)}</p>${x.depois ? `<p class="rt-d priv">${e(x.depois)}</p>` : ''}</div><button class="rt-b" ${abre(x)}>${x.bt}</button>${F.length > 1 ? `<button class="rt-b liso" data-ritmo="fila">Mais ${F.length - 1}</button>` : ''}</div>${passos(P, x)}</section>${anda ? `<section class="rt-f fina">${anda}</section>` : ''}`;
}
function cartao(P, k, cor, gente, funcao) {
  const e = K().e, v = setor(gente, R.pessoas, F), p = v.p, outros = gente.filter((x) => x !== p), faces = outros.slice(0, 3), alvo = v.item ? abre(v.item) : v.m ? `data-m="${e(v.m)}"` : `data-p="${p.id}"`;
  return `<section class="setor rt-s ${{ indo: 'anda', trab: 'anda', volta: 'anda', voce: 'espera' }[v.fase] || ''}" data-setor="${k}" data-fase="${v.fase}" style="--s:${cor}"><button class="rt-t" data-ritmo="time" data-k="${k}" aria-label="${e(p.areaNome)}: ver ${gente.length} pessoas"><b>${e(p.areaNome)}</b><span>${faces.map((x) => foto(x, 24)).join('')}${outros.length > 3 ? `<em>+${outros.length - 3}</em>` : ''}</span></button><button class="rt-q" ${alvo}><i>${foto(p, 52)}</i><span><b>${e(p.nome)}</b><small class="priv">${e(v.fase ? v.texto : funcao(p))}</small>${v.mais ? `<small>e mais ${v.mais} trabalhando</small>` : v.fase !== 'voce' && v.espera ? `<small class="rt-e">${v.espera} ${v.espera > 1 ? 'esperam' : 'espera'} você</small>` : ''}</span></button></section>`;
}
function lista(P, k, q = '') { const e = K().e, n = q.toLowerCase(), ids = P.equipe.filter((p) => p.area === k), peso = (p) => (R.pessoas.has(p.id) ? 0 : F.some((x) => x.dono === p.id) ? 1 : 2); return ids.filter((p) => `${p.nome} ${p.papel}`.toLowerCase().includes(n)).sort((a, b) => peso(a) - peso(b)).map((p) => { const y = R.pessoas.get(p.id), x = F.find((z) => z.dono === p.id); return `<div class="rt-l ${y ? 'on' : x ? 'vo' : ''}"><button data-p="${p.id}">${foto(p, 42)}<span><b>${e(p.nome)}</b><small class="priv">${e(y ? y.texto : x ? 'Sua vez: ' + x.faz : p.papel)}</small></span></button>${x ? `<button class="d-bt" ${abre(x)}>${x.bt}</button>` : ''}</div>`; }).join('') || '<p class="d-2">Ninguém com esse nome aqui.</p>'; }
document.addEventListener('click', (ev) => { const b = ev.target.closest?.('[data-ritmo],[data-ritmo-ir],[data-ritmo-m]'); if (!b) return; const P = K().P(), e = K().e;
  if (b.dataset.ritmoM) return K().fichaM(b.dataset.ritmoM); // lê e decide ali mesmo, sem trocar de tela
  if (b.dataset.ritmoIr) { K().fecha(); location.hash = b.dataset.ritmoIr; return; }
  if (b.dataset.ritmo === 'fila') return K().folha('Esperam você', `<p class="d-2">${F.length === 1 ? 'É só isto.' : F.length ? `São ${F.length}. Faça de cima para baixo.` : 'Nada espera você.'}</p>${F.map((x) => `<div class="rt-l vo"><div><span><b>${e(x.faz[0].toUpperCase() + x.faz.slice(1))}</b><small class="priv">${e(x.titulo)}</small></span></div><button class="d-bt" ${abre(x)}>${x.bt}</button></div>`).join('')}${((r) => r.length ? `<h3 class="d-h3" style="margin-top:26px">Recados dos seus aplicativos</h3><p class="d-2">Não travam nada. Leia quando quiser.</p>${r.map((x) => `<div class="rt-l"><div><span><b>${e(x.titulo)}</b><small class="priv">${e(x.diz)}</small></span></div><button class="d-bt" data-ob="abre" data-id="${e(x.ob)}">Ver</button></div>`).join('')}` : '')(recados(P))}`, '', 'sobre');
  if (b.dataset.ritmo === 'time') { const k = b.dataset.k, l = P.equipe.filter((p) => p.area === k); K().folha(l[0].areaNome, `<p class="d-2">${l.length} pessoas. Quem está trabalhando aparece primeiro.</p>${l.length > 7 ? `<label class="d-campo" style="margin:12px 0"><input id="rt-bu" data-k="${k}" placeholder="Procurar por nome ou função" aria-label="Procurar"></label>` : ''}<div id="rt-li">${lista(P, k)}</div>`, '', 'sobre'); } });
document.addEventListener('input', (ev) => { if (ev.target.id === 'rt-bu') document.querySelector('#rt-li').innerHTML = lista(K().P(), ev.target.dataset.k, ev.target.value); });
Object.assign(globalThis.D27Ritmo, { atualiza, depois: (P, m) => { const f = P.fluxos?.find((x) => !x.fim && x.m === m.id); return f ? 'Se aprovar: ' + depois(f, 'aprova', (id) => P.equipe.find((p) => p.id === id)?.nome || '').replace('Depois: ', 'vai para ') : ''; }, faixa, cartao, fila: () => F });
})();
