// Transforma os registros do Studio em (1) mapa 3D e (2) painel do dono. Função pura: não lê disco nem rede.
import { destinos } from './pontes.mjs';
import { NOVO, ANTIGO } from './nomes.mjs';
const H = 3600e3, D = 24 * H;
export const AREAS = {
  estrategia: ['Estratégia', [14, 15, 9, 13, 8, 32]], inteligencia: ['Inteligência', [11, 1, 10, 26, 34]], editorial: ['Editorial', [29, 2, 3, 19, 6]],
  audiovisual: ['Audiovisual', [4, 20, 21, 24, 28]], arte: ['Direção de arte', [7, 17, 22, 23, 30]], social: ['Social', [5, 12]], tecnologia: ['Engenharia', [16, 33, 25, 27, 31]],
};
const LOCAIS = [[0, 'G', 'Caio', 'Gerência'], [8, 'S', 'Lia', 'Secretaria'], [6, 'L', 'Mei', 'Legendas'], [10, 'A', 'Otávio', 'Acervo'], [13, 'P', 'Tom', 'Produtos'], [32, 'I', 'Íris', 'RH e entrevistadora'], [33, 'D', 'Igor', 'Designer de interface'], [34, 'R', 'Argos', 'Guardião das referências']];
const areaDe = (id) => Object.keys(AREAS).find((k) => AREAS[k][1].includes(id)) || 'tecnologia';
export const limpa = (s, n = 1e6) => String(s ?? '').replace(/(?:sk-[\w-]{20,}|gh[pousr]_\w{20,}|github_pat_\w{20,}|AIza[\w-]{30,}|xox[baprs]-[\w-]{15,})/g, '[credencial removida]').replace(/((?:senha|password|token|secret|api[_ -]?key)\s*[:=]\s*)\S+/gi, '$1[omitido]').slice(0, n);
/** "22/12/2026, 22:12:53" ou "22/12/2026 22:12" -> ms (hora local) */
export function dataBR(s) { const m = /(\d{2})\/(\d{2})\/(\d{4}),?\s+(\d{2}):(\d{2})(?::(\d{2}))?/.exec(String(s || '')); return m ? new Date(+m[3], m[2] - 1, +m[1], +m[4], +m[5], +(m[6] || 0)).getTime() : null; }
const iso = (t) => (t ? new Date(t).toISOString() : undefined);
const diaLocal = (t) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
export const diasEntre = (dia, agora) => { const [a, m, d] = dia.split('-').map(Number), x = new Date(agora); return Math.round((Date.UTC(x.getFullYear(), x.getMonth(), x.getDate()) - Date.UTC(a, m - 1, d)) / D); };
const curto = (s, n = 90) => { s = limpa(s).replace(/\s+/g, ' ').trim(); if (s.length <= n) return s; const c = s.slice(0, n), k = c.lastIndexOf(' '); return (k > n * 0.6 ? c.slice(0, k) : c).replace(/[,.;:]$/, '') + '…'; };
/** Título curto: primeira frase do pedido */
const semFormato = (s) => String(s ?? '').split(/\n?ENTREGA:/)[0];
const titulo = (s) => { const t = limpa(semFormato(s)).replace(/\s+/g, ' ').trim(), m = /^(.{12,86}?[.?!])(\s|$)/.exec(t); return m ? m[1].replace(/\.$/, '') : curto(t, 84); };

export function pessoas(equipe) {
  const l = equipe.map((p) => ({ ...p, name: { 28: 'Theo', 29: 'Cora' }[p.id] || p.name, role: { 28: 'Reels cotidianos', 29: 'Carrossel completo' }[p.id] || p.role }));
  for (const [id, num, name, role] of LOCAIS) if (!l.some((p) => p.id === id)) l.push({ id, num, name, role });
  return l.map((p) => ({ ...p, antigo: ANTIGO[p.id], name: NOVO[p.id] || p.name }));
}

