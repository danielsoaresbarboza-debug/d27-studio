(()=>{
let filtro='Tudo',limite=60
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
function eventos(p){
 const l=[]
 function add(d,k,n,s,id){
  const br=String(d).match(/^(\d\d)\/(\d\d)\/(\d{4}),? (\d\d:\d\d(?::\d\d)?)/)
  const data=new Date(br?br[3]+'-'+br[2]+'-'+br[1]+'T'+br[4]:d)
  if(!d||isNaN(+data))return
  l.push({t:+data,k,n,s,id,dia:data.toLocaleDateString('pt-BR'),hora:data.toLocaleTimeString('pt-BR')})
 }
 for(const [id,ms] of Object.entries({...p.conversas,0:p.chat||[]})){
  const nome=+id?p.equipe.find(x=>x.id===+id)?.nome||'Equipe '+id:'Jarvis'
  for(const m of ms)add(m.quando,m.entrega?'Entregas':'Conversas',m.de==='daniel'?'Você → '+nome:nome+(m.entrega?' · Entrega':' → Você'),m.texto||m.titulo,+id)
 }
 for(const f of p.fluxos||[]){
  add(f.criado,'Produção','Produção iniciada',f.titulo)
  for(const [k,d] of Object.entries(f.quandos||{}))add(d,'Produção',({arte:'Arte concluída',aprova:'Aprovação',posta:'Publicação registrada',levou:'Material encaminhado',texto:'Texto concluído',revisa:'Revisão'})[k]||k,f.titulo)
 }
 for(const m of [...p.missoes,...p.concluidas])for(const s of m.logs||m.historico||[])add(s,'Produção',m.titulo,String(s).replace(/^.*?·\s*/,''))
 for(const a of p.atas||[])add(a.quando,'Atas',a.quem||'Ata',a.texto)
 for(const r of p.conselho||[]){add(r.quando,'Conversas','Conselho',r.tema);for(const m of r.falas||[])add(m.quando,'Conversas',m.nome||'Conselho',m.texto)}
 for(const x of p.instagram?.posts||[]){
 if(!/^\d{4}-\d\d-\d\d$/.test(x.dia))continue
 add(x.dia+'T00:00:00','Posts','Instagram · '+x.tipo,x.texto||x.id)
 l.at(-1).hora='Sem hora';if(/^https:\/\/(www\.)?instagram\.com\//.test(x.url))l.at(-1).url=x.url
 }
 return l.sort((a,b)=>b.t-a.t)
}
function diario(p){
 const l=eventos(p).filter(x=>filtro==='Tudo'||x.k===filtro)
 let dia=''
 return '<section class="d-placa" style="margin-bottom:16px"><h2 class="d-h3">Atividade registrada <span class="d-3 d-peq">'+l.length+'</span></h2><div class="di-f" role="group" aria-label="Mostrar">'+['Tudo','Conversas','Entregas','Produção','Posts','Atas'].map(k=>'<button data-diario="'+k+'" aria-pressed="'+(k===filtro)+'">'+k+'</button>').join('')+'</div><div id="registro-d27" class="di-l">'+(l.slice(0,limite).map(x=>{
 const h=dia===x.dia?'':'<h3>'+x.dia+'</h3>';dia=x.dia
 return h+'<details><summary><time>'+x.hora+'</time><b>'+esc(x.n)+'</b><span class="priv d-2">'+esc(String(x.s||'').slice(0,90))+'</span></summary><p class="priv">'+esc(x.s)+'</p>'+(x.id!=null?'<button class="d-bt" data-dialogo="'+x.id+'">Abrir conversa</button>':x.url?'<a class="d-link" target="_blank" rel="noopener" href="'+esc(x.url)+'">Ver publicação</a>':'')+'</details>'
 }).join('')||'<p class="d-2">Nenhum registro aqui ainda.</p>')+(limite<l.length?'<button class="d-bt" data-diario="mais">Ver mais</button>':'')+'</div></section>'
}
window.diarioD27=diario
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-diario],[data-dialogo]');if(!b)return
 const K=window.D27Central
 if(b.dataset.dialogo!=null)return K.conversas.abre(+b.dataset.dialogo)
 const y=document.querySelector('#registro-d27').scrollTop,mais=b.dataset.diario==='mais'
 if(mais)limite+=60;else{filtro=b.dataset.diario;limite=60}
 b.closest('section').outerHTML=diario(K.P());if(mais)document.querySelector('#registro-d27').scrollTop=y
})
})()
