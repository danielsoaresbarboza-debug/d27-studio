import {readFileSync,writeFileSync,existsSync,renameSync} from 'node:fs'
import {DatabaseSync} from 'node:sqlite'
import {memory,directory} from './memoria.js'
import {createHash} from 'node:crypto'
const registry=JSON.parse(readFileSync('runtime/drive-memoria.json','utf8'))
const file='runtime/memoria-versoes.json'
const hashes=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{}
const hash=name=>createHash('sha256').update(readFileSync(directory+'/'+name)).digest('hex')
const [op,...args]=process.argv.slice(2)
if(op==='merge'){
 const id=Number(args[0])
 if(!Number.isInteger(id)||id<0||id>31)throw Error('Perfil inválido')
 const path='runtime/memoria-fonte/'+id+'.json',src=JSON.parse(readFileSync(path,'utf8'))
 const delta=JSON.parse(readFileSync(0,'utf8').replace(/^\uFEFF/,''))
 if(src.thread!==delta.thread||!Array.isArray(delta.rows))throw Error('Conversa incorreta')
 const entries=new Map(src.rows.map(r=>[r.key,r]))
 for(const r of delta.rows){
 if(!r.key||!Number.isFinite(r.at)||!r.items?.length||r.items.some(i=>typeof i[1]!=='string'))continue
 const old=entries.get(r.key)
 if(old&&!old.items.every(p=>r.items.some(i=>i[1].startsWith(p[1])))){src.partial=true;continue}
 entries.set(r.key,r)
 }
 src.rows=Array.from(entries.values()).sort((a,b)=>a.at-b.at);src.partial||=!!delta.partial
 writeFileSync(path+'.tmp',JSON.stringify(src));renameSync(path+'.tmp',path)
}
if(op==='ack'){
 for(const name of args){if(!Object.hasOwn(registry.files,name))throw Error('Arquivo desconhecido');hashes[name]=hash(name)}
 writeFileSync(file,JSON.stringify(hashes,null,2))
}else{
 const db=new DatabaseSync('studio.sqlite',{readOnly:true})
 const records=memory(db);db.close()
 const changes=Object.entries(registry.files).filter(([n])=>hashes[n]!==hash(n)).map(([name,fileId])=>({name,fileId,sha256:hash(name)}))
 console.log(JSON.stringify({changes,profiles:records.map(r=>[r.id,r.last])}))
}