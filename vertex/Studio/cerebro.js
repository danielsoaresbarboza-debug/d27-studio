import {DatabaseSync} from 'node:sqlite'
import {statSync,readFileSync} from 'node:fs'
import {directory} from './memoria.js'
const index=new DatabaseSync(':memory:')
index.exec("CREATE VIRTUAL TABLE segmentos USING fts5(person UNINDEXED,origin UNINDEXED,location UNINDEXED,body,tokenize='unicode61 remove_diacritics 2')")
const seen=new Map()
const skip=new Set('para por uma este essa isso quando sobre quero crie criar faca fazer pedido preciso caio como agora novo nova com que esta pode voce dos das mais meu minha pela pelo seu sua nos sem tem'.split(' '))
function words(s){
 return [...new Set(s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().match(/[a-z0-9]{3,}/g)||[])].filter(w=>!skip.has(w)).slice(0,15)
}
function refresh(id){
 const manifest=JSON.parse(readFileSync(directory+'/manifest.json','utf8'))
 const item=manifest.find(m=>m.id===id)
 if(!item||!/^\w+-[\p{L}]+\.md$/u.test(item.filename))return false
 const file=directory+'/'+item.filename
 const version=statSync(file).mtimeMs
 if(seen.get(id)===version)return true
 const doc=readFileSync(file,'utf8').split('## Histórico da conversa').at(-1)
 const put=index.prepare('INSERT INTO segmentos VALUES(?,?,?,?)')
 index.exec('BEGIN')
 try{
 index.prepare('DELETE FROM segmentos WHERE person=?').run(id)
 let loc='',record=''
 function flush(){
 const clean=record.replace(/\s+/g,' ').trim()
 for(let k=0;k<clean.length;k+=670)put.run(id,item.filename,loc,clean.slice(k,k+760))
 record=''
 }
 for(const line of doc.split('\n')){
 if(/^### (?:\d{2}\/\d{2}\/\d{4}|Sem data)/.test(line)){flush();loc=line.slice(4,120)}
 else if(line.startsWith('**')&&line.endsWith('**')){flush();record=line}
 else if(line.startsWith('## Trabalho registrado'))break;else if(!line.startsWith('## '))record+=' '+line
 }
 flush();index.exec('COMMIT');seen.set(id,version);return true
 }catch(e){index.exec('ROLLBACK');throw e}
}
export function recall(id,query,limit=3){
 try{
 const terms=words(query);if(!terms.length||!refresh(id))return []
 const expr=terms.map(w=>'"'+w+'"').join(' OR ')
 const rows=index.prepare('SELECT origin,location,body FROM segmentos WHERE segmentos MATCH ? AND person=? ORDER BY bm25(segmentos),rowid DESC LIMIT 25').all(expr,id)
 const unique=new Set()
 return rows.filter(r=>{
 if(unique.has(r.location))return false
 unique.add(r.location);return true
 }).slice(0,limit)
 }catch(e){if(e.code!=='ENOENT')console.warn('Busca documental indisponível:',e.message);return []}
}