function missoesDe({ studio, expediente, nome }, agora) {
  const out = [];
  for (const m of studio.missions || []) {
    const ts = m.tasks || [], idx = ts.findIndex((t) => t.status !== 'Concluída'), t = ts[idx], ult = Math.max(0, ...(m.log || []).slice(0, 4).map((x) => dataBR(x) || 0));
    const parada = ult ? Math.floor((agora - ult) / D) : 0, exec = t?.status === 'Em execução';
    let e = m.done ? 'completed' : !t ? 'awaiting_approval' : t.status === 'Em revisão' ? 'awaiting_approval' : exec ? (parada >= 1 ? 'queued' : 'running') : 'queued';
    const prazo = t?.date || m.date || '';
    out.push({ id: m.id, origem: 'missao', titulo: titulo(m.title), pedido: limpa(m.title, 4000), tipo: m.flow, estado: e, prioridade: m.priority, prazo, atraso: prazo && !m.done ? Math.max(0, diasEntre(prazo, agora)) : 0,
      dono: t ? t.owner : null, donoNome: t ? nome(t.owner) : '', etapa: t?.name || (m.done ? 'Aprovada' : 'Aprovação final'), indice: idx, situacao: t?.status || '', feitas: ts.filter((x) => x.status === 'Concluída').length, total: ts.length, parada, ultimo: ult,
      semInicio: !m.done && ts.every((x) => x.status === 'Pendente'), versao: (m.files || []).length, texto: limpa(t?.result || m.files?.[0] || '', 30000), final: !t && !m.done, erro: m.error ? limpa(m.error, 200) : '',
      etapas: ts.map((x) => ({ nome: x.name, quem: nome(x.owner), dono: x.owner, estado: x.status, texto: limpa(x.result || '', 12000) })), historico: (m.log || []).slice(0, 12).map((x) => limpa(x, 300)) });
  }
  for (const w of expediente) {
    const a = w.auto, cancel = a?.step === 'Cancelada por Daniel', ult = dataBR(w.at) || 0; if (cancel) continue;
    const e = { Convocado: 'queued', 'Em andamento': 'running', 'Aguardando Daniel': 'awaiting_approval', 'Em revisão': 'awaiting_approval', Concluído: 'completed' }[w.status] || 'unknown';
    const dono = a ? (a.current ?? a.lead) : w.ids?.find((i) => i && i !== 8) ?? 0, parada = ult ? Math.floor((agora - ult) / D) : 0;
    out.push({ id: 'EXP-' + w.id, num: w.id, rev: w.rev, origem: 'expediente', auto: !!a, titulo: titulo(w.title), pedido: limpa(semFormato(w.title), 4000), tipo: a?.kind || 'Tarefa', estado: e, prazo: w.date || '', atraso: w.date && e !== 'completed' ? Math.max(0, diasEntre(w.date, agora)) : 0, dono, donoNome: nome(dono), etapa: a?.step || w.status, situacao: w.status, feitas: a?.parts?.length || (e === 'completed' ? 1 : 0), total: Math.max(1, a?.prompts?.length || 1), parada, ultimo: ult, versao: (a?.versions?.length || 0) + (a?.result ? 1 : 0), texto: limpa(a?.result || a?.draft || '', 30000), revisao: limpa(a?.review || '', 6000), semResultado: !!a && !a.result, chat: a?.ticket && !a.ticket.response ? { url: a.ticket.url, pedido: a.ticket.prompt } : a?.engine === 'manual' && !a.result ? { url: '', pedido: a.prompts?.[0]?.prompt || '' } : null, etapas: (a?.prompts || []).map((p) => ({ nome: 'Apoio', quem: nome(p.id), dono: p.id, estado: a.parts?.some((q) => q.id === p.id) ? 'Concluída' : 'Pendente', texto: limpa(a.parts?.find((q) => q.id === p.id)?.text || '', 12000) })), historico: (w.history || []).slice(0, 12).map((x) => limpa(x, 300)), logs: w.history || [], motor: a?.engine || '', fontesComuns: (a?.fontesComuns || []).filter(f=>Number.isSafeInteger(f.id)).map(f=>({id:f.id,dia:limpa(f.dia,10)})), participantes: [...new Set((a?.parts || []).map(x=>x.id).filter(Number.isInteger))] });
  }
  return out;
}

