import {spawn,spawnSync} from 'node:child_process'
import {existsSync} from 'node:fs'
const ids=['openai','anthropic','gemini','ollama','github','google']
const labels={openai:'OpenAI',anthropic:'Claude',gemini:'Gemini',ollama:'Ollama',github:'GitHub',google:'Google Drive'}
export const localReady=()=>existsSync('runtime/qwen.gguf')&&existsSync('node_modules/node-llama-cpp')
export function protect(input,reverse=false){
 const code="Add-Type -AssemblyName System.Security; $x=[Console]::In.ReadToEnd(); $b=[Convert]::FromBase64String($x); [Console]::Write([Convert]::ToBase64String([Security.Cryptography.ProtectedData]::"+(reverse?'Unprotect':'Protect')+"($b,$null,'CurrentUser')))"
 const result=spawnSync('powershell.exe',['-NoProfile','-NonInteractive','-Command',code],{input:reverse?input:Buffer.from(input).toString('base64'),encoding:'utf8',windowsHide:true})
 if(result.status||!result.stdout)throw Error('Proteção de credenciais indisponível neste perfil do Windows')
 return reverse?Buffer.from(result.stdout,'base64').toString():result.stdout
}
async function request(url,headers={},body,raw=false){
 const r=await fetch(url,{method:body?'POST':'GET',headers:{...headers,...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(90000),redirect:'error'})
 if(!r.ok)throw Object.assign(Error('HTTP '+r.status),{retry:[429,503].includes(r.status)})
 return raw?await r.text():await r.json()
}
export function vault(db){
 db.exec('CREATE TABLE IF NOT EXISTS vault(id TEXT PRIMARY KEY,secret TEXT,settings TEXT); CREATE TABLE IF NOT EXISTS budget(day TEXT,provider TEXT,cents INTEGER,model TEXT)')
 const settings=()=>db.prepare('SELECT id,settings FROM vault').all().map(r=>({id:r.id,...JSON.parse(r.settings)}))
 const find=id=>settings().find(x=>x.id===id)
 const key=id=>{const r=db.prepare('SELECT secret FROM vault WHERE id=?').get(id);return r?.secret?protect(r.secret,true):''}
 const header=(id,k)=>id==='anthropic'?{'x-api-key':k,'anthropic-version':'2023-06-01'}:id==='gemini'?{'x-goog-api-key':k}:id==='ollama'?{}:{Authorization:'Bearer '+k}
 const urls={openai:'https://api.openai.com/v1/models',anthropic:'https://api.anthropic.com/v1/models',gemini:'https://generativelanguage.googleapis.com/v1beta/models',ollama:'http://127.0.0.1:11434/api/tags',github:'https://api.github.com/user',google:'https://www.googleapis.com/drive/v3/about?fields=user'}
 async function register(p){
  const id=p.provider
  if(!ids.includes(id))throw Error('Provedor desconhecido')
  if(p.remove){db.prepare('DELETE FROM vault WHERE id=?').run(id);return}
  const k=id==='ollama'?'':p.key?.trim()||key(id)
  if(!k&&id!=='ollama')throw Error('Insira uma credencial própria da API')
  const model=String(p.model||'').trim()
  if(!/^[\w.:/-]{1,120}$/.test(model)||model.includes('..'))throw Error('Identificador inválido')
  if(id==='github'&&!/^[\w.-]+\/[\w.-]+$/.test(model))throw Error('Use dono/repositório')
  if(id==='google'&&!/^[\w-]+$/.test(model))throw Error('ID da pasta inválido')
  const data=await request(urls[id],header(id,k))
  if(id==='ollama'&&!data.models?.some(m=>m.name===model))throw Error('Modelo ausente no Ollama')
  if(id==='openai'&&!data.data?.some(m=>m.id===model))throw Error('Modelo indisponível para a conta')
  if(id==='github')await request('https://api.github.com/repos/'+model,header(id,k))
  if(id==='google')await request('https://www.googleapis.com/drive/v3/files/'+model+'?fields=id',header(id,k))
  const amount=v=>Number.isInteger(+v)&&+v>0&&+v<=100000?+v:0
  const config={model,reserve:amount(p.reserve),limit:amount(p.limit),monthly:amount(p.monthly),rank:amount(p.rank)||5,enabled:!!p.enabled}
  db.prepare('INSERT OR REPLACE INTO vault VALUES(?,?,?)').run(id,k?protect(k):'',JSON.stringify(config))
 }
 async function sync(id){
  const cfg=find(id)
  if(!cfg||!['github','google'].includes(id))throw Error('Configure a fonte')
  const h=header(id,key(id)),items=[]
  if(id==='github'){
   const base='https://api.github.com/repos/'+cfg.model
   const tree=await request(base+'/git/trees/HEAD?recursive=1',h)
   for(const f of tree.tree.filter(f=>f.type==='blob'&&/\.md$/i.test(f.path)&&f.size<100000).slice(0,50)){
    const b=await request(base+'/git/blobs/'+f.sha,h)
    items.push({source:'GitHub',name:cfg.model+'/'+f.path,body:Buffer.from(b.content,'base64').toString()})
   }
  }else{
   const dirs=[cfg.model]
   for(let i=0;i<Math.min(dirs.length,20)&&items.length<60;i++){
    const q=encodeURIComponent("'"+dirs[i]+"' in parents and trashed=false")
    const list=await request('https://www.googleapis.com/drive/v3/files?q='+q+'&pageSize=200&fields=files(id,name,mimeType,size)',h)
    for(const f of list.files){
     if(f.mimeType==='application/vnd.google-apps.folder'){dirs.push(f.id);continue}
     if(!/\.(md|txt)$/i.test(f.name)||+f.size>100000||items.length>=60)continue
     const url='https://www.googleapis.com/drive/v3/files/'+f.id
     items.push({source:'Drive',name:f.name,body:await request(url+(f.mimeType==='application/vnd.google-apps.document'?'/export?mimeType=text/plain':'?alt=media'),h,null,true)})
    }
   }
  }
  return items
 }
 const today=()=>new Date().toLocaleDateString('sv-SE')
 const monthlyUsed=id=>db.prepare('SELECT coalesce(sum(cents),0) n FROM budget WHERE provider=? AND day LIKE ?').get(id,today().slice(0,7)+'%').n
 const used=id=>db.prepare('SELECT coalesce(sum(cents),0) n FROM budget WHERE provider=? AND day=?').get(id,today()).n
 async function generate(system,prompt,route,web=false){
  if(route==='local'&&!web)return local(system,prompt)
  const chain=settings().filter(x=>!['google','github'].includes(x.id)&&x.enabled&&(route==='auto'||route===x.id)&&(!web||x.id!=='ollama')).sort((a,b)=>a.rank-b.rank)
  const errors=[]
  for(const {id,model,reserve,limit,monthly} of chain){
   if(id!=='ollama'){
    if(!reserve||used(id)+reserve>limit||!monthly||monthlyUsed(id)+reserve>monthly){errors.push(labels[id]+' sem reserva');continue}
    db.prepare('INSERT INTO budget VALUES(?,?,?,?)').run(today(),id,reserve,model)
   }
   try{
    const h=header(id,key(id))
    let result
    if(id==='openai'){
     const r=await request('https://api.openai.com/v1/responses',h,{model,instructions:system,input:prompt,max_output_tokens:1400,store:false,...(web?{tools:[{type:'web_search'}],tool_choice:'required'}:{})})
     result=r.output?.flatMap(x=>x.content||[]).map(x=>x.text).filter(Boolean).join('\n')
    }else if(id==='anthropic'){
     const r=await request('https://api.anthropic.com/v1/messages',h,{model,system,messages:[{role:'user',content:prompt}],max_tokens:1400,...(web?{tools:[{type:'web_search_20250305',name:'web_search',max_uses:2}]}:{})})
     result=r.content.map(x=>x.text).filter(Boolean).join('\n')
    }else if(id==='gemini'){
     const r=await request('https://generativelanguage.googleapis.com/v1beta/models/'+encodeURIComponent(model)+':generateContent',h,{systemInstruction:{parts:[{text:system}]},contents:[{parts:[{text:prompt}]}],generationConfig:{maxOutputTokens:1600},...(web?{tools:[{google_search:{}}]}:{})})
     result=r.candidates?.[0]?.content?.parts.map(x=>x.text).join('\n')
    }else result=(await request('http://127.0.0.1:11434/api/generate',h,{model,system,prompt,stream:false,options:{num_predict:800}})).response
    if(!result?.trim())throw Error('Resposta vazia')
    return {text:result.trim(),provider:labels[id]+' · '+model}
   }catch(e){
    errors.push(labels[id]+' '+e.message)
    if(!e.retry)throw Error(errors.join(' · '))
   }
  }
  if(route==='auto'&&!web&&localReady())return local(system,prompt)
  throw Error(errors.join(' · ')||'Nenhum modelo compatível ativo. Configure as contas ou use o modelo local sem pesquisa web.')
 }
 return {register,sync,generate,summary:()=>({local:localReady(),accounts:settings().map(x=>({...x,used:used(x.id),monthlyUsed:monthlyUsed(x.id)}))})}
}
let running=false
async function local(system,prompt){
 if(!localReady())throw Error('Instale o modelo local')
 if(running)throw Error('Modelo local ocupado. Tente novamente em instantes.')
 running=true
 try{return await new Promise((resolve,reject)=>{
  const worker=spawn(process.execPath,['local.js'],{windowsHide:true,timeout:160000})
  let out=''
  worker.stdout.setEncoding("utf8");worker.stdout.on('data',b=>out+=b.toString())
  worker.stderr.resume()
  worker.on('error',reject)
  worker.on('close',()=>{try{const r=JSON.parse(out);if(!r.text.trim())throw Error();resolve({text:r.text,provider:'Qwen 2.5 local · '+(r.gpu||'CPU')})}catch{reject(Error('Falha na inferência local. Verifique o modelo e a memória disponível.'))}})
  worker.stdin.on('error',()=>{})
  worker.stdin.end(JSON.stringify({system:system.slice(0,1100),prompt:prompt.slice(0,5900),tokens:480}))
 })}finally{running=false}
}
