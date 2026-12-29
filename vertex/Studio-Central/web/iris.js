// Íris (entrevista e equipe), as regras do Hermes e os recados da ronda. Só tela: tudo é decidido na Central.
(() => {
'use strict';
const K = window.D27Central; if (!K) return; const e = K.e, $ = (s, r = document) => r.querySelector(s), I = () => K.P()?.iris || {}, dia = (t) => (t ? new Date(t).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) : '');
const USO = [['publicar', 'Pode usar'], ['troca', 'Trocar nomes'], ['interno', 'Só para vocês'], ['nunca', 'Não usar']], SIT = { base: ['', 'Sem base ainda'], rende: ['ok', 'Rendendo'], observa: ['obs', 'Observar'], ajusta: ['aj', 'Ajustar'] };
let usos = {}, aba = 'inicio', desde = 0, de = '';
const caraI = (t) => `<img class="ir-r" src="retratos/p32.webp" alt="" width="${t}" height="${t}">`, nome = (id) => K.P().equipe.find((p) => p.id === id)?.nome || '';
const segundos = (s) => Math.min(600, Math.round((s.seg || 0) + (de === s.id + s.i ? (Date.now() - desde) / 1000 : 0))), relogio = (s) => { const r = Math.max(0, 600 - segundos(s)); return `${Math.floor(r / 60)}:${String(r % 60).padStart(2, '0')}`; };
function entrevista(s) {
  if (s.estado === 'usos') return `<p class="leitura">Entendi. Agora me diga como a equipe pode usar cada resposta. O que você não marcar fica só para nós.</p>${s.itens.filter((i) => !i.vazio).map((i) => { const t = i.falas.filter((f) => f.de === 'daniel').map((f) => f.texto).join(' '); return `<section class="ir-u"><b>${e(i.p)}</b><p class="priv">${e(t)}</p><div class="d-seg" role="group" aria-label="Uso">${USO.map(([k, n]) => `<button data-iris="uso" data-n="${i.n}" data-v="${k}" aria-pressed="${(usos[i.n] || i.uso || 'interno') === k}">${n}</button>`).join('')}</div></section>`; }).join('')}`;
  const it = s.itens[s.i], ult = it.falas.at(-1), antes = it.falas.slice(0, -1); return `<div class="ir-p"><span>${s.itens.map((_, i) => `<i class="${i < s.i ? 'ok' : i === s.i ? 'ag' : ''}"></i>`).join('')}</span><small>Pergunta ${s.i + 1} de ${s.itens.length}</small><small class="d-num" id="ir-t">${relogio(s)}</small></div>${antes.length ? `<div class="ir-a">${antes.map((f) => `<p class="priv ${f.de}">${e(f.texto)}</p>`).join('')}</div>` : ''}${ult.de === 'daniel' ? `<div class="ir-a"><p class="priv daniel">${e(ult.texto)}</p></div><p class="ir-q"><span class="pontos"><i></i><i></i><i></i></span></p>` : `<p class="ir-q priv">${e(ult.texto)}</p>`}`;
}
function inicio(x) {
  const pa = x.parecer || [];
  return `<p class="leitura">Eu faço cinco perguntas por vez, em até dez minutos. O que você conta vira material para a equipe escrever do seu jeito. Assunto de quartel fica fora.</p>${x.feitas < x.total ? `<section class="ir-c"><div><b>Próximo assunto: ${e(x.prox)}</b><small>${x.feitas} de ${x.total} perguntas respondidas${x.ultima ? `, a última em ${dia(x.ultima)}` : ''}</small></div><button class="d-bt is-principal" data-iris="comeca">Começar</button></section>` : ''}
  <h3 class="d-h3">Como a equipe está</h3>${pa.length ? pa.map((p) => `<div class="ir-l"><i class="${SIT[p.sit][0]}"></i><span><b>${e(nome(p.id))}</b><small>${SIT[p.sit][1]}, ${p.n} ${p.n === 1 ? 'entrega' : 'entregas'}</small>${p.motivos.map((m) => `<small>${e(m.titulo)}: ${e(m.porque)}</small>`).join('')}</span></div>`).join('') : '<p class="d-2">Ainda não há entrega para avaliar.</p>'}
  <h3 class="d-h3">O que você já contou</h3>${x.fichas?.length ? x.fichas.map((f) => `<details class="ir-f"><summary><b class="priv">${e(f.tema || f.p)}</b><small>${e(f.id)}, ${USO.find(([k]) => k === f.uso)[1].toLowerCase()}${f.usado?.length ? `, usada em ${f.usado.length}` : ''}</small></summary><p class="priv">${e(f.literal)}</p>${f.perguntar?.length ? `<small>Falta saber: ${e(f.perguntar.join(' '))}</small>` : ''}<div class="d-seg" role="group" aria-label="Uso">${USO.map(([k, n]) => `<button data-iris="muda" data-id="${f.id}" data-v="${k}" aria-pressed="${f.uso === k}">${n}</button>`).join('')}</div><button class="d-link" data-iris="apaga" data-id="${f.id}">Apagar esta resposta</button></details>`).join('') : '<p class="d-2">Nada ainda.</p>'}`;
}
function abre() {
  const x = I(), s = x.sessao; if (s?.estado === 'aberta' && de !== s.id + s.i) { de = s.id + s.i; desde = Date.now(); }
  const t = $('#ir-r')?.value || '', foco = document.activeElement?.id === 'ir-r', pe = !s ? '' : s.estado === 'usos' ? '<div class="acts"><button class="d-bt is-principal" data-iris="salva">Guardar</button></div>' : `<div style="width:100%"><label class="d-campo is-alto"><textarea id="ir-r" rows="4" placeholder="Fale ou escreva do seu jeito" ${x.pensando ? 'disabled' : ''}></textarea></label><div class="acts" style="margin-top:10px"><button class="d-bt is-principal" data-iris="fala" ${x.pensando ? 'disabled' : ''}>Responder</button><button class="d-bt" data-iris="fala" data-v="pula" ${x.pensando ? 'disabled' : ''}>Pular</button><button class="d-bt is-liso" data-iris="fala" data-v="chega" ${x.pensando ? 'disabled' : ''}>Encerrar</button></div></div>`;
  K.folha('Íris', `<div class="ir"><div class="ir-h">${caraI(76)}<div><b>${s ? e(s.tema) : 'RH e entrevistadora'}</b><small>${s ? 'Entrevista' : 'Conhece você e cuida da equipe'}</small></div></div>${s ? entrevista(s) : inicio(x)}</div>`, pe, 'iris'); const c = $('#ir-r'); if (c) { c.value = t; if (!x.pensando && (foco || !t)) c.focus({ preventScroll: true }); } K.vozes?.(); selo = marca(); const b = $('.folha .corpo'); if (b && s?.estado === 'aberta') b.scrollTop = b.scrollHeight;
}
const marca = () => { const x = I(), s = x.sessao; return JSON.stringify([x.pensando, s && [s.id, s.i, s.estado, s.itens[s.i]?.falas.length], x.feitas, x.fichas?.map((f) => [f.id, f.uso, f.tema])]); }; let selo = '';
K.iris = abre;
document.addEventListener('click', async (v) => {
  const b = v.target.closest?.('[data-iris]'); if (!b || b.disabled) return; const d = b.dataset, a = d.iris;
  if (a === 'uso') { usos[d.n] = d.v; for (const x of b.parentElement.children) x.setAttribute('aria-pressed', x === b); return; }
  if (a === 'comeca') { usos = {}; const r = await K.faz({ tipo: 'iris-comeca' }, b); if (r.ok) { await K.puxa(); abre(); } return; }
  if (a === 'fala') { const c = $('#ir-r'), t = d.v || c.value.trim(); if (!t) return c.focus(); const p = K.manda({ tipo: 'iris-fala', texto: t }); c.value = ''; c.disabled = true; setTimeout(async () => { await K.puxa(); abre(); }, 250); const r = await p; if (!r.ok) { K.avisa(r.texto, true); } await K.puxa(); abre(); if (!r.ok && !d.v && $('#ir-r')) $('#ir-r').value = t; return; }
  if (a === 'salva') { const r = await K.faz({ tipo: 'iris-salva', usos }, b); if (r.ok) { await K.puxa(); abre(); } return; }
  if (a === 'muda') { const r = await K.faz({ tipo: 'iris-uso', id: d.id, uso: d.v }); if (r.ok) for (const x of b.parentElement.children) x.setAttribute('aria-pressed', x === b); return; }
  if (a === 'apaga') { if (!b.classList.contains('is-confirma')) { b.classList.add('is-confirma'); b.textContent = 'Apagar mesmo?'; return; } const r = await K.faz({ tipo: 'iris-apaga', id: d.id }); if (r.ok) { await K.puxa(); abre(); } }
});
document.addEventListener('keydown', (v) => { if (v.target.id === 'ir-r' && v.key === 'Enter' && (v.ctrlKey || v.metaKey)) $('[data-iris=fala]')?.click(); });
setInterval(() => { const t = $('#ir-t'), s = I().sessao; if (t && s) t.textContent = relogio(s); }, 1000);
/* ---------- o que o Hermes aprendeu ---------- */
const ensaios=new Map()
const modos={versoes:'Ver 3 versões',explicar:'Não entendi',exemplo:'Ver exemplo',testar:'Testar num texto',alternativa:'Outra versão',sugerir:'Dar sugestão',editar:'Editar regra'}
const campo=(id,n,rotulo,valor,max)=>`<label class="hm-label">${rotulo}<textarea class="priv" id="hm-${id}-${n}" data-rascunho="${n}" maxlength="${max}" rows="3">${e(valor||'')}</textarea></label>`
const botao=(acao,nome,principal=false)=>`<button type="button" class="d-bt${principal?' is-principal':''}" data-explora="${acao}">${nome}</button>`
function pendente(x){
  const id=x.id
  let d=ensaios.get(id)
  if(!d||d.original!==x.regra||d.agente!==x.agente){
    d={id,original:x.regra,agente:x.agente}
    ensaios.set(id,d)
  }
  const modo=d.modo, entrada=['sugerir','testar'].includes(modo)
  const titulo={explicar:'Em outras palavras',exemplo:'Exemplo fictício',testar:'Teste sem salvar',sugerir:'Sua sugestão',alternativa:'Nova redação',editar:'Sua versão',versoes:'Escolha o quanto apertar'}[modo]
  const painel=modo?`<div class="hm-previa" aria-live="polite">
    <div class="hm-linha"><b>${titulo}</b><button type="button" class="d-link" data-explora="fechar">Fechar</button></div>
    ${entrada?campo(id,modo,modo==='sugerir'?'O que o Hermes deve mudar?':'Cole um trecho para ver como ficaria',d[modo],1200):''}
    ${d.ocupado?'<p role="status">Preparando no PC…</p>':''}
    ${d.erro?`<p role="alert" class="desce">${e(d.erro)}</p>`:''}
    ${d.resposta?`<p class="priv hm-resposta">${e(d.resposta)}</p>`:''}
    ${d.opcoes?`<div class="hm-v">${d.opcoes.map(o=>`<button type="button" data-explora="pega" data-v="${o.k}" aria-pressed="${d.versao===o.texto}"><b>${{flexivel:'Flexível',equilibrada:'Equilibrada',rigida:'Rígida'}[o.k]}</b><span class="priv">${e(o.texto)}</span></button>`).join('')}</div>`:''}
    ${d.versao!==undefined?campo(id,'versao','Regra para '+e(x.nome)+' · você pode editar antes de aceitar',d.versao,300):''}
    <div class="acts">
    ${!d.ocupado&&d.versao!==undefined?botao('usar','Aceitar esta versão',true):''}
    ${!d.ocupado&&modo!=='editar'?botao('gerar',d.resposta||d.versao!==undefined?'Gerar outra resposta':modo==='testar'?'Aplicar ao trecho':modo==='sugerir'?'Reescrever com minha sugestão':'Tentar de novo'):''}
    ${!d.ocupado&&d.versao===undefined?botao('editar','Editar à mão'):''}
    </div>
    <small>Prévia no PC. Só uma decisão explícita altera as regras.</small>
  </div>`:''
  return `<article class="ap-r hm-card" data-proposta="${e(id)}">
    <div class="hm-linha"><b>Para ${e(x.nome)}</b><small>Proposta original</small></div>
    <p class="priv">${e(x.regra)}</p><small class="priv">${e(x.porque)}</small>
    <div class="hm-opcoes">${Object.entries(modos).map(([k,v])=>`<button type="button" data-explora="${k}" aria-pressed="${modo===k}">${v}</button>`).join('')}</div>
    ${painel}
    ${quem(d,x)}
    ${d.decidindo?'<p role="status">Salvando decisão…</p>':`<div class="acts hm-decide">${botao('ativa',modo?'Aceitar original':'Aceitar',!modo)}${botao('recusada','Recusar')}</div>`}
  </article>`
}
/** Quem segue: todos, uma pessoa ou várias. */
function quem(d,x){
  const p=d.para||[x.agente],g=K.P().equipe.filter(q=>q.id>0&&q.id<32&&q.papelIA!=='ferramenta'),n=p.includes(-1)?'todos':p.map(i=>g.find(q=>q.id===i)?.nome||(i===x.agente?x.nome:'')).filter(Boolean).join(', ')
  return `<details class="hm-q" ${d.abreQuem?'open':''}><summary>Quem segue: ${e(n)}</summary><div><button type="button" data-segue="-1" aria-pressed="${p.includes(-1)}">Todos</button>${g.map(q=>`<button type="button" data-segue="${q.id}" aria-pressed="${p.includes(q.id)}">${e(q.nome)}</button>`).join('')}</div></details>`
}
document.addEventListener('click',ev=>{
  const b=ev.target.closest?.('[data-segue]');if(!b)return
  const id=b.closest('[data-proposta]').dataset.proposta,d=ensaios.get(id),x=busca(id),i=+b.dataset.segue;if(!d||!x)return
  const p=new Set(d.para||[x.agente]);if(i===-1){p.clear();p.add(-1)}else{p.delete(-1);p.has(i)?p.delete(i):p.add(i);if(!p.size)p.add(x.agente)}
  d.para=[...p];d.abreQuem=true;exibir(d)
})
const busca=id=>K.P().melhoria.regras.find(r=>r.id===id&&r.estado==='pendente')
function exibir(d,foco){
  const card=document.querySelector('[data-proposta="'+CSS.escape(d.id)+'"]'),x=busca(d.id)
  if(!card||!x||ensaios.get(d.id)!==d)return
  card.outerHTML=pendente(x)
  if(foco)document.getElementById('hm-'+d.id+'-'+foco)?.focus({preventScroll:true})
}
document.addEventListener('input',ev=>{
  const n=ev.target.dataset.rascunho
  if(!n)return
  const d=ensaios.get(ev.target.closest('[data-proposta]').dataset.proposta)
  if(!d)return
  d[n]=ev.target.value
  if(n==='versao'&&d.ocupado){
    d.requisicao=null;d.ocupado=false
    const pos=ev.target.selectionStart
    exibir(d,n)
    document.getElementById('hm-'+d.id+'-'+n)?.setSelectionRange(pos,pos)
  }
  if(n!=='versao'){
    d.requisicao=null
    d.ocupado=false
    delete d.versao
    delete d.resposta
    const card=ev.target.closest('[data-proposta]')
    if(card.querySelector('.hm-resposta,[data-rascunho="versao"],[role="status"]')){
      const pos=ev.target.selectionStart
      exibir(d,n)
      document.getElementById('hm-'+d.id+'-'+n)?.setSelectionRange(pos,pos)
    }
  }
})
document.addEventListener('click',async ev=>{
  const b=ev.target.closest?.('[data-explora]')
  if(!b)return
  const id=b.closest('[data-proposta]').dataset.proposta,d=ensaios.get(id),a=b.dataset.explora
  if(!d||d.decidindo)return
  const base={id,agente:d.agente,original:d.original}
  if(['usar','ativa','recusada'].includes(a)){
    if(a==='usar'&&(!d.versao||d.versao.trim().length<12))return K.avisa('Escreva pelo menos 12 caracteres.',true)
    d.decidindo=true;d.requisicao=null;d.ocupado=false;exibir(d)
    const r=await K.faz({...base,tipo:'regra-confirmar',estado:a==='recusada'?a:'ativa',versao:a==='usar'?d.versao:undefined,para:d.para})
    if(r.ok){ensaios.delete(id);await K.puxa()}else{d.decidindo=false;exibir(d)}
    return
  }
  if(a==='pega'){const o=d.opcoes?.find(y=>y.k===b.dataset.v);if(o){d.versao=o.texto;exibir(d,'versao')}return}
  if(a!=='gerar'){
    const edicao=a==='editar'?(d.versao??d.rascunho??d.original):undefined
    if(d.versao!==undefined)d.rascunho=d.versao
    Object.assign(d,{modo:a==='fechar'?'':a,ocupado:false,requisicao:null,resposta:'',erro:'',opcoes:null,versao:edicao})
    if(['fechar','editar','sugerir','testar'].includes(a))return exibir(d,a==='editar'?'versao':a)
  }
  const modo=d.modo,entrada=d[modo]||''
  if(['testar','sugerir'].includes(modo)&&!entrada.trim())return document.getElementById('hm-'+id+'-'+modo)?.focus()
  const chave=Symbol()
  Object.assign(d,{requisicao:chave,ocupado:true,erro:''})
  const anterior=d.resposta||d.versao
  exibir(d)
  try{
    const r=await K.manda({...base,tipo:'regra-explorar',acao:modo,entrada,anterior})
    if(d.requisicao!==chave)return
    if(!r.ok)d.erro=r.texto||'Não foi possível preparar a prévia.'
    else if(r.versoes){d.opcoes=r.versoes;d.versao=r.versoes[1].texto}
    else if(r.edita)d.versao=r.resposta
    else d.resposta=r.resposta
  }catch{if(d.requisicao===chave)d.erro='Sem resposta da Central. Tente de novo.'}
  finally{if(d.requisicao===chave){d.ocupado=false;exibir(d)}}
})
/** Em Hoje: só o aviso, em uma linha. Ler e aceitar é em IAs. */
K.hermesHoje = () => { const n = (K.P().melhoria?.regras || []).filter((x) => x.estado === 'pendente' && !x.guardada).length; return n ? `<section class="d-placa hm-h"><div><h2 class="d-h3">O Hermes propõe ${n === 1 ? 'uma regra' : n + ' regras'}</h2><small>Só valem com o seu sim</small></div><a class="d-bt" href="#motores">Ver</a></section>` : ''; };
const PASSOS = [['Você pede', '', 0], ['Hermes lembra', 'suas regras entram no pedido', 1], ['Claude escreve', '', 0], ['Hermes confere', 'olha o texto contra as regras', 1], ['Gemini confere', 'ou o GPT, se ele estiver fora', 0], ['Você aprova', 'ou pede ajuste', 0], ['Hermes aprende', 'o ajuste vira proposta de regra', 1]];
K.melhoria = () => { const m = K.P().melhoria || { regras: [] }, r = K.P().ronda || {}, pen = m.regras.filter((x) => x.estado === 'pendente' && !x.guardada), gua = m.regras.filter((x) => x.guardada), at = m.regras.filter((x) => x.estado === 'ativa'), h = m.hermes || {}, vez = /Conferindo/.test(m.rodando) ? 3 : m.rodando ? 6 : -1;
  return `<section class="d-placa ap-h"><div class="ia-top"><h2 class="d-h3">Onde o Hermes entra</h2>${m.rodando ? `<span>${e(m.rodando)}</span>` : m.novos ? `<button class="d-link" data-mh="melhora">Analisar ${m.novos} ${m.novos === 1 ? 'ajuste' : 'ajustes'} agora</button>` : ''}</div><ol class="hm-f">${PASSOS.map(([t, d, hm], i) => `<li class="${hm ? 'hm' : ''} ${i === vez ? 'ag' : ''}"><b>${t}</b>${d ? `<small>${d}</small>` : ''}</li>`).join('')}</ol>
  <p class="d-2">${at.length} ${at.length === 1 ? 'regra em uso' : 'regras em uso'}. ${m.vistas ? `${m.vistas} ${m.vistas === 1 ? 'entrega conferida' : 'entregas conferidas'}, ${m.pegas} ${m.pegas === 1 ? 'deslize achado' : 'deslizes achados'}.` : 'Nenhuma entrega conferida ainda.'} ${m.gratis ? 'Usa o plano grátis da Nous: o texto conferido vai para a internet.' : 'Usa o modelo deste PC.'}</p>
  <div class="hm-e"><label class="d-campo"><input id="hm-t" placeholder="Ensinar: nunca use travessão" aria-label="Regra nova para a equipe"></label><button class="d-bt" data-mh="ensina">Ensinar a todos</button></div>
  ${h.travado ? `<p class="desce">${e(h.travado)} <button class="d-link" data-mh="destrava">Já vi, liberar</button></p>` : h.erro ? `<p class="d-2">Na última vez o Hermes não conseguiu e o Ollama respondeu no lugar. ${e(h.erro)}</p>` : ''}${pen.length > 1 ? `<button class="d-bt is-principal" data-mh="todas" style="margin-top:14px">Aceitar as ${pen.length} originais</button>` : ''}${pen.map(pendente).join('')}${gua.length ? `<details class="hm-gu"><summary>Guardadas para as próximas semanas (${gua.length})</summary><p class="d-2">Mostro no máximo cinco por semana. Estas não cobram resposta.</p>${gua.map(pendente).join('')}</details>` : ''}${at.length ? `<details><summary>Regras em uso (${at.length})</summary>${at.map((x) => `<div class="ir-l"><i class="ok"></i><span><b>${e(x.nome[0].toUpperCase() + x.nome.slice(1))}</b><small class="priv">${e(x.regra)}</small></span><button class="d-link" data-mh="recusada" data-id="${x.id}">Retirar</button></div>`).join('')}</details>` : ''}</section>
  <section class="d-placa"><div class="ia-top"><h2 class="d-h3">Jarvis de ronda</h2><button class="d-link" data-mh="ronda" data-v="${r.ligada ? '' : '1'}">${r.ligada ? 'Desligar' : 'Ligar'}</button></div><p>${r.ligada ? 'De minuto em minuto ele olha prazos, peças paradas e erros, avisa você e tenta de novo o que parou por limite. De manhã e à noite escreve um resumo com o modelo deste PC.' : 'Desligada. O Jarvis só responde quando você fala com ele.'}</p></section>`; };
document.addEventListener('click', async (v) => { const b = v.target.closest?.('[data-mh]'); if (!b || b.disabled) return; const a = b.dataset.mh; if(a==='todas'&&!confirm('Aceitar todas as propostas originais? As versões em edição não serão usadas.'))return; if (a === 'ensina') { const c = $('#hm-t'); if (!c.value.trim()) return c.focus(); const r = await K.faz({ tipo: 'ensina', texto: c.value }, b); if (r.ok) c.value = ''; return; } await K.faz(a === 'todas' ? { tipo: 'regras-todas', propostas: K.P().melhoria.regras.filter(x=>x.estado==='pendente').map(x=>({id:x.id,agente:x.agente,original:x.regra})) } : a === 'melhora' ? { tipo: 'melhora' } : a === 'destrava' ? { tipo: 'hermes-destrava' } : a === 'ronda' ? { tipo: 'ronda', ligada: !!b.dataset.v } : { tipo: 'regra', id: b.dataset.id, estado: a }, b); });
/* ---------- recado da ronda ---------- */
let visto = (() => { try { return localStorage.getItem('d27c-ronda') || ''; } catch { return ''; } })(); const guarda = (q) => { visto = q; try { localStorage.setItem('d27c-ronda', q); } catch { /* só nesta tela */ } };
K.aoMudar = () => { if ($('.folha .ir') && selo !== marca()) abre(); const l = (K.P()?.chat || []).filter((m) => m.ronda), u = l.at(-1), c = $('#recado'); if (!u || u.quando <= visto || $('.conv2') || Date.now() - new Date(u.quando) > 12 * 3600000) { if (u && $('.conv2')) guarda(u.quando); if (c && (!u || u.quando <= visto || $('.conv2'))) c.remove(); return; } if (c?.dataset.q === u.quando) return; c?.remove(); const x = document.createElement('div'); x.id = 'recado'; x.dataset.q = u.quando; x.setAttribute('role', 'status'); x.innerHTML = `${window.D27Jarvis?.('jv-p') || ''}<div><b>Jarvis</b><p class="priv">${e(u.texto)}</p><div class="acts">${/Íris/.test(u.texto) ? '<button class="d-bt is-principal" data-rc="iris">Fazer agora</button>' : ''}${/^O Hermes/.test(u.texto) ? '<button class="d-bt is-principal" data-rc="hermes">Ver as regras</button>' : ''}<button class="d-bt" data-rc="abre">Conversar</button><button class="d-bt is-liso" data-rc="ok">Ok</button></div></div>`; document.body.append(x); };
document.addEventListener('click', (v) => { const b = v.target.closest?.('[data-rc]'); if (!b) return; const c = $('#recado'); guarda(c.dataset.q); c.remove(); if (b.dataset.rc === 'abre') K.abreChat(); if (b.dataset.rc === 'iris') abre(); if (b.dataset.rc === 'hermes') location.hash = 'motores'; });
})();