export function numeros(ig) {
  const h = ig?.history || {}, dias = Object.keys(h).sort(); if (!dias.length) return null;
  const M = ['views', 'reach', 'saved', 'shares'], soma = (o, k, ids) => ids.reduce((n, i) => n + (Number(o[i]?.[k]) || 0), 0), serie = [];
  for (let i = 1; i < dias.length; i++) { // só compara as MESMAS publicações, para não confundir post antigo recém-importado com crescimento
    const a = h[dias[i - 1]], b = h[dias[i]], com = Object.keys(b).filter((k) => a[k]), novos = Object.keys(b).filter((k) => !a[k]);
    serie.push({ dia: dias[i], de: dias[i - 1], posts: com.length, novos: novos.length, novosViews: soma(b, 'views', novos), ...Object.fromEntries(M.map((k) => [k, soma(b, k, com) - soma(a, k, com)])) });
  }
  const ult = dias.at(-1), ant = dias.at(-2), T = { REELS: 'Reel', VIDEO: 'Reel', CAROUSEL_ALBUM: 'Carrossel', IMAGE: 'Imagem' };
  const posts = Object.keys(h[ult]).map((id) => { const p = ig.posts?.[id] || {}, v = h[ult][id]; return { id, url: p.url || '', texto: curto(p.caption || 'Sem legenda', 88), dia: p.date || '', tipo: T[String(p.type || '').toUpperCase()] || p.type || 'Outro', views: v.views || 0, reach: v.reach || 0, saved: v.saved || 0, shares: v.shares || 0, novo: !!ant && !h[ant][id], ganho: ant && h[ant][id] ? (v.views || 0) - (h[ant][id].views || 0) : null }; });
  const med = (l) => { l = [...l].sort((a, b) => a - b); const n = l.length; return n ? (n % 2 ? l[(n - 1) / 2] : (l[n / 2 - 1] + l[n / 2]) / 2) : 0; }, tipos = {};
  for (const p of posts) (tipos[p.tipo] ||= []).push(p);
  const total = Object.fromEntries(M.map((k) => [k, posts.reduce((n, p) => n + p[k], 0)]));
  return { dia: ult, de: ant || null, total, posts, serie, porTipo: Object.entries(tipos).map(([tipo, l]) => ({ tipo, n: l.length, mediana: Math.round(med(l.map((p) => p.views))), salvosPorMil: l.some((p) => p.reach) ? +(l.reduce((n, p) => n + p.saved, 0) / Math.max(1, l.reduce((n, p) => n + p.reach, 0)) * 1000).toFixed(1) : null })).sort((a, b) => b.mediana - a.mediana), relatorios: (ig.reports || []).slice().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 7).map((r) => ({ dia: r.date, titulo: limpa(r.title, 200), texto: limpa(r.text, 12000), ideias: (r.ideas || []).slice(0, 10).map((x) => limpa(x, 500)) })) };
}

