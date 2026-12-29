(() => {
  const le = k => { try { return localStorage.getItem(k) } catch { return null } }
  const poe = (k,v) => { try { localStorage.setItem(k,v) } catch {} }
  const parado = () => le('d27.vivo')==='parado'||matchMedia('(prefers-reduced-motion: reduce)').matches
  const fundo = new URLSearchParams(location.search).has('fundo')
  const cenas = [
    ['Briefing','Você','Transforme o áudio da oficina em três Stories sobre criatividade.','Transcrever áudio','Abrir roteiro','Separar referências'],
    ['Transcrição','Transcriptor','“Passei uma semana esperando a ideia perfeita. Aí peguei o lápis e desenhei uma linha.”','Áudio transcrito','Identificar trechos','Organizar notas'],
    ['Distribuição','Caio','Cora fica com a narrativa. Rivi prepara a direção visual enquanto o GPT confere os fatos.','Distribuir tarefas','Montar sequência','Conferir transcrição'],
    ['Roteiro','Cora · Claude','01   Uma semana esperando a ideia perfeita.\n02   O que destravou? Uma linha no papel.\n03   Qual vai ser sua primeira linha hoje?','Escrever 3 telas','Definir enquadramentos','Revisar texto'],
    ['Direção de arte','Rivi','Plano fechado no papel em branco. O traço entra em cena e conduz o olhar até a pergunta final.','Preparar composição','Selecionar cores','Ajustar contraste'],
    ['Revisão','GPT','O relato confere com o áudio. Sugiro manter a pergunta final e dar mais tempo para a leitura.','Validar relato','Revisar ritmo','Checar legibilidade'],
    ['Organização','OpenCode','Roteiro, transcrição e guia visual reunidos na pasta Oficina Criativa.','Organizar arquivos','Criar índice','Conferir versões'],
    ['Memória','Hermes · Cerberus','Sugestão de regra para os próximos Stories. Começar com uma cena real e terminar com uma ação simples.','Comparar decisões','Preparar proposta','Aguardar aprovação'],
    ['Entrega','Jarvis','Três Stories prontos para sua revisão. A publicação continua nas suas mãos.','Roteiro pronto','Visuais planejados','Revisão concluída']
  ]
  let janela
  function abre(demo=false){
    if(janela||fundo)return
    const a=janela=document.createElement('dialog')
    a.id='abertura'
    a.setAttribute('aria-label',demo?'Demonstração fictícia do Vortex':'Abertura do Jarvis')
    a.classList.toggle('quieto',parado())
    a.innerHTML='<div class="vx-hero"><div class="vx-orbe"></div><div class="vx-nome">JARVIS<small>Iniciando o Vortex</small></div></div><button class="vx-sair">'+(demo?'Sair da demonstração':'Pular')+'</button>'
    document.body.append(a)
    a.showModal()
    let timer,anterior,tempo=0,indice=-1,pausa=false
    function fecha(){
      clearTimeout(timer)
      document.removeEventListener('keydown',tecla,true)
      a.close()
      a.remove()
      janela=null
    }
    function tecla(ev){
      ev.stopImmediatePropagation()
      if(ev.key==='Escape'){ev.preventDefault();fecha()}
    }
    document.addEventListener('keydown',tecla,true)
    a.querySelector('.vx-sair').onclick=fecha
    function inicia(){
      if(janela!==a)return
      a.querySelector('.vx-orbe').innerHTML=window.D27Jarvis?.('',true)||'<span class="vx-fallback"></span>'
      a.classList.add('vx-inicio')
      timer=setTimeout(demo?apresenta:fecha,parado()?1800:5500)
    }
    function apresenta(){
      a.classList.remove('vx-inicio')
      a.classList.add('vx-show')
      a.insertAdjacentHTML('beforeend','<section class="vx-cena"><div class="vx-tag">VORTEX　 /　 DEMONSTRAÇÃO</div><h2></h2><div class="vx-fala" aria-live="polite"></div><div class="vx-tarefas"></div><progress max="90000" value="0"></progress><div class="vx-botoes"><button>Anterior</button><button>Pausar</button><button>Próxima</button><button>Reiniciar</button></div><small>Dados fictícios · Nenhuma ação real</small></section>')
      const [volta,para,vai,reinicia]=a.querySelectorAll('.vx-botoes button')
      const mostra=()=>{
        const i=Math.min(8,Math.floor(tempo/10000)),parte=tempo-i*10000
        if(i!==indice){
          indice=i
          const [titulo,autor,fala,...tarefas]=cenas[i]
          a.querySelector('h2').textContent='0'+(i+1)+'  /  '+titulo
          a.querySelector('.vx-fala').innerHTML='<b>'+autor+'</b><div>'+fala+'</div>'
          a.querySelector('.vx-tarefas').innerHTML=tarefas.map(t=>'<div><i></i>'+t+'</div>').join('')
        }
        a.querySelectorAll('.vx-tarefas i').forEach((x,j)=>{x.textContent=i===7&&j===2?'○':parte>2500+j*2400?'✓':'•••'})
        a.querySelector('progress').value=tempo
        volta.disabled=!i
        vai.disabled=i===8
        para.textContent=tempo>=90000?'Repetir':pausa?'Continuar':'Pausar'
      }
      function posiciona(t){tempo=t;anterior=performance.now();mostra()}
      volta.onclick=()=>posiciona(Math.max(0,indice-1)*10000)
      vai.onclick=()=>posiciona(Math.min(8,indice+1)*10000)
      reinicia.onclick=()=>{pausa=false;posiciona(0)}
      para.onclick=()=>{if(tempo>=90000)return reinicia.click();pausa=!pausa;posiciona(tempo)}
      function roda(){
        const agora=performance.now()
        if(!pausa&&!document.hidden)tempo=Math.min(90000,tempo+Math.min(500,agora-anterior))
        anterior=agora
        mostra()
        timer=setTimeout(roda,150)
      }
      anterior=performance.now()
      roda()
    }
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',inicia,{once:true})
    else inicia()
  }
  const api=window.VertexAbertura={abre:()=>abre(),demo:()=>abre(true),liga:v=>poe('vertex.abertura',v?'1':'0'),get ligada(){return le('vertex.abertura')!=='0'}}
  document.addEventListener('click',ev=>{
    const b=ev.target.closest?.('[data-abertura]')
    if(!b)return
    if(b.dataset.abertura==='ver')return abre()
    if(b.dataset.abertura==='demo')return abre(true)
    api.liga(!api.ligada)
    b.setAttribute('aria-pressed',api.ligada)
    b.textContent=api.ligada?'Abertura ligada':'Abertura desligada'
  })
  function diaria(){
    if(fundo||parado()||!api.ligada||document.hidden)return
    const hoje=new Date().toLocaleDateString('sv-SE')
    if(le('vortex.dia')===hoje)return
    poe('vortex.dia',hoje)
    abre()
  }
  if(document.hidden)document.addEventListener('visibilitychange',diaria,{once:true})
  else diaria()
})()
