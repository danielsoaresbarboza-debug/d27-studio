(() => {
  const motores = [
    ['opencode','OpenCode','Catálogo gratuito','Organização e apoio técnico'],
    ['local','Qwen local','Modelo no PC','Etapas locais e revisão do Jarvis'],
    ['claude','Claude Code','Assinatura conectada','Criação editorial e revisão'],
    ['codex','GPT · Codex','ChatGPT conectado','Tecnologia e revisão editorial'],
    ['hermes','Hermes','Gateway conectado','Lembra as suas regras, confere cada entrega e aprende com os ajustes'],
    ['ollama','Ollama','Modelo no PC','Resumir, organizar e reserva da conversa'],
    ['gemini','Gemini','Conta Google conectada','Pesquisa na internet e confere os textos'],
    ['grok','Grok','Conta do X conectada','Lê o X: o que está em alta e o que as pessoas comentam'],
    ['muse','Muse','Kit detectado','Conversa dentro de Apps']
  ]
  let painel, ocupado=false
  const seletor = id => document.getElementById(id)
  window.atualizaMotores=async()=>{
    if(ocupado || document.hidden || !seletor('ia-sinal'))return
    ocupado=true
    let dados
    try{
      const r=await fetch('/atividade',{cache:'no-store',signal:AbortSignal.timeout(3200)})
      if(r.ok)dados=await r.json()
    }catch{}finally{ocupado=false}
    const sinal=seletor('ia-sinal')
    if(!sinal)return
    sinal.textContent=!dados?'Sem resposta da Central':(dados.online?'Jarvis online':'Jarvis offline')+' · '+new Date().toLocaleTimeString('pt-BR')
    for(const [id,,pronto] of motores){
      const el=seletor('ia-'+id)
      const ativo=id==='muse'?painel.muse?.pensando:(dados?.ativos.includes(id)||(id==='hermes'&&dados?.ativos.includes('hermes-local')))
      const detectado=id==='muse'?painel.muse?.auto:dados?.disponiveis.includes(id)
      el.dataset.sinal=!dados?'off':ativo?'emuso':detectado?'ok':'off'
      el.textContent=!dados?'Sem leitura':ativo?'Em execução':detectado?pronto:id==='muse'?'Colagem manual':'Indisponível'
    }
  }
  setInterval(window.atualizaMotores,2500)
  document.addEventListener('visibilitychange',window.atualizaMotores)
  let troca=''
  document.addEventListener('click',async ev=>{
    const b=ev.target.closest('button[data-perfil]')
    if(!b||troca)return
    const [motor,n]=b.dataset.perfil.split('-')
    if(!confirm('Usar '+(motor==='claude'?'Claude':'GPT')+' '+n+' nas próximas tarefas? O contexto local da missão poderá ser enviado a essa conta. Entre apenas com uma conta sua no navegador se solicitado.'))return
    troca=b.dataset.perfil
    b.disabled=true
    b.textContent='Confirmando…'
    try{
      const r=await fetch('/contas/login?motor='+motor+'&perfil='+n,{method:'POST',headers:{'X-Vortex':'perfil'}})
      const x=await r.json()
      if(x.ok){location.reload();return}
      alert(x.texto)
    }catch{alert('Conexão interrompida. Confira o perfil ativo antes de continuar.')}
    finally{troca='';b.disabled=false;b.textContent='Consultar e usar'}
  })
  function contas(u,e){
    const d=u?.perfis
    if(!d)return ''
    const hora=t=>new Date(t).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})
    const janela=(nome,x)=>{
      const fim=x?.volta*1000
      if(!x||fim<Date.now())return '<div>'+nome+' · sem leitura atual</div>'
      return '<div>'+nome+' · <strong>'+(Number.isFinite(x.p)?(100-x.p)+'% livres':'saldo indisponível')+'</strong>'+(fim?' · renova '+hora(fim):'')+'</div>'
    }
    return `<section class="d-placa contas-v"><div class="ia-top"><h2 class="d-h3">Contas e consumo</h2><button class="d-link" data-a="conexoes">Atualizar cotas</button></div>
    <p>7 dias · ${hora(d.inicio)} até ${hora(d.fim)} · ${Date.now()<d.fim?'Medição em andamento':'Medição encerrada'}</p>
    <div class="perfis-v">${['claude','codex'].flatMap(k=>[1,2].map(n=>{
      const id=k+n,ativo=d.ativos[k]===n,l=(ativo?u.limites[k]:d.cotas[id])||{}
      const dias=Object.values(d.dias).map(x=>x[id]).filter(Boolean)
      const soma=campo=>dias.reduce((a,x)=>a+x[campo],0).toLocaleString('pt-BR')
      return `<article class="${ativo?'escolhido':''}"><div class="ia-top"><b>${k==='claude'?'Claude':'GPT'} ${n}</b><small>${ativo?'Selecionado':l.quando?'Última leitura':'Disponível para login'}</small></div>
      <p>${e(d.nomes[id]||'')}${l.plano?' · '+e(l.plano):''} ${l.quando?' · '+hora(l.quando):''}</p>
      ${janela('Sessão',l.curto)}${janela('Semana',l.semana)}
      <p>${soma('n')} chamadas · ${dias.some(x=>x.estimado)?'≈ ':''}${soma('tokens')} tokens no Vortex</p>
      <button class="d-link" data-perfil="${k}-${n}" ${troca?'disabled':''}>${troca===k+'-'+n?'Confirme no navegador…':ativo?'Verificar login':l.quando?'Usar esta conta':'Conectar e usar'}</button></article>`
    })).join('')}</div><p>Use apenas contas próprias. A troca mantém as missões locais. As cotas incluem uso externo e podem estar desatualizadas. A contagem local soma entrada e saída.</p></section>`
  }
  window.painelMotores=(p,e)=>{
    painel=p
    const vinculados=p.equipe.filter(x=>x.url)
    const pessoa=x=>`<button class="d-link" data-p="${x.id}">${e(x.nome)}</button>`
    const nomes={running:'Em andamento',queued:'Na fila',awaiting_approval:'Aguardando aprovação',reviewing:'Em revisão',failed:'Interrompida'}
    const motor=id=>motores.find(([k])=>k===id)?.[1]||({linked:'Chat vinculado',manual:'Retorno manual'})[id]
    const caminho=m=>[motor(m.producao?.faz||m.motor),m.producao?.revisa&&'Revisão por '+motor(m.producao.revisa),m.etapa].filter(Boolean).join(' · ')
    const nome=id=>e(p.equipe.find(x=>x.id===id)?.nome||id)
    const decisao=(x,estado,acao)=>`<button class="d-link" data-orientar="${x.id}" data-estado="${estado}">${acao}</button>`
    const ig=p.instagram
    const I=p.instala||{}, g=p.gestao.motores, item=(k,n,desc)=>{const s=I[k]||{}, ok=g[k]===true, acao=k==='grok'?(ok||['instalando','entrando','testando'].includes(s.fase)?'':!/^Instalado/.test(g.notas?.grok||'')&&s.fase!=='entrar'?'<button class="d-bt is-principal" data-a="instalar-grok">Instalar e entrar</button>':'<button class="d-bt is-principal" data-a="entrar-grok">Entrar com o X</button>'):s.fase==='entrar'?'<button class="d-bt is-principal" data-a="entrar-gemini">Entrar com Google</button>':s.fase==='entrando'?'<button class="d-bt is-principal" data-a="confere-gemini">Já entrei</button>':'';return `<div class="ins-l"><b>${n}</b><span>${e(ok&&!['baixando','testando'].includes(s.fase)?'Pronto. '+desc:s.texto||desc)}</span>${s.pct!=null?`<progress max="100" value="${s.pct}"></progress><em>${s.pct}%</em>`:acao}</div>`}
    const instala=g.ollama===true&&g.gemini===true&&g.grok===true?'':`<section class="d-placa"><div class="ia-top"><h2 class="d-h3">IAs para ligar</h2>${g.ollama===true&&g.gemini===true?'':I.rodando?'<span>Instalando</span>':`<button class="d-link" data-a="instalar-ias">${I.ollama?.fase==='erro'||I.gemini?.fase==='erro'?'Tentar de novo':'Instalar'}</button>`}</div>${g.ollama===true?'':item('ollama','Ollama','Roda no seu PC, sem custo por uso.')}${g.gemini===true?'':item('gemini','Gemini','Pesquisa na internet para a equipe.')}${g.grok===true?'':item('grok','Grok','Lê o X para achar o que está em alta. Entra com a sua conta, sem pagar por uso.')}</section>`
    return `<div class="pag circuito">${contas(p.uso,e)}${window.D27Central?.ligacoes?.()||''}${window.D27Central?.pesquisas?.()||''}${instala}${window.D27Central?.melhoria?.()||''}
      <section class="d-placa">
        <div class="ia-top"><h2 class="d-h3">Motores</h2><span id="ia-sinal">Conferindo…</span><button class="d-link" data-a="conexoes">Conferir conexões</button></div>
        ${motores.map(([id,n,,papel])=>`<div class="ia-linha"><strong>${n}</strong><span class="ia-ponto" id="ia-${id}">Conferindo…</span><span>${papel}${id==='opencode'?' · '+e(p.gestao.motores.notas?.opencode||'aguardando catálogo'):''}</span></div>`).join('')}
        <p class="d-2">A execução mostra chamadas feitas pelo D27. A instalação por si só não confirma login ou saldo.</p>
      </section>
      <div class="duas">
        <section class="d-placa"><h2 class="d-h3">Quem responde pela entrega</h2>
        <p>Daniel define o pedido e aprova. Jarvis distribui as etapas. Lia acompanha prazos e decisões.</p>
        ${p.equipe.filter(x=>x.chefe).map(x=>`<div class="ia-par"><span>${e(x.areaNome)}</span>${pessoa(x)}</div>`).join('')}
        <p class="d-2">O responsável é o perfil do Studio. Cada motor recebe o pedido e o contexto da etapa. Os históricos externos ficam separados.</p>
        <button class="d-link" data-a="chat">Conversar com Jarvis e Lia</button></section>
        <section class="d-placa"><h2 class="d-h3">Missões abertas</h2>
        ${p.missoes.map(m=>`<div class="ia-missao"><button class="d-link" data-m="${e(m.id)}">${e(m.titulo)}</button><div>${e(m.donoNome||'Sem responsável')} · ${e(nomes[m.estado]||m.situacao||m.estado)}</div><div>${e(caminho(m))}</div></div>`).join('')||'<p>Sem missões abertas.</p>'}
        <h2 class="d-h3">Contas e aplicativos</h2>
        <p>Instagram · ${ig?.dia?'Coleta de '+e(ig.dia.split('-').reverse().join('/'))+' · '+ig.posts.length+' mídias':'Sem coleta'}. A Central lê a importação local.</p>
        <p>O Transcritor usa sessão própria. Os textos exportados entram por Referências.</p>
        <div class="ia-top"><a class="d-link" href="#numeros">Números</a><a class="d-link" href="#apps">Apps</a><a class="d-link" href="#referencias">Referências</a></div></section>
      </div>
      <section class="d-placa"><h2 class="d-h3">Fichas da equipe</h2>
        <p>Após uma entrega com ajuste aprovado, o Hermes pode sugerir uma orientação com o Qwen local. Só as oito últimas regras ativas entram na ficha. Revise o texto antes de autorizar o uso nos próximos pedidos.</p>
        ${(p.orientacoes||[]).map(x=>`<div class="ia-missao"><b>${nome(x.agente)} · EXP-${x.missao}</b> · ${e(x.origem)}<p>${e(x.regra)}</p><div class="ia-top">${x.estado==='pendente'?decisao(x,'ativa','Incluir na ficha')+decisao(x,'recusada','Recusar'):decisao(x,'arquivada','Retirar da ficha')}</div></div>`).join('')||'Nenhuma orientação registrada.'}
      </section>
      <section class="d-placa"><h2 class="d-h3">Histórico de execução</h2>
        ${(p.eventos||[]).map(x=>`<div class="ia-linha"><b>EXP-${x.missao} · v${x.rev}</b><span>${nome(x.agente)} · ${e(motor(x.motor)||x.motor)}</span><span>${e(x.estado)} · ${e(x.etapa)}</span></div>`).join('')||'<p>Os próximos pedidos aparecerão aqui.</p>'}
      </section>
      <section class="d-placa"><h2 class="d-h3">Cerberus · ${vinculados.length} chats vinculados</h2>
        <p>O Jarvis procura respostas nos arquivos locais a cada 30 segundos. A coleta externa é separada. Para antecipar, cole a resposta com o código da missão.</p>
        ${p.equipe.map(x=>`<div class="ia-linha">${pessoa(x)}<span>${!x.url?'Local':x.url.startsWith('codex:')?'Codex':'ChatGPT'}</span><span>${x.mensagens} mensagens locais${x.memoriaParcial?' · histórico parcial':''} · <button class="d-link" data-ficha="${x.id}">Ver ficha</button></span></div>`).join('')}
      </section>
    </div>`
  }
})()
