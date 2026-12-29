const PE=88,VISTA='operacao';
async function montar(D27_DADOS){
document.documentElement.style.setProperty('--pe',PE+'px');
const v=D27Visual.mount(document.getElementById('d27'),{data:D27_DADOS,view:VISTA,mode:'completo',power:'auto',maxFps:30,bottomInset:PE+62,portraits:window.D27_RETRATOS,
 onRequestAction:async()=>({ok:true,message:'Abra a Central para executar essa ação.'}),onOpenTask:()=>{}});window.v=v;
const $=i=>document.getElementById(i),GIRO=.045;let auto=true,volta=0;
const calmo=()=>v.spin(auto&&!v._app.selected?GIRO:0);
function segura(b,s){let on=false,t=0;const ini=e=>{on=true;t=Date.now();v.spin(s);e.preventDefault()},fim=()=>{if(!on)return;const falta=Math.max(0,450-(Date.now()-t));on=false;setTimeout(()=>{if(!on)calmo()},falta)};b.addEventListener('pointerdown',ini);['pointerup','pointerleave','pointercancel'].forEach(k=>b.addEventListener(k,fim));b.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){v.spin(s);setTimeout(calmo,450)}})}
segura($('esq'),-.9);segura($('dir'),.9);
$('auto').onclick=()=>{auto=!auto;$('auto').setAttribute('aria-pressed',auto);calmo()};
document.getElementById('d27').addEventListener('pointerup',()=>setTimeout(calmo,60));
calmo();return v}
const faixa=document.querySelector('#motores'), nomes={codex:'ChatGPT · Codex',claude:'Claude',hermes:'Hermes',opencode:'OpenCode',local:'PC',ollama:'Ollama'}
let versao='',mapa,visual,alertas=''
async function consultar(){
 try{
  const [r,estado]=await Promise.all(['/estado?v='+encodeURIComponent(versao),'/atividade'+(visual?location.search:'')].map(url=>fetch(url,{cache:'no-store',signal:AbortSignal.timeout(4000)})))
  if(!r.ok||!estado.ok)throw Error()
  const {online,ativos,disponiveis}=await estado.json()
  if(r.status!==204){
   const x=await r.json(),novo=x.mapa
   const chave=JSON.stringify([novo.nodes,novo.edges])
   if(!visual)visual=await montar(novo)
   else if(mapa!==chave){const s=visual._app.selected;visual.setData(novo);if(s&&novo.nodes.some(n=>n.id===s))visual.select(s)}
   mapa=chave;versao=x.v
   const a=x.painel.decisoes.length,b=x.painel.lembretes.filter(t=>!t.done&&t.quando&&t.quando.slice(0,10)<=new Date().toLocaleDateString('sv-SE')).length
   const ativosEquipe=x.painel.equipe.filter(p=>p.estado==='running').map(p=>p.nome)
   alertas=(ativosEquipe.length?'Em andamento · '+ativosEquipe.join(', ')+' · ':'')+'Lia · '+a+' para decidir · '+b+' lembrete(s) até hoje'
  }
  const itens=Object.entries(nomes).map(([k,n])=>{
   const el=document.createElement('span'),q=ativos.filter(a=>a===k).length
   el.className=q?'ativo':disponiveis.includes(k)?'pronto':''
   el.textContent=n+(q?' • trabalhando'+(q>1?' ×'+q:''):'')
   return el
  })
  const l=document.createElement('b');l.textContent=(online?'':'Jarvis offline · ')+alertas
  faixa.replaceChildren(...itens,l)
 }catch(e){faixa.textContent='Central indisponível · aguardando reconexão';console.warn(e.message)}
 finally{setTimeout(consultar,2000)}
}
consultar()