export function montar({ studio, expediente = [], lembretes = [], notas = [], radar = null, equipe = [], docs = [], memorias = [], metas = [], hermes = new Set(), agora = Date.now() }) {
  const time = pessoas(equipe), P = new Map(time.map((p) => [p.id, p])), nome = (i) => P.get(i)?.name || studio.agents?.find((a) => a.id === i)?.name || 'Sem responsável';
  const mis = missoesDe({ studio, expediente, nome }, agora); for (const m of mis) { m.destinos = destinos(m.titulo, m.texto); if (hermes.has(m.num) && m.semResultado) Object.assign(m, { estado: 'running', etapa: 'A equipe está trabalhando', parada: 0, chat: null }); }
  const abertas = mis.filter((m) => m.estado !== 'completed');
  const decisoes = abertas.filter((m) => m.estado === 'awaiting_approval').sort((a, b) => b.atraso - a.atraso || b.parada - a.parada);
  const alertas = abertas.filter((m) => m.estado !== 'awaiting_approval' && (m.atraso || m.parada >= 2)).sort((a, b) => b.atraso - a.atraso || b.parada - a.parada);
  const ig = numeros(studio.instagram), hoje = diaLocal(agora), carga = new Map();
  for (const m of abertas) if (m.dono != null) carga.set(m.dono, [...(carga.get(m.dono) || []), m]);
  const estAg = (id) => { const l = carga.get(id) || []; return l.some((m) => m.estado === 'running') ? 'running' : l.some((m) => m.estado === 'awaiting_approval') ? 'awaiting_approval' : l.length ? 'queued' : 'idle'; };
  // ---------- mapa ----------
  const nodes = [{ id: 'p:d27', type: 'project', label: 'D27 Agência' }], edges = [], liga = (source, target, type, origin) => edges.push({ id: `e:${type}:${source}:${target}`, source, target, type, ...(origin ? { origin } : {}) });
  nodes.push({ id: 'o:0', type: 'orchestrator', label: 'Caio', role: 'Gerência', parentId: 'p:d27', status: estAg(0), updatedAt: iso(agora) });
  for (const [k, [label]] of Object.entries(AREAS)) nodes.push({ id: 'd:' + k, type: 'department', label, parentId: 'p:d27' });
  for (const p of time) if (p.id !== 0) nodes.push({ id: 'a:' + p.id, type: 'agent', label: p.name, role: p.role, parentId: 'd:' + areaDe(p.id), status: estAg(p.id), description: p.url ? 'Tem conversa própria no ChatGPT.' : 'Função local, sem conversa própria.' });
  const ids = new Set(nodes.map((n) => n.id)), alvo = (i) => (i === 0 ? 'o:0' : ids.has('a:' + i) ? 'a:' + i : 'o:0');
  for (const m of [...abertas, ...mis.filter((x) => x.estado === 'completed').sort((a, b) => b.ultimo - a.ultimo).slice(0, 6)]) {
    nodes.push({ id: 'm:' + m.id, type: m.estado === 'awaiting_approval' ? 'decision' : 'mission', label: m.titulo, assigneeId: alvo(m.dono ?? 0), status: m.estado, step: m.parada >= 1 && m.estado === 'queued' ? `${m.etapa}, parada há ${m.parada} ${m.parada === 1 ? 'dia' : 'dias'}` : m.etapa, updatedAt: iso(m.ultimo), dueAt: m.prazo ? new Date(m.prazo + 'T23:59:00').toISOString() : undefined, description: curto(m.pedido, 400) });
    liga('m:' + m.id, alvo(m.dono ?? 0), 'assigned_to');
    for (let i = 1; i < m.etapas.length; i++) { const a = alvo(m.etapas[i - 1].dono), b = alvo(m.etapas[i].dono); if (a !== b && a !== 'o:0' && b !== 'o:0' && !edges.some((e) => e.type === 'hands_off_to' && e.source === a && e.target === b)) liga(a, b, 'hands_off_to'); }
  }
  for (const d of docs) nodes.push({ id: d.id, type: 'document', label: d.nome, parentId: 'd:' + d.area, tags: [d.fonte], uri: d.fonte + ': ' + d.caminho });
  for (const [a, b] of docs.flatMap((d) => d.liga.map((x) => [d.id, x]))) liga(a, b, 'references');
  for (const m of memorias) if (ids.has(alvo(m.id))) { nodes.push({ id: 'mem:' + m.id, type: 'document', label: 'Conversa com ' + nome(m.id), parentId: 'd:' + areaDe(m.id), tags: ['conversa'], description: `${m.messages} mensagens guardadas${m.partial ? ', recuperação parcial' : ''}.` }); liga('mem:' + m.id, alvo(m.id), 'references'); }
  for (const g of metas) nodes.push({ id: 'g:' + g.id, type: 'goal', label: g.titulo, parentId: 'p:d27', description: g.atual == null ? 'Falta informar o número atual.' : `${g.atual} de ${g.alvo}` });
  // ---------- painel ----------
  const frases = []; if (decisoes.length) frases.push(decisoes.length === 1 ? 'Uma decisão espera você' : `${decisoes.length} decisões esperam você`);
  const atr = abertas.filter((m) => m.atraso).length; if (atr) frases.push(atr === 1 ? 'uma missão está atrasada' : `${atr} missões estão atrasadas`);
  const s = ig?.serie.at(-1); if (s) frases.push(`${s.views >= 0 ? '+' : ''}${s.views.toLocaleString('pt-BR')} visualizações na última coleta`);
  const fr = frases.join(', '); // só a primeira letra em maiúscula
  return {
    prontas: mis.filter((m) => m.estado === 'completed' && m.texto).sort((a, b) => b.ultimo - a.ultimo).slice(0, 300),
    mapa: { schemaVersion: 'd27.visual/0.1', mode: 'live', connection: 'connected', generatedAt: iso(agora), nodes, edges },
    painel: { hoje, agora, memoriaComum: notas.filter(n=>n.kind==="Referência").slice(0,4).map(n=>({id:n.id,dia:limpa(n.day,10)})), resumo: fr ? fr[0].toUpperCase() + fr.slice(1) + '.' : 'Nada pendente nos registros do Studio.', decisoes, alertas, missoes: abertas.sort((a, b) => (b.estado === 'awaiting_approval') - (a.estado === 'awaiting_approval') || b.atraso - a.atraso || b.parada - a.parada), concluidas: mis.filter((m) => m.estado === 'completed').sort((a, b) => b.ultimo - a.ultimo).slice(0, 12), instagram: ig, metas,
      tendencias: radar ? { dia: radar.day, idade: diasEntre(radar.day, agora), itens: radar.itens.slice(0, 10).map((x) => ({ titulo: limpa(x.title, 120), volume: x.volume, url: x.url })) } : null,
      lembretes: lembretes.filter((x) => !x.done).map((x) => ({ id: x.id, titulo: limpa(x.title, 300), quando: x.due || '' })), ideias: notas.filter((n) => n.kind === 'Ideia').slice(0, 12).map((n) => ({ id: n.id, texto: limpa(n.body, 600), dia: n.day })), atas: (studio.minutes || []).slice(0, 8).map((m) => ({ quando: m.at, quem: limpa(m.people, 120), texto: limpa(m.content, 6000) })),
      equipe: time.map((p) => ({ id: p.id, num: p.num, nome: p.name, ...(p.antigo ? { antigo: p.antigo } : {}), papel: p.role, area: p.id === 0 ? 'gerencia' : areaDe(p.id), areaNome: p.id === 0 ? 'Gerência' : AREAS[areaDe(p.id)][0], estado: estAg(p.id), url: p.url || '', missoes: (carga.get(p.id) || []).map((m) => m.id), memoriaParcial: !!memorias.find(m=>m.id===p.id)?.partial, mensagens: memorias.find((m) => m.id === p.id)?.messages || 0 })) },
  };
}

