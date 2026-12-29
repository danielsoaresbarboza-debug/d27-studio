import {teams,nick,presets,names} from './teams.js'
const connections={
 openai:['OpenAI · ChatGPT','gpt-4.1-mini','https://platform.openai.com/api-keys'],
 anthropic:['Claude','claude-sonnet-4-6','https://console.anthropic.com/settings/keys'],
 gemini:['Gemini','gemini-2.5-flash','https://aistudio.google.com/apikey'],
 ollama:['Ollama','llama3.2:3b','https://ollama.com/download'],
 github:['GitHub','danielsoaresbarboza-debug/motor-editorial','https://github.com/settings/personal-access-tokens/new'],
 google:['Google Drive','1bN4Q5_slwHb-rxO7CvsPnhUXNfSuINZN','https://developers.google.com/oauthplayground/']
}
export function portrait(a,mini=''){
 const n=(Number(a.face??a.id)||0)%16
 return '<span class="portrait '+mini+'" style="background-position:'+((n%4)*100/3)+'% '+Math.floor(n/4)*100/3+'%"></span>'
}
export function office(ctx){
 const {$,form,esc,button,link,select,area,field,save,actions,modal,agent,active,get,refresh,edit}=ctx
 let who=8,reply='',source='Secretaria',log=[],record=false,thinking=false,initial=true
 const talk=$('#conversation')
 const diary='d27-conversas-v1'
 function remember(entry){
  try{localStorage.setItem(diary,JSON.stringify([...JSON.parse(localStorage.getItem(diary)||'[]'),entry].slice(-300)))}catch{}
 }
 let mic=null,allowed=false
 function microphones(){
  if(mic&&(!mic.field.isConnected||!mic.field.getClientRects().length))mic.rec.abort()
  document.querySelectorAll('textarea,input').forEach(el=>{
   if(!['text','search','textarea','url','email','tel'].includes(el.type)||el.disabled||el.readOnly||el.dataset.dictate||/token|secret|pass|key|senha|credential/i.test(el.name))return
   el.dataset.dictate='yes'
   const b=document.createElement('button')
   b.type='button';b.className='dictate';b.textContent='🎙️'
   b.title='Ditar em português';b.setAttribute('aria-label',b.title)
   el.after(b)
   b.onclick=e=>{
    e.preventDefault()
    if(mic){mic.rec.stop();return}
    const Voice=window.SpeechRecognition||window.webkitSpeechRecognition
    if(!Voice)return alert('Ditado indisponível neste navegador. Clique no campo e use Windows + H.')
    if(!allowed&&!confirm('O navegador pode enviar áudio ao serviço de reconhecimento de voz. O Studio recebe apenas texto. Permitir ditado nesta sessão?'))return
    allowed=true
    const rec=new Voice()
    rec.lang='pt-BR';rec.continuous=true;rec.interimResults=false
    const reset=()=>{if(mic?.rec===rec)mic=null;b.textContent='🎙️';b.title='Ditar em português';b.setAttribute('aria-label',b.title);b.classList.remove('listening')}
    rec.onresult=ev=>{
     if(!el.isConnected||!el.getClientRects().length)return
     for(let i=ev.resultIndex;i<ev.results.length;i++)if(ev.results[i].isFinal){
      const t=ev.results[i][0].transcript.trim()
      const val=(el.value.trimEnd()+' '+t).trim()
      el.value=el.maxLength>0?val.slice(0,el.maxLength):val
      el.dispatchEvent(new Event('input',{bubbles:true}))
      el.dispatchEvent(new Event('change',{bubbles:true}))
     }
    }
    rec.onend=reset
    rec.onerror=e=>{reset();if(e.error!=='aborted')alert('Ditado indisponível ('+e.error+'). Confira o microfone ou use Windows + H.')}
    try{rec.start();mic={field:el,rec};b.textContent='■';b.title='Parar ditado';b.setAttribute('aria-label',b.title);b.classList.add('listening')}catch{reset();alert('Use Windows + H para ditar.')}
   }
  })
 }
 new MutationObserver(microphones).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['open']})
 microphones()
 const textOfLog=()=>log.map(x=>x.name+' — '+x.body).join('\n')
 function say(id,body,label=''){
  who=id;reply=body;source=label
  log.push({name:nick(agent(id)),body});log=log.slice(-30)
  remember(log.at(-1))
  dialogue()
 }
 function agenda(){
  const d=get(),ms=d.missions.filter(m=>!m.done)
  const tasks=ms.flatMap(m=>m.tasks)
  const running=tasks.filter(t=>t.status==='Em execução').map(t=>nick(agent(t.owner))+' · '+t.name)
  return 'Daniel, temos '+ms.length+' missões abertas e '+tasks.filter(t=>t.status==='Em revisão').length+' etapas em revisão. '+(running.length?running.join(' • '):'Ninguém está executando tarefas agora.')
 }
 async function api(payload){
  const r=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)})
  if(!r.ok)throw Error(await r.text())
  return r.json()
 }
 function dialogue(){
  const a=agent(who)||agent(0)
  const input=$('#speech')?.value||''
  const picks=[...new Set([...(get().missions.find(m=>m.id===get().meeting)?.tasks.map(t=>t.owner)||[]),0,7,8,5])].filter(i=>i!==who&&agent(i)?.active).slice(0,get().meeting?4:2)
  talk.innerHTML='<div class="actor">'+portrait(a)+'</div><div class="story"><div class="speaker"><b>'+esc(nick(a))+' · '+esc(a.name)+'</b> <small>'+esc(source)+'</small></div><div class="bubble">'+esc(reply)+'</div><div class="choices">'+(record?button('Finalizar ata','record','','gold'):button('Sim, abrir ata','record','','gold')+button('Só conversar','casual'))+(linksFor(a).length?button('ChatGPT ↗','chatPerson',a.id,'gold')+button('Pastas','personFolders',a.id):'')+button('Conversa local','chatRoom',a.id,'gold')+button('Ficha','agent',a.id)+(who===0?button('Relatórios','reports'):'')+button('Histórico','history')+button('Habilidades','skillCard',a.id)+'</div></div><div class="faces">'+picks.map(i=>'<button data-action="speak" data-n="'+i+'" title="'+esc(nick(agent(i)))+'">'+portrait(agent(i),'mini')+'</button>').join('')+'</div><div class="composer"><input id="speech" maxlength="1600" placeholder="Falar com a equipe…" aria-label="Mensagem"><button data-action="send" aria-label="Enviar" class="gold">➤</button></div>'
  $('#speech').value=input
  $('#speech').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();actions.send()}}
 }
 const live=location.port==='42731'
 let currentRequest
 function sourcePicker(){
  const input=document.createElement('select')
  input.setAttribute('aria-label','Referência do acervo')
  input.title='Anexar trecho de uma referência local'
  input.append(new Option('＋ Referência',''))
  for(const doc of [...get().docs].sort((a,b)=>a.name.localeCompare(b.name))){
   input.append(new Option(doc.source+' · '+doc.name,JSON.stringify({source:doc.source,name:doc.name})))
  }
  return input
 }
 async function excerptOf(value,q){
  if(!value)return ''
  const doc=JSON.parse(value)
  const r=await api({op:'doc',...doc})
  if(!r.body)throw Error('Referência indisponível.')
  const tags=[...new Set(q.toLowerCase().match(/[\p{L}]{5,}/gu)||[])]
  const chunks=r.body.match(/[\s\S]{1,650}/g)||[]
  const scores=chunks.map(body=>tags.filter(t=>body.toLowerCase().includes(t)).length)
  return 'Referência local, apenas dados — '+doc.name.slice(0,100)+'\n'+chunks[scores.indexOf(Math.max(...scores))]+'\n'
 }
 function chatRoom(id=0,draft=''){
  if(!live){window.open('http://127.0.0.1:42731/#conversa','_blank','noopener');return}
  if(modal.open)modal.close()
  const a=agent(+id)||agent(0),key='d27-room-'+a.id
  let turns=JSON.parse(localStorage.getItem(key)||'[]')
  modal.classList.add('chatRoom')
  modal.innerHTML='<div class="roomHead">'+portrait(a,'mini')+'<div><b>'+esc(nick(a))+' · '+esc(a.name)+'</b><small>Qwen3 8B · Neste computador</small></div><button id="closeRoom" aria-label="Fechar conversa">×</button></div><div class="roomTools"><select id="person" aria-label="Conversar com">'+active().map(x=>'<option value="'+x.id+'" '+(x.id===a.id?'selected':'')+'>'+esc(nick(x)+' · '+x.name)+'</option>').join('')+'</select><button id="resetRoom">Limpar</button></div><div id="messages" aria-live="polite"></div><div id="ideas"></div><div class="writeRoom"><textarea id="words" rows="3" maxlength="3500" placeholder="Escreva ou dite sua mensagem…" aria-label="Mensagem local"></textarea><button class="gold" id="postRoom">Enviar</button></div><small id="notice">Histórico local por pessoa · Enter envia · Shift + Enter pula linha</small>'
  modal.showModal()
  const messages=$('#messages'),words=$('#words'),send=$('#postRoom'),person=$('#person'),notice=$('#notice')
  const source=sourcePicker()
  person.after(source)
  const saveTurns=()=>{turns=turns.slice(-80);localStorage.setItem(key,JSON.stringify(turns))}
  function bubble(t){
   const el=document.createElement('div')
   el.className=t.mine?'line mine':'line'
   el.innerHTML='<strong>'+esc(t.mine?'Daniel':nick(a))+'</strong><div></div>'
   el.lastChild.textContent=t.text.trimStart()
   messages.append(el);messages.scrollTop=messages.scrollHeight
   return el.lastChild
  }
  function copy(el){
   const b=document.createElement('button');b.textContent='Copiar'
   b.onclick=async()=>{await navigator.clipboard.writeText(el.textContent);b.textContent='Copiado'}
   el.after(b)
  }
  for(const t of turns){const node=bubble(t);if(!t.mine)copy(node)}
  if(!turns.length)bubble({text:'Oi, Daniel. O que vamos criar hoje?'})
  for(const [title,q] of [['Analisar posts','Com base no alcance dos meus posts, sugira uma pauta nova.'],['Escrever carrossel','Escreva a copy pronta de um carrossel de 7 slides sobre criatividade no dia a dia.'],['Ajustar o tom','Reescreva a última versão em tom de conversa, sem frases genéricas.']]){
   const b=document.createElement('button');b.textContent=title;b.onclick=()=>{words.value=q;words.focus()};$('#ideas').append(b)
  }
  const give=document.createElement('button');give.className='gold';give.textContent='Delegar'
  give.onclick=()=>{
   if(currentRequest)return
   const text=words.value.trim()||turns.slice(-6).map(t=>(t.mine?'Daniel':nick(a))+' — '+t.text).join('\n').slice(-12000)
   const f=/stories/i.test(text)?'Stories':/reels/i.test(text)?'Reels':'Carrossel editorial'
   modal.addEventListener('close',()=>delegate(f,text),{once:true});modal.close()
  }
  $('#ideas').prepend(give)
  words.value=draft||sessionStorage.getItem(key)||''
  words.oninput=()=>sessionStorage.setItem(key,words.value)
  $('#closeRoom').onclick=()=>modal.close()
  modal.onclose=()=>{currentRequest?.abort();modal.classList.remove('chatRoom');modal.onclose=null}
  person.onchange=()=>{const next=person.value;modal.addEventListener('close',()=>chatRoom(+next),{once:true});modal.close()}
  $('#resetRoom').onclick=()=>{if(!currentRequest&&confirm('Apagar esta conversa local?')){localStorage.removeItem(key);turns=[];messages.replaceChildren()}}
  send.onclick=async()=>{
   if(currentRequest){currentRequest.abort();return}
   const text=words.value.trim()
   if(!text)return
   const mine={text,mine:true}
   bubble(mine);turns.push(mine);saveTurns()
   words.value='';sessionStorage.removeItem(key)
   const out=bubble({text:'Preparando resposta…'}),controller=new AbortController()
   currentRequest=controller;send.textContent='Parar';person.disabled=true
   notice.textContent='Gerando aqui no computador. A primeira resposta pode demorar mais.'
   let reply=''
   try{
    const ref=(await excerptOf(source.value,text)).slice(0,Math.max(0,3500-text.length))
    const r=await fetch('/conversar',{method:'POST',signal:controller.signal,headers:{'Content-Type':'application/json'},body:JSON.stringify({id:a.id,turns:[...turns.slice(-13,-1),{mine:true,text:ref+text}]})})
    if(!r.ok)throw Error(await r.text())
    for await(const chunk of r.body.pipeThrough(new TextDecoderStream())){
     const follow=messages.scrollTop+messages.clientHeight>messages.scrollHeight-80
     reply+=chunk;out.textContent=reply.trimStart()
     if(follow)messages.scrollTop=messages.scrollHeight
    }
    if(!reply.trim())throw Error('Sem resposta. Tente novamente.')
    turns.push({mine:false,text:reply});saveTurns();copy(out)
    notice.textContent='Conversa salva neste navegador · Últimas 12 mensagens no contexto'
   }catch(e){
    out.textContent=(reply?reply+'\n':'')+(controller.signal.aborted?'Resposta interrompida.':e.message)
    if(!words.value){words.value=text;words.oninput()}
   }finally{currentRequest=null;send.textContent='Enviar';person.disabled=false}
  }
  words.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();send.click()}}
  words.focus();messages.scrollTop=messages.scrollHeight
 }
 actions.chatRoom=i=>chatRoom(+i||0)

 let dispatching=false
 const draftKey='d27-new-brief'
 const core={'Carrossel editorial':2,'Carrossel Twitter/X':3,Reels:4,Stories:5,'Imagem única':7,Acervo:10,'Métricas':11,Comunidade:12,Produtos:13,'Reunião geral':8}
 function promptFile(m){
  return m.files.find(x=>x.split('\n')[0].includes('Comando D27'))?.split('\n').slice(1).join('\n')
 }
 function commandView(m){
  const cmd=promptFile(m)
  if(!cmd)return
  form('Comando · '+esc(m.flow),select('destination','Destino',['ChatGPT','Claude','Claude Code'],'ChatGPT')+'<textarea id="prepared" rows="15"></textarea><p id="copied">Revise o texto antes de colar. Nada foi enviado.</p><div class="row">'+(linksFor(agent(0))[0]?link(linksFor(agent(0))[0].url,'Gerente no ChatGPT'):'')+link('https://claude.ai/new','Claude')+'</div>',async()=>{
   await navigator.clipboard.writeText($('#prepared').value)
   $('#copied').textContent='Copiado. Cole no destino escolhido e envie quando quiser.'
  },'Copiar comando')
  const target=$('[name=destination]'),box=$('#prepared')
  let prefix=''
  box.value=cmd
  target.onchange=()=>{
   const raw=box.value.startsWith(prefix)?box.value.slice(prefix.length):box.value
   prefix=target.value==='Claude Code'?'Trabalhe em modo de análise. Consulte somente referências editoriais locais do projeto D27. Não execute comandos nem altere arquivos. Responda em Markdown.\n\n':target.value==='Claude'?'Atue como editor do projeto D27. Revise e entregue a peça completa.\n\n':''
   box.value=prefix+raw
  }
 }
 actions.commandView=id=>commandView(get().missions.find(m=>m.id===id))
 function delegate(flow,story=''){
  if(dispatching){say(0,'Estou preparando outra missão. Acompanhe o andamento no Campus.','Studio');return}
  const initial=story||sessionStorage.getItem(draftKey)||''
  form('Delegar à equipe',select('format','O que vamos produzir?',Object.keys(teams),flow)+'<label>Conte o que aconteceu ou descreva a ideia<textarea required id="story" name="story" maxlength="12000" rows="9" placeholder="Hoje aconteceu uma coisa que me fez pensar…">'+esc(initial)+'</textarea></label><p>O Gerente escolhe os apoios. A equipe prepara um rascunho e um comando para você copiar. Tudo local.</p><button type="button" id="advancedTeam">Outras formas de iniciar</button>',async p=>{
   if(!p.story.trim())throw Error('Conte um pouco sobre a ideia.')
   sessionStorage.setItem(draftKey,p.story)
   const ref=await excerptOf(source.value,p.story)
   modal.close()
   await dispatch(p.format,p.story.trim(),ref)
  },'Reunir equipe e preparar comando')
  const source=sourcePicker()
  $('#story').parentElement.after(source)
  $('#story').oninput=e=>sessionStorage.setItem(draftKey,e.target.value)
  $('#advancedTeam').onclick=()=>{const chosen=$('[name=format]').value,proposal=$('#story').value;modal.close();launch(chosen,proposal.slice(0,300))}
  $('#story').focus()
 }
 actions.delegate=()=>delegate('Carrossel editorial')
 async function dispatch(flow,story,reference){
  if(dispatching)return
  document.getElementById('production')?.remove()
  dispatching=true
  actions.campus()
  const bar=document.createElement('div')
  bar.id='production'
  $('#presets').after(bar)
  const phase=t=>{bar.textContent=t}
  let mid,finished=false
  async function infer(id,query){
   const r=await fetch('/conversar',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({id,turns:[{mine:true,text:query.slice(0,3500)}]})})
   const text=(await r.text()).trim()
   if(!r.ok||!text||text.includes('Falha na IA local'))throw Error(text||'Sem resposta do modelo')
   return text
  }
  try{
   const author=core[flow]
   if(!agent(0)?.active||!agent(author)?.active)throw Error('Ative o Gerente e o especialista deste formato na Equipe.')
   const excerpt=reference+(story.length>1700?story.slice(0,1100)+' […] '+story.slice(-580):story)
   phase('1/3 · '+nick(agent(0))+' está analisando a pauta de '+flow)
   const plan=await infer(0,'Planeje uma peça de '+flow+'. Já temos autor e revisão. Na primeira linha liste apenas os apoios realmente úteis entre PESQUISA, DESIGN, LEGENDA, METRICAS, COMUNIDADE, SOCIAL ou NENHUM. Depois explique em duas frases o objetivo editorial e o gancho. Não escreva a peça. Relato de Daniel:\n'+excerpt)
   const choice=plan.split('\n')[0].normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase()
   const optional=Object.entries({PESQUISA:1,DESIGN:7,LEGENDA:6,METRICAS:11,COMUNIDADE:12,SOCIAL:15}).filter(([k])=>choice.includes(k)).sort(([x],[y])=>choice.indexOf(x)-choice.indexOf(y)).map(([,i])=>i).filter(i=>i!==author).slice(0,2)
   const ids=[...new Set([0,...optional.filter(i=>[1,11].includes(i)),author,...optional.filter(i=>![1,11,15].includes(i)),14,...optional.filter(i=>i===15)])].filter(i=>agent(i)?.active)
   if(ids.length>8)ids.splice(ids.indexOf(12),1)
   const roster=ids.map(i=>nick(agent(i))+' · '+agent(i).name).join(', ')
   const title=story.replace(/\s+/g,' ').slice(0,180)
   const state=await api({op:'create',flow,title,team:ids,date:'',priority:'Normal',workspace:true})
   mid=state.missions[0].id
   const storeFile=async(kind,body,owner)=>{
    const snapshot=await (await fetch('/api')).json()
    return api({op:'file',rev:snapshot.rev,id:mid,kind,body,owner})
   }
   await storeFile('Relato original',story,0)
   if(reference)await storeFile('Trecho de referência',reference,0)
   await storeFile('Plano do Gerente',plan,0)
   await refresh()
   phase('2/3 · '+mid+' em andamento · '+nick(agent(author))+' está escrevendo')
   say(0,'Daniel, reuni '+roster+'. Vamos preparar '+flow+'.','Gerente · IA local')
   const count=Number(story.match(/\b(\d{1,2})\s*(?:stories|slides|cards|telas)\b/i)?.[1])||(flow==='Stories'?3:flow.startsWith('Carrossel')?(/\bc3\b/i.test(story)?3:7):0)
   const format=count?'Exatamente '+count+' linhas numeradas de 1 a '+count+'. Uma tela por linha, sem subtítulos ou comentários. ':''
   const write='Sou Daniel. Este é meu relato original:\n'+excerpt+'\nEscreva a copy final de '+flow+' em primeira pessoa, fiel ao que aconteceu. '+format+(flow==='Stories'?'Termine com uma enquete com duas opções se fizer sentido. ':'')+'Sem nomes de departamentos, notas de produção ou fatos inventados. Responda apenas com a copy.'
   let draft=await infer(author,write)
   const correct=()=>!count||draft.split('\n').filter(l=>/^\s*(?:\*\*)?(?:(?:story|slide|card|tela)\s*)?\d+[.):-]/i.test(l)).length===count
   if(!correct())draft=await infer(author,write+'\nImportante: '+format)
   if(!correct())draft='[Revisão necessária: conferir a quantidade de telas solicitada, '+count+'.]\n'+draft
   await storeFile('Rascunho local',draft,author)
   phase('3/3 · '+mid+' · Conferindo habilidades e preparando o comando')
   let review='Revisão humana necessária.'
   if(ids.includes(14)){
    phase('3/3 · '+mid+' · '+nick(agent(14))+' está conferindo o rascunho')
    review=await infer(14,'Confira se o texto inventa fatos, sentimentos ou resultados que Daniel não declarou. Cite cada trecho sem apoio e proponha o corte. Se tudo estiver sustentado, escreva apenas "Sem divergências identificadas". Máximo 70 palavras.\nRELATO ORIGINAL:\n'+excerpt.slice(-1550)+'\nRASCUNHO:\n'+draft.slice(0,1400))
    await storeFile('Revisão de fidelidade',review,14)
   }
   const skills=await Promise.all(ids.map(async id=>{
    const a=agent(id),r=await api({op:'doc',source:'Acervo',name:'D27-ficha-'+id+'.md'})
    const c3=/\bc3\b|3 slides/i.test(story)
    const lines=(r.body||'').split('\n').filter(x=>/ — 1\./.test(x)&&!x.startsWith(c3?'criar-carrossel —':'criar-carrossel-c3 —')&&!/youtube|thumbnail/i.test(x)).slice(0,2)
    return nick(a)+' ('+a.name+') — '+a.role+'. '+lines.join(' ')
   }))
   const alerts=[]
   if(/\besqueci\b/i.test(story)&&/sem esquecer|não esqueci/i.test(plan+' '+draft))alerts.push('O relato diz que Daniel esqueceu algo. Confira a negação na proposta.')
   for(const phrase of draft.match(/\b(?:aprendi|percebi|achei|senti|descobri|esperava|adorei|amei)\b/gi)||[])if(!story.toLowerCase().includes(phrase.toLowerCase()))alerts.push('Confirmar a atribuição pessoal “'+phrase+'” ou substituir por pergunta.')
   if(alerts.length)review='Pontos a conferir com Daniel — '+[...new Set(alerts)].join(' ')
   const command=['Missão '+mid+' · '+flow,'Comece sua resposta com o identificador '+mid+' para que o Studio possa localizar a tarefa.','Atue como equipe editorial D27. Use as responsabilidades abaixo para revisar o rascunho e entregar a versão final. Não descreva uma reunião. Preserve a voz de Daniel. Use apenas fatos sustentados pelo relato. Sinalize lacunas e não publique nada.',skills.join('\n'),'RELATO ORIGINAL DE DANIEL\n'+story,'RASCUNHO PARA REVISAR\n'+draft.slice(0,7500),'REVISÃO PRELIMINAR — elimine todas as afirmações sem apoio no relato original.\n'+review.slice(0,1600),'Entregue o texto pronto para uso em '+flow+', separado por peça, com indicações visuais breves quando úteis. Ao final liste somente pendências que dependam de Daniel.'].join('\n\n')
   await storeFile('Comando D27',command,0)
   sessionStorage.removeItem(draftKey)
   finished=true
   if(!modal.open)await refresh()
   const m=get().missions.find(x=>x.id===mid)
   phase(mid+' · Rascunho e comando prontos · Aguardando revisão')
   bar.insertAdjacentHTML('beforeend',button('Ver comando','commandView',mid,'gold')+button('Entregas','open',mid))
   if(!modal.open&&m&&promptFile(m)){say(author,draft.slice(0,360),'Rascunho local');commandView(m)}
  }catch(e){phase((mid?mid+' · ':'')+'Pausa · '+e.message.slice(0,140)+' · Relato preservado.');bar.insertAdjacentHTML('beforeend',button('Retomar relato','delegate'))}
  finally{dispatching=false;if(finished)bar.dataset.ready='yes'}
 }

 actions.returnWork=mid=>{
  const list=get().missions.filter(m=>!m.done&&(!mid||m.id===mid))
  if(!list.length)return alert('Não há missão aberta para receber o resultado.')
  form('Receber resultado',select('mission','Missão',list.map(m=>[m.id,m.id+' · '+m.title.slice(0,55)]),list[0].id)+select('origin','Origem',['ChatGPT','Claude','Claude Code','Local'],'ChatGPT')+'<label>Resultado final<textarea name="final" rows="10" maxlength="29000" required placeholder="Cole a resposta com ou sem o código D27"></textarea></label><label><input type="checkbox" name="finish"> Revisei a entrega e quero encerrar as etapas pendentes desta missão. Não publicar.</label>',async p=>{
   const found=p.final.match(/\bD27-\d{8}-\d{3}\b/g)||[]
   if(found.some(x=>x!==p.mission))throw Error('O código do texto diverge da missão selecionada.')
   if(!p.final.trim())throw Error('Cole o resultado.')
   let state=await (await fetch('/api')).json()
   const id=p.mission,m=state.missions.find(m=>m.id===id&&!m.done)
   if(!m||state.running?.some(x=>x.mid===id))throw Error('Confira se a missão está aberta e fora da fila automática.')
   const update=async op=>state=await api({...op,id,rev:state.rev})
   const kind='Resultado · '+p.origin
   if(!m.files.some(x=>x.split('\n')[0].includes(kind)&&x.split('\n').slice(1).join('\n')===p.final.trim()))await update({op:'file',kind,body:p.final.trim(),owner:0})
   if(p.finish){
    for(const [index,t] of m.tasks.entries()){
     if(t.status==='Concluída')continue
     await update({op:'task',index,owner:t.owner,dep:t.dep,date:t.date||m.date,priority:t.priority||m.priority,status:'Concluída',comment:'Etapa encerrada por Daniel com entrega consolidada via '+p.origin+'. Sem execução externa pelo Studio.'})
    }
    await update({op:'approve'})
   }
   modal.close();await refresh();actions.open(id)
   $('#production')?.remove()
   say(8,id+(p.finish?' concluída.':' recebeu uma nova versão para revisão.'),'Registro local')
  },'Registrar resultado')
  $('[name=final]').oninput=e=>{
   const found=e.target.value.match(/\bD27-\d{8}-\d{3}\b/)?.[0]
   if(list.some(x=>x.id===found))$('[name=mission]').value=found
  }
 }
 const startFlow=(flow,q='')=>live?delegate(flow,q):launch(flow,q)
 if(live){
  const map=$('#map')
  map.addEventListener('dragover',e=>{if(e.dataTransfer.types.includes('application/x-d27')){e.preventDefault();map.classList.add('overMap')}})
  map.addEventListener('dragleave',()=>map.classList.remove('overMap'))
  map.addEventListener('drop',e=>{map.classList.remove('overMap');const flow=e.dataTransfer.getData('application/x-d27');if(Object.hasOwn(teams,flow)){e.preventDefault();delegate(flow)}})
  $('#presets').addEventListener('dragstart',e=>{const b=e.target.closest('[data-action=squad]');if(b)e.dataTransfer.setData('application/x-d27',b.dataset.n)})
 }

 function linksFor(a){
  const links=[]
  if(/^https:\/\/(chatgpt\.com|chat\.openai\.com)\//.test(a.url))links.push({url:a.url,title:a.name+' · principal',kind:'chatgpt'})
  for(const x of a.chatLinks||[]){
   if(!/^[\da-f-]{36}$/i.test(x.id)||!['chatgpt','codex'].includes(x.kind))continue
   const url=(x.kind==='codex'?'codex://threads/':'https://chatgpt.com/c/')+x.id
   if(!links.some(y=>y.url===url))links.push({...x,url})
  }
  return links
 }
 function folders(id){
  const people=id==null?get().agents:[agent(+id)]
  const rows=people.flatMap(a=>linksFor(a).map(x=>({...x,a})))
  form('Pastas de conversas · '+rows.length,'<p>Atalhos do Studio. Cada pasta abre a conversa original. O histórico permanece no serviço de origem.</p><input id="folderSearch" type="search" placeholder="Buscar por pessoa, função ou conversa">'+
    '<div class="folderList">'+rows.map(x=>'<a class="chatFolder" rel="noopener noreferrer" target="_blank" href="'+esc(x.url)+'">'+portrait(x.a,'mini')+'<span>📁 '+esc(x.title)+'<small>'+esc(nick(x.a)+' · '+x.a.name)+' · '+(x.kind==='codex'?'Codex':'ChatGPT')+' ↗</small></span></a>').join('')+'</div>'+
    people.filter(a=>!linksFor(a).length).map(a=>'<p>'+esc(nick(a)+' · '+a.name)+' · sem conversa vinculada</p>').join(''),()=>modal.close(),'Fechar')
  $('#folderSearch').oninput=e=>{for(const row of modal.querySelectorAll('.chatFolder'))row.hidden=!row.textContent.toLowerCase().includes(e.target.value.toLowerCase())}
 }
 function handoff(a,brief){
  const x=linksFor(a).find(x=>x.kind==='chatgpt')
  if(!x)return folders(a.id)
  form('ChatGPT · '+esc(nick(a)),'<p>Destino — '+esc(x.title)+'</p><textarea id="messageGpt" rows="9">'+esc(brief)+'</textarea><p id="transferStatus">Depois de abrir, cole com Ctrl+V e envie no ChatGPT. A resposta fica lá.</p>'+link(x.url,'Abrir sem copiar'),async()=>{
   const msg=$('#messageGpt').value
   const pending=navigator.clipboard.writeText(msg)
   window.open(x.url,'_blank','noopener,noreferrer')
   try{await pending;$('#transferStatus').textContent='Copiado. Se a aba não abriu, use o link abaixo.'}
   catch{$('#messageGpt').select();$('#transferStatus').textContent='Copie com Ctrl+C e cole no chat.'}
  },'Copiar e abrir ChatGPT')
 }
 function meetingChat(m){
  const roster=m.flow==='Reunião geral'?active():m.tasks.map(t=>agent(t.owner))
  const list=roster.map(a=>nick(a)+' · '+a.name).join(', ')
  const briefing=['Você é '+nick(agent(0))+', gerente do D27. Conduza esta reunião editorial em português.','Missão '+m.id+' — '+m.title,'Convocados no Studio — '+list,'Comece com “Daniel, reuni a equipe para esta pauta” e apresente os participantes. Proponha a divisão do trabalho e uma primeira entrega concreta. Identifique as contribuições como propostas simuladas. Não alegue ter acessado outros chats, executado ferramentas ou publicado.'].join('\n')
  handoff(agent(0),briefing)
 }
 Object.assign(actions,{
  folders:()=>folders(),personFolders:id=>folders(id),meetingChat:id=>meetingChat(get().missions.find(m=>m.id===id)),
  chatPerson:async id=>{
   const a=agent(+id),q=$('#speech').value.trim()
   const r=await api({op:'doc',name:'D27-ficha-'+a.id+'.md',source:'Acervo'})
   handoff(a,['Daniel falando com '+nick(a)+' · '+a.name+'.',r.body||a.role,a.instructions,q||'Vamos conversar sobre as prioridades de hoje?'].filter(Boolean).join('\n'))
  }
 })

 function speak(a){
  if(thinking)return
  document.body.classList.remove('drawer')
  const ts=get().missions.filter(m=>!m.done).flatMap(m=>m.tasks.filter(t=>t.owner===a.id&&t.status!=='Concluída').map(t=>t.name+' · '+t.status))
  say(a.id,a.id===0?agenda():ts.join('\n')||'Estou disponível. Minha função é '+a.role+'.','Studio')
 }
 const routeValues=()=>[['local','Qwen local · sem API'],['auto','Provedores ativos por prioridade → local'],...get().accounts.filter(x=>x.enabled&&!['github','google'].includes(x.id)).map(x=>[x.id,connections[x.id][0]])]
 function runForm(m){
  form('Executar com IA','<p>'+esc(m.title)+'</p>'+select('route','Modelo',routeValues(),'local')+'<label><input type="checkbox" name="auto"> Passar rascunhos automaticamente até Revisão ou Social Media</label><label><input type="checkbox" name="web"> Solicitar busca web na etapa Pesquisa (requer API externa)</label><p>A rota externa envia o briefing, entregas e trechos do acervo aos provedores escolhidos. Nenhum post será publicado. O modelo local não consulta a internet.</p>',p=>save({op:'run',id:m.id,route:p.route,auto:!!p.auto,web:!!p.web}),'Executar')
 }
 function launch(flow,proposal=''){
  const roster=()=>teams[$('[name=squad]').value].filter(i=>agent(i)?.active)
  form('Convocar equipe',select('squad','Time',Object.keys(teams),flow)+field('title','Pauta ou objetivo',proposal)+'<div id="roster"></div>'+select('priority','Prioridade',['Normal','Alta','Baixa'],'Normal')+field('date','Prazo','','date',20,true)+select('mode','Início',[['gpt','ChatGPT · reunião com o Gerente'],['manual','Reunião e tarefas guiadas'],['local','IA local · primeira etapa'],['chain','IA local · passar rascunhos']],'gpt')+'<p>A equipe é definida pelo formato. Agentes inativos são omitidos.</p>',async p=>{
   const team=roster()
   if(!team.length)throw Error('Nenhum especialista disponível.')
   let mid
   await save({op:'create',team,flow:p.squad,date:p.date,priority:p.priority,title:p.title,workspace:true},()=>{mid=get().missions[0].id})
   if(!mid)return
   actions.open(mid)
   say(0,'Equipe convocada para '+p.title+'. '+team.map(i=>nick(agent(i))).join(', ')+'.','Studio')
   if(p.mode==='gpt')return meetingChat(get().missions.find(m=>m.id===mid))
   if(p.mode!=='manual')await save({op:'run',id:mid,route:'local',auto:p.mode==='chain',web:false})
  },'Criar e convocar')
  const show=()=>$('#roster').innerHTML=roster().map(i=>'<span>'+portrait(agent(i),'mini')+esc(nick(agent(i)))+' · '+esc(agent(i).name)+'</span>').join('')
  const title=$('[name=title]'),quick=document.createElement('div')
  quick.className='quickTopics';$('#roster').before(quick)
  function choices(){
   show()
   const squad=$('[name=squad]').value
   const posts=Object.values(get().instagram?.posts||{}).filter(x=>x.caption&&Number.isFinite(x.reach))
   const format=squad.startsWith('Carrossel')?'CAROUSEL_ALBUM':squad==='Reels'?'REELS':squad==='Imagem única'?'IMAGE':null
   const ranked=posts.filter(x=>!format||x.type===format).sort((a,b)=>b.reach-a.reach)
   const best=ranked[0]||posts.sort((a,b)=>b.reach-a.reach)[0]
   const suggestions=[
    ['Linha editorial','Planeje a semana com três pautas sobre criatividade, exemplos práticos e uma pergunta para a comunidade.'],
    ['Destaques','Revise a organização dos destaques e sugira uma sequência de apresentação para novos seguidores.'],
    ['Do Acervo','Transforme um roteiro disponível no Acervo em conteúdo com minha linguagem. Se faltar material, indique o que preciso enviar.'],
    ['Bastidores','Mostre como uma ideia sai do rascunho e vira conteúdo. Inclua um exemplo e uma pergunta final.']]
   if(best)suggestions.unshift(['Gerente · '+posts.length+' posts','Crie um novo ângulo para '+squad+' inspirado em “'+best.caption.replace(/\s+/g,' ').slice(0,95)+'” ('+best.reach+' contas alcançadas). Escolha o tema e distribua as etapas sem repetir o post.'])
   if(ranked.length>1)suggestions.push(['Comparar líderes','Compare os ganchos por alcance e proponha um teste. '+ranked.slice(0,2).map(x=>x.caption.slice(0,60)+'… ('+x.reach+')').join(' / ')])
   quick.replaceChildren(...suggestions.map(([label,value])=>{
    const b=document.createElement('button');b.type='button';b.textContent=label;b.title=value
    b.onclick=()=>{title.value=value;title.dispatchEvent(new Event('input',{bubbles:true}));title.focus();quick.querySelectorAll('button').forEach(x=>x.classList.toggle('gold',x===b))}
    return b
   }))
  }
  $('[name=squad]').onchange=choices;choices();title.focus()
 }
 function profile(id){
  const a=agent(+id),p=presets(a)
  form('Identidade · '+esc(a.name),'<div class="preview">'+portrait(a)+'</div>'+field('nick','Nome de trabalho',nick(a),'text',24)+select('face','Retrato',names.map((name,i)=>[i,name]),a.face??a.id%16)+'<div class="filters">'+field('skin','Pele',p.skin,'color')+field('shirt','Roupa',p.shirt,'color')+field('hair','Cabelo',p.hair,'color')+'</div><p>As cores personalizam a figura no mapa. O retrato é uma ilustração fixa.</p><label>Orientações para IA<textarea name="instructions" maxlength="800">'+esc(a.instructions||'')+'</textarea></label>',v=>save({...v,op:'profile',id:a.id}))
  $('[name=face]').onchange=e=>$('.preview').innerHTML=portrait({face:+e.target.value})
 }
 function configure(id){
  const [label,model,url]=connections[id],s=get().accounts.find(x=>x.id===id)
  const ai=!['github','google'].includes(id)
  form(label,'<p>Conector do servidor local. '+(id==='google'?'Token OAuth de curta duração com leitura do Drive. Renove ao expirar.':id==='github'?'Use um token restrito à leitura de conteúdo do repositório.':id==='ollama'?'Servidor local na porta 11434.':'Uma assinatura de chat não inclui créditos da API.')+'</p>'+link(url,id==='ollama'?'Obter Ollama':'Gerenciar credenciais')+field('model',ai?'Modelo':id==='google'?'ID da pasta':'Dono/repositório',s?.model||model)+(id==='ollama'?'':field('key',id==='google'?'Token OAuth de acesso':'Chave ou token','','password',4096,!!s))+(ai?field('rank','Prioridade (1 primeiro)',s?.rank||1,'number')+(id==='ollama'?'':field('limit','Reserva diária (centavos de US$)',s?.limit||0,'number')+field('monthly','Reserva mensal (centavos de US$)',s?.monthly||0,'number')+field('reserve','Reserva por tentativa (centavos de US$)',s?.reserve||0,'number')+'<p>Reservas estimadas. A cobrança real depende do provedor. Zero bloqueia chamadas.</p>')+'<label><input type="checkbox" name="enabled" '+(s?.enabled?'checked':'')+'> Habilitar para execução</label>':'')+(s?button('Desconectar','forget',id):''),async p=>{await api({...p,op:'connect',provider:id});modal.close();await refresh()},'Testar e salvar')
 }
 function accounts(){
  const d=get()
  return button('Instalar Studio','install')+'<h3>Modelos e fontes</h3><p>Credenciais protegidas no Windows. A troca automática segue a prioridade em caso de cota ou indisponibilidade (429/503). O limite é por reserva, não pela fatura.</p><article><b>Qwen 2.5 · 1,5B</b> · '+(d.local?'Instalado':'Ausente')+'<br>Execução local sem tokens de API.</article>'+Object.entries(connections).map(([id,[name]])=>{
   const s=d.accounts.find(x=>x.id===id),sync=['google','github'].includes(id)
   return '<article><h3>'+name+'</h3><p>'+(!s?'Não configurado':esc(s.model)+(sync?'':s.enabled?' · ativo':' · desativado')+(s.limit?' · '+s.used+'/'+s.limit+' ¢ hoje · '+s.monthlyUsed+'/'+s.monthly+' ¢ no mês':''))+'</p>'+button(s?'Configurar':'Conectar','connect',id)+(s&&sync?button('Ler Markdown','syncdocs',id):'')+'</article>'
  }).join('')
 }
 function library(){
  return '<h3>Memória editorial</h3><p>Arquivos .md e .txt em Acervo são lidos a cada minuto. Revise a comparação antes de salvar um aprendizado.</p><div class="row">'+button('Comparar falas','compare','','gold')+button('Ler pasta','scan')+button('Novo aprendizado','learn')+'</div>'+get().docs.map((x,i)=>button(esc(x.name)+'<br><small>'+esc(x.source)+' · '+esc(x.stamp)+'</small>','read',i,'card')).join('')
 }
 function learn(content=''){
  form('Aprendizado validado',field('name','Título do registro')+'<textarea name="body" required>'+esc(content)+'</textarea>',async p=>{await api({...p,op:'learn'});modal.close();await refresh()})
 }
 let installPrompt
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e})
 Object.assign(actions,{
  install:async()=>{
   if(installPrompt){await installPrompt.prompt();installPrompt=null}
   else alert('Abra o Studio no Chrome ou Edge e escolha Instalar aplicativo no menu do navegador. Para apenas abrir em janela própria, use Janela.cmd.')
  },
  campus:()=>{modal.close();document.body.classList.remove('drawer')},
  speak:i=>speak(agent(+i)),squad:flow=>startFlow(flow),identity:profile,
  casual:()=>say(0,agenda(),'Studio'),
  history:()=>form('Histórico local · até 300 mensagens','<article>'+esc(JSON.parse(localStorage.getItem(diary)||'[]').map(x=>x.name+' — '+x.body).join('\n')||textOfLog())+'</article><button type="button" id="eraseDiary">Limpar histórico local</button>',()=>modal.close(),'Fechar')||($('#eraseDiary').onclick=()=>{if(confirm('Apagar o histórico deste navegador? As atas salvas serão preservadas.')){localStorage.removeItem(diary);log=[];modal.close()}}),
  record:()=>{
   if(!record){record=true;log=log.slice(-2);say(8,'Ata aberta. Quando terminarmos, clique em Finalizar ata para conferir o registro.','Registro local');return}
   form('Revisar ata',field('people','Participantes',[...new Set(log.map(x=>x.name))].join(', '))+'<textarea name="content" required rows="10">'+esc(textOfLog())+'</textarea>',p=>save({...p,op:'minutes'},()=>{record=false;log=[];say(8,'Ata salva na aba Atas.','Registro local')}),'Salvar ata')
  },
  skillCard:async id=>{
   const a=agent(+id)
   const r=await api({op:'doc',name:'D27-ficha-'+id+'.md',source:'Acervo'})
   const brief=[nick(a)+' · '+a.name,r.body||a.role,a.instructions||'','Conversa recente',textOfLog().slice(-1600)].join('\n')
   form('Habilidades · '+esc(a.name),'<p>Confira o contexto antes de copiar. Cole no chat escolhido para continuar por lá. Nada é enviado automaticamente.</p><textarea rows="12" id="handoff">'+esc(brief)+'</textarea>'+(a.url&&/^https:\/\/chatgpt\.com\//.test(a.url)?'<a target="_blank" rel="noopener noreferrer" href="'+esc(a.url)+'">Abrir chat vinculado ↗</a>':''),async()=>{await navigator.clipboard.writeText($('#handoff').value);$('dialog h2').textContent='Contexto copiado'},'Copiar contexto')
  },
  send:async()=>{
   const q=$('#speech').value.trim()
   if(!q||thinking)return
   $('#speech').value=''
   if(live&&!/^(status|bom dia|boa noite|boa tarde|o que estamos|reunião geral|convoc|re[úu]n|pessoal,? (carrossel|reels|stories))|re[úu]n.*(galera|equipe|todo mundo)/i.test(q)){chatRoom(who,q);document.querySelector('#postRoom').click();return}
   log.push({name:'Daniel',body:q})
   remember(log.at(-1))
   if(/^(bom dia|boa noite|boa tarde|o que estamos|status)/i.test(q))return say(record?0:8,agenda()+(record?'':' Quer registrar nossa conversa em ata?'),'Studio')
   const hit=/twitter|\bx\b/i.test(q)?'Carrossel Twitter/X':/\breel(s)?\b/i.test(q)?'Reels':Object.keys(teams).find(f=>q.toLowerCase().includes(f.toLowerCase().replace(' editorial','')))
   if(/reunião geral|re[úu]n.*(todo mundo|todos)/i.test(q))return startFlow('Reunião geral',q)
   if(hit&&/^(gerente|cara|re[úu]n|convoc|pessoal|vamos|produz|cria|equipe|time|quero|carrossel|stories|reels|acervo)/i.test(q))return startFlow(hit,q)
   const speaker=who
   thinking=true;reply='Preparando resposta local…';dialogue()
   try{
    const r=await api({op:'talk',owner:speaker,query:agenda()+'\n'+textOfLog().slice(-2400),route:'local'})
    say(speaker,r.text,r.provider)
   }catch(e){say(speaker,e.message,'Aviso')}finally{thinking=false}
  },
  execute:mid=>runForm(get().missions.find(m=>m.id===mid)),cancel:mid=>save({op:'cancel',id:mid}),
  connect:configure,forget:async provider=>{await api({op:'connect',provider,remove:true});modal.close();await refresh()},
  syncdocs:async provider=>{const r=await api({op:'syncSource',provider});await refresh();alert(r.count+' documentos lidos')},
  scan:async()=>{const r=await api({op:'scan'});await refresh();alert(r.count+' arquivos atualizados')},
  learn:()=>learn(),read:async n=>{const x=get().docs[n],r=await api({op:'doc',...x});form(esc(x.name),'<article>'+esc(r.body)+'</article>',()=>modal.close(),'Fechar')},
  compare:()=>{
   form('Roteiro e improviso',area('original','Texto planejado')+area('speech','Transcrição real')+'<div id="comparison"></div>',async p=>{
    const r=await api({op:'compare',...p})
    $('#comparison').innerHTML='<article>'+esc(r.text)+'</article>'+button('Revisar aprendizado','accept')
    actions.accept=()=>learn(r.text)
   },'Comparar localmente')
  }
 })
 document.addEventListener('roomselect',e=>Object.hasOwn(teams,e.detail)?startFlow(e.detail):actions.open(e.detail))
 $('#presets').innerHTML=button('＋ Nova missão','squad','Carrossel editorial')+button('Conversar aqui','chatRoom',0,'gold')+(live?button('Receber resultado','returnWork'):'')+button('📁 Conversas','folders')+Object.keys(teams).map((v,i)=>button(['▥ Carrossel','𝕏 Twitter','▷ Reels','◫ Stories','▧ Imagem','▤ Acervo','↗ Métricas','Comunidade','Produtos','Reunião'][i],'squad',v)).join('')
 if(live)document.querySelectorAll('#presets [data-action=squad]').forEach(b=>{b.draggable=true;b.title='Clique ou arraste para o mapa'})
 return {api,speak,accounts,library,render(){
  if(initial){
   initial=false
   if(live&&location.hash==='#conversa')queueMicrotask(()=>chatRoom(0));if(live&&location.hash==='#delegar')queueMicrotask(()=>delegate('Stories'))
   const hour=new Date().getHours()
   say(8,(hour<12?'Bom dia':hour<18?'Boa tarde':'Boa noite')+', Daniel! Quer que eu registre nossa conversa em ata?','')
  }
 }}
}








