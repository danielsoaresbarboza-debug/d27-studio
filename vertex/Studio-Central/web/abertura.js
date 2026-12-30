(() => {
/* Universo vetorial. Cada quadro é projetado de novo na resolução do painel. */
function universo(ctx,w,h,t,mini=false){
 const x=ctx,pi=Math.PI,tau=2*pi,cl=v=>Math.max(0,Math.min(1,v)),ease=v=>1-(1-cl(v))**3
 let seed=273
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const css=getComputedStyle(document.documentElement)
 const cor=(k,d)=>css.getPropertyValue('--d27-'+k).trim()||d
 // A abertura acompanha a cor do Jarvis: ouro de fábrica, ou a que o Daniel escolheu.
 const jv=k=>css.getPropertyValue('--jv-'+k).trim()
 const ac=jv('cor')||'#ffb51b',luz=jv('clara')||'#ffda83',fundo='#060608',placa='#1e1b17',texto='#fffaf0'
 const u=Math.min(w,h),r=mini?u*.33:Math.min(w*.305,h*.213),cy=mini?h*.5:h*.393
 const line=(c,b)=>{x.strokeStyle=c;x.lineWidth=b;x.stroke()}
 function dot(a,b,s,c){x.fillStyle=c;x.beginPath();x.arc(a,b,s,0,tau);x.fill()}
 function halo(a,b,s,c){
   const g=x.createRadialGradient(a,b,0,a,b,s)
   c.forEach(([p,v])=>g.addColorStop(p,v))
   x.fillStyle=g;x.fillRect(a-s,b-s,2*s,2*s)
 }
 function sun(a,b,s){
   halo(a,b,s,[[0,texto],[.045,luz],[.18,ac+'88'],[.46,ac+'32'],[1,ac+'00']])
   dot(a,b,s*.036,texto)
 }
 const smooth=v=>cl(v)**2*(3-2*cl(v))
 const zoom=mini?0:1-smooth((t+.05)/2.48)
 const R=r*Math.exp(zoom*1.96),px=Math.max(.7,r/290)
 const horizon=cy-r+(h*.49-cy+r)*zoom
 const tilt=-.34+.23*zoom
 const dawn=mini?0:Math.exp(-(((t-.85)/.38)**2))
 const ignition=mini?1:smooth((t-.58)/1.56)
 x.save()
 if(!mini){
   x.fillStyle=fundo;x.fillRect(0,0,w,h)
   halo(w*.48,cy,u*.94,[[0,placa],[.65,fundo],[1,'#07090900']])
   for(let i=0;i<Math.min(2300,w*h/1650);i++){
    const s=.24+rnd()**6*u*.0011,par=1+s*.055*zoom
    const a=w/2+(rnd()-.5)*w*par,b=h*.38+(rnd()-.38)*h*par
    x.globalAlpha=.24+.55*Math.sin(i+t*.62)**2
    dot(a,b,s,i%3?'#fff3dc':luz)
   }
 }
 x.globalAlpha=mini?1:ease(t/.32)*cl((5.5-t)/.38)
 x.translate(w/2,horizon+R)
 seed=327
 x.rotate(tilt)
 // Borda atmosférica e luz difusa
 halo(0,0,R*1.46,[[0,fundo],[.66,ac+'46'],[.685,luz+'a6'],[.696,ac+'60'],[.75,ac+'18'],[1,ac+'00']])
 const q=-pi/2-tilt+(mini?.39*Math.sin(t*.27):-.052*zoom+.39*(1-zoom)*Math.sin(t*1.45-5.45))
 const ax=R*Math.cos(q),ay=R*Math.sin(q)
 halo(ax,ay,r*(1.25+dawn),[[0,texto],[.065,luz+'df'],[.25,ac+'56'],[1,ac+'00']])
 function rings(front){
  if(!ignition)return
  x.save();x.globalAlpha*=ignition
  if(!mini){
    // Faixas de partículas em perspectiva, ocultas pelo hemisfério próximo.
    let v=427
    const dust=()=>((v=Math.imul(v,1664525)+1013904223>>>0)/4294967296)
    for(let i=0;i<3600;i++){
      const a=dust()*tau+t*.21,k=1.15+dust()**1.8*.52,b=(dust()-.5)*.012
      if((Math.sin(a)>0)!==front||k>1.38&&k<1.43)continue
      const z=Math.sin(a),y=(z*k*.235+b)*R
      x.fillStyle=i%8===0?texto+'ca':i%3===0?ac+'73':luz+'49'
      x.fillRect(Math.cos(a)*k*R,y,px*(1.1+Math.abs(z)*1.15),px*.94)
    }
  }
  for(let i=0;i<4;i++){
   const A=R*(1.15+i*.163),B=A*.235
   x.beginPath();x.ellipse(0,0,A,B,0,front?0:pi,front?pi:tau);line([luz+'ae',luz+'81',ac+'41',ac+'69'][i],px*(i===1?1.35:.65))
   for(let j=0;j<3;j++){
    const q=(t*(.31+i*.06)+i*1.71+j*2.1)%tau
    if((q<pi)===front){
      if(j===0){
        for(let m=0;m<18;m++){
          const e=q-m*.024
          if(e<(front?0:pi))break
          x.beginPath();x.ellipse(0,0,A,B,0,e,e+.025)
          line(luz+Math.round(228*(1-m/18)**2).toString(16).padStart(2,'0'),px*2.15)
        }
      }
      sun(A*Math.cos(q),B*Math.sin(q),R*(j===0?.123:.04))
    }
   }
  }
  x.restore()
 }
 rings(false)
 x.save()
 x.beginPath();x.arc(0,0,R,0,tau);x.clip()
 const g=x.createRadialGradient(-R*.38,-R*.35,0,0,0,R)
 ;[placa,fundo,'#060910',placa,ac].forEach((v,i)=>g.addColorStop([0,.43,.80,.982,1][i],v))
 x.fillStyle=g;x.fillRect(-R,-R,2*R,2*R)
 const points=[]
 const limb=x.createRadialGradient(0,0,R*.52,0,0,R)
 limb.addColorStop(0,ac+'00');limb.addColorStop(.86,ac+'0c');limb.addColorStop(.988,luz+'76');limb.addColorStop(1,texto)
 x.fillStyle=limb;x.fillRect(-R,-R,R*2,R*2)
 x.save()
 x.globalAlpha*=ignition
 for(let k=-3;k<=3;k++){
   const v=k*.245,b=R*Math.sqrt(1-v*v)
   x.beginPath();x.ellipse(0,R*v,b,b*.105,0,0,pi);line(texto+'16',px*.65)
   x.beginPath();x.ellipse(0,0,Math.max(.1,Math.abs(v)*R),R,0,0,tau);line(texto+'09',px*.74)
 }
 for(let i=0;i<(ignition===0?0:mini?1150:10700);i++){
   const y=rnd()*2-1,a=rnd()*tau,v=Math.sqrt(1-y*y),z=v*Math.cos(a+t*.105),p=v*Math.sin(a+t*.105)
   const k=Math.sin(a*6+y*7)+Math.sin(y*15-a*3)+.45*Math.cos(a*17+y*23)+.19*Math.sin(y*55)
   const size=rnd()
   if(z<0)continue
   if(i<420)points.push([p*R,y*R,i])
   if(k<.27&&size<.92)continue
   dot(p*R,y*R,px*(.42+size*.98),k>.92?luz+'dc':ac+'58')
 }
 for(let i=0;i<points.length;i++){
   const [a,b,id]=points[i]
   for(let j=i+1;j<points.length;j++){
     const [c,d,id2]=points[j]
     if((c-a)**2+(d-b)**2>R*R*.054)continue
     x.beginPath();x.moveTo(a,b);x.lineTo(c,d);line(ac+'53',px*.76)
     if((id+id2)%11===0){
       const v=(t*.82+id*.23)%1
       dot(a+(c-a)*v,b+(d-b)*v,px*1.65,texto)
     }
   }
   dot(a,b,px*1.36,luz)
   if(id%6===0)sun(a,b,R*(.032+.037*Math.sin(id+t*1.6)**2))
 }
 if(!mini&&ignition){
   // Arcos entre polos de luz com uma frente de propagação.
   const hubs=[[-.81,.03],[-.49,-.35],[-.24,.26],[.26,-.38],[.69,-.07],[.56,.49]]
   for(const [i,j] of [[0,1],[1,3],[1,2],[2,3],[2,5],[3,4],[4,5]]){
     const [a,b]=hubs[i],[c,d]=hubs[j]
     const at=v=>[R*(a+(c-a)*v),R*(b+(d-b)*v-.87*v*(1-v))]
     const v=(t*.65+i*.24+j*.31)%1
     x.beginPath();x.moveTo(a*R,b*R);x.quadraticCurveTo((a+c)*R/2,((b+d)/2-.435)*R,c*R,d*R);line(luz+'89',px)
     sun(...at(v),r*.052)
   }
   for(const [a,b] of hubs)sun(a*R,b*R,r*.11)
 }
 x.restore()
 const shadow=x.createLinearGradient(-R*.48,-R,R*.15,R)
 shadow.addColorStop(0,ac+'27');shadow.addColorStop(.32,fundo+'00');shadow.addColorStop(1,'#010306be')
 x.fillStyle=shadow;x.fillRect(-R,-R,2*R,2*R)
 x.restore()
 x.beginPath();x.arc(0,0,R,0,tau);line(luz,px*1.55)
 rings(true)
 const flare=mini?0:Math.exp(-(((t-3.76)/.31)**2))
 x.translate(ax,ay);x.rotate(-tilt)
 x.globalCompositeOperation='lighter'
 sun(0,0,r*(.50+.47*flare+.67*dawn))
 x.save()
 x.scale(1,.055)
 halo(0,0,r*(.8+flare+dawn),[[0,texto],[.19,ac+'9f'],[1,ac+'00']])
 x.restore()
 x.scale(1,.006)
 halo(0,0,r*(1.25+1.5*flare+2*dawn),[[0,'#ffffff'],[.17,luz+'be'],[1,ac+'00']])
 x.restore()
 if(mini)return
 x.save()
 x.globalAlpha=smooth((t-1.84)/.74)*cl((5.5-t)/.38)
 x.translate(w/2,cy+r*1.46)
 const f=Math.min(w*.114,h*.084)
 x.textAlign='center';x.font='600 '+f+'px "D27 Saira","Segoe UI"';x.letterSpacing=f*(.19+.23*(1-ease((t-1.8)/1.32)))+'px'
 const mark=x.createLinearGradient(0,-f,0,0)
 mark.addColorStop(0,texto);mark.addColorStop(.41,texto);mark.addColorStop(.75,luz);mark.addColorStop(1,ac)
 x.fillStyle=mark;x.fillText('VORTEX',f*.095,0)
 // A última nota projeta uma frente de luz sobre a marca.
 if(t>=3.76&&t<4.55){
   const v=ease((t-3.76)/.79)
   x.save();x.globalAlpha*=(1-v)*.9
   for(const sign of [-1,1]){
     x.beginPath();x.moveTo(sign*f*.55,f*.62);x.lineTo(sign*f*(.55+v*1.95),f*.62);line(luz,px*1.6)
     sun(sign*f*(.55+v*1.95),f*.62,f*.19)
   }
   x.restore()
 }
 const pos=(t-3.26)*f*6-f*3
 if(Math.abs(pos)<f*3.5){
   const shine=x.createLinearGradient(pos-f*.73,0,pos+f*.73,0)
   shine.addColorStop(0,'#ffffff00');shine.addColorStop(.5,'#ffffff');shine.addColorStop(1,'#ffffff00')
   x.fillStyle=shine;x.fillText('VORTEX',f*.095,0)
 }
 for(let i=0;i<4;i++){
  const a=(i-1.5)*f*.52,b=f*.62
  x.beginPath();x.arc(a,b,f*.067,0,tau);line(luz,px*1.35)
  if(t>[2.49,2.90,3.24,3.76][i]){dot(a,b,f*.067,ac);sun(a,b,f*.24);const dt=(t-1.55-i*.55)/.48;if(dt<1){x.save();x.globalAlpha*=1-dt;x.beginPath();x.arc(a,b,f*(.08+.17*dt),0,tau);line(luz,px);x.restore()}}
 }
 x.font='500 '+f*.21+'px "D27 Saira","Segoe UI"';x.letterSpacing=f*.046+'px';x.fillStyle=texto
 x.fillText(t<3.76?'INICIANDO SISTEMA':'SISTEMA ONLINE',0,f*1.24)
 x.restore()
}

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
  function abre(demo=false,manual=true){
    if(janela||fundo)return
    const a=janela=document.createElement('dialog')
    a.id='abertura'
    a.setAttribute('aria-label',demo?'Demonstração fictícia do Vortex':'Abertura do Vortex')
    a.classList.toggle('quieto',parado())
    a.innerHTML='<div class="vx-hero"><canvas aria-label="VORTEX"></canvas></div><button class="vx-sair">'+(demo?'Sair da demonstração':'Pular')+'</button>'
    document.body.append(a)
    a.showModal()
    let timer,anterior,tempo=0,indice=-1,pausa=false
    let som,marco
    function fecha(){
      som?.close().catch(()=>{})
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
      const c=a.querySelector('canvas'),ctx=c.getContext('2d'),inicio=performance.now()
      if(manual&&!parado()&&window.somVortex){
        try{
          som=new AudioContext()
          const bytes=Uint8Array.from(atob(window.somVortex.split(',')[1]),c=>c.charCodeAt(0))
          Promise.all([som.resume(),som.decodeAudioData(bytes.buffer)]).then(([,buffer])=>{
            if(janela!==a||som.state!=='running')return
            const fonte=som.createBufferSource(),ganho=som.createGain()
            fonte.buffer=buffer
            ganho.gain.value=.8
            fonte.connect(ganho).connect(som.destination)
            const atraso=(performance.now()-inicio)/1000
            if(atraso>=buffer.duration)return
            marco=som.currentTime-atraso
            fonte.start(0,atraso)
            fonte.onended=()=>{if(som.state!=='closed')som.close().catch(()=>{})}
          }).catch(()=>som.close().catch(()=>{}))
        }catch{} 
      }
      let ultimo=-100
      function quadro(ms){
        if(janela!==a)return
        const mini=a.classList.contains('vx-show'),dpr=devicePixelRatio||1
        const w=Math.round(c.clientWidth*dpr),h=Math.round(c.clientHeight*dpr)
        if(w&&h&&(ms-ultimo>=32||w!==c.width||h!==c.height)){
          if(c.width!==w||c.height!==h){c.width=w;c.height=h}
          ctx.clearRect(0,0,w,h)
          universo(ctx,w,h,parado()?4:!mini&&marco!=null&&som.state==="running"?som.currentTime-marco:Math.max(0,(ms-inicio)/1000),mini)
          ultimo=ms
        }
        if(!parado())requestAnimationFrame(quadro)
      }
      janela.pinta=()=>quadro(performance.now())
      janela.pinta()
      timer=setTimeout(demo?apresenta:fecha,parado()?1800:5500)
    }
    function apresenta(){
      a.classList.remove('vx-inicio')
      a.classList.add('vx-show');if(parado())a.pinta()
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
    abre(false,false)
  }
  if(document.hidden)document.addEventListener('visibilitychange',diaria,{once:true})
  else diaria()
})()