/** Documentos da biblioteca: tira cópias iguais, escolhe área e acha referências explícitas a outros documentos. */
export function documentos(linhas) {
  const visto = new Map(), l = [];
  for (const x of [...linhas].sort((a, b) => (a.source === 'Acervo' ? 0 : 1) - (b.source === 'Acervo' ? 0 : 1))) { const base = x.name.split('/').pop(), k = base + '|' + x.body.trim(); if (/^INDEX\.md$/i.test(base) || visto.has(k)) continue; visto.set(k, 1); l.push({ ...x, base }); }
  const R = [[/youtube|reels|roteir|teleprompter|retencao|video|embalagem/i, 'audiovisual'], [/arte|design|canva|capa|estatico|visual|foto/i, 'arte'], [/pesquis|tendenc|verific|analist|metric|referenc|dados/i, 'inteligencia'], [/stories|comunidade|cta/i, 'social'], [/posicion|valores|pilares|estrateg|planej|cerebro|editor-chefe|calend/i, 'estrategia'], [/escrita|copy|legend|narrad|corpo|revis|voz|carross|contracapa/i, 'editorial']];
  const docs = l.map((x) => ({ id: 'doc:' + x.source + ':' + x.name, chave: [x.name, x.source], nome: nomeDoc(x), caminho: x.name, fonte: x.source, area: (R.find(([r]) => r.test(x.base)) || R.find(([r]) => r.test(x.name)) || [0, 'tecnologia'])[1], liga: [] }));
  const porBase = new Map(); l.forEach((x, i) => { const k = x.base.replace(/\.(md|txt)$/i, '').toLowerCase(); if (k !== 'skill' && !porBase.has(k)) porBase.set(k, docs[i].id); });
  l.forEach((x, i) => { const s = new Set(); for (const m of x.body.matchAll(/\[\[([^\]|#]+)|([\w\u00c0-\u017f-]+)\.md\b/g)) { const k = (m[1] || m[2]).split('/').pop().trim().toLowerCase(), o = porBase.get(k); if (o && o !== docs[i].id) s.add(o); } docs[i].liga = [...s].slice(0, 12); });
  return docs;
}
function nomeDoc(x) { const h = /^#\s+(.+)$/m.exec(x.body); let n = h ? h[1].trim() : x.base.replace(/\.(md|txt)$/i, '').replace(/[-_]+/g, ' '); if (/^skill$/i.test(n)) n = x.name.split('/').slice(-2)[0].replace(/[-_]+/g, ' '); n = n.replace(/[*_`]/g, ''); return n[0].toUpperCase() + n.slice(1, 70); }

// Leitura local para a Linha do tempo. A agenda não é evidência de execução.
export function integrarDiario(p) {
  const falando = new Set(p.falando || [])
  if (p.pensando) falando.add(0)
  const agenda = (p.lia?.agenda || []).filter(x => !x.feito && x.tipo !== 'post' &&
    Number.isFinite(x.ini) && x.fim > p.agora).sort((a,b)=>a.ini-b.ini)
  const porMissao = new Map(p.missoes.map(m=>[m.id,m.dono]))
  const fontes = new Map()
  for (const m of [...p.missoes,...p.concluidas]) {
    for (const id of m.participantes || []) {
      if (!fontes.has(id)) fontes.set(id,new Set())
      for (const f of m.fontesComuns || []) fontes.get(id).add(f.id)
    }
  }
  for (const a of p.equipe) {
    const tarefas = p.missoes.filter(m=>m.dono===a.id)
    const ativa = tarefas.find(m=>m.estado==='running')
    const espera = tarefas.find(m=>m.estado==='awaiting_approval')
    const atual = ativa || espera || tarefas[0]
    const estado = falando.has(a.id) ? 'Em conversa' : ativa ? 'Em execução' :
      espera?.motor==='linked' && espera.chat ? 'Aguardando retorno do chat' :
      espera?.semResultado ? 'Aguardando intervenção' : espera ? 'Aguardando aprovação' :
      atual?.estado==='queued' ? 'Na fila' : atual ? 'Pendente' : 'Sem atividade registrada'
    a.diario = {estado, missao:atual?.id || null, fontes:[...(fontes.get(a.id)||[])],
      proximo:agenda.find(x=>x.m && porMissao.get(x.m)===a.id)?.id ?? null}
  }
  p.proximosLia = agenda.slice(0,6).map(x=>x.id)
}
