import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
const db=new DatabaseSync(process.env.DB||'studio.sqlite')
const entries=JSON.parse(readFileSync(process.argv[2],'utf8').replace(/^\uFEFF/,''))
if(!Array.isArray(entries)||entries.length>250)throw Error('Use uma lista de até 250 fontes')
db.exec('PRAGMA busy_timeout=5000; BEGIN IMMEDIATE')
try{
 const update=db.prepare('INSERT OR REPLACE INTO library(name,source,body,stamp) VALUES(?,?,?,?)')
 let n=0
 for(const x of entries){
  if(!['GitHub','Drive','Acervo'].includes(x.source)||typeof x.name!=='string'||!x.name.trim()||x.name.length>300||typeof x.body!=='string'||x.body.length>100000||!x.body.trim())throw Error('Fonte inválida')
  if(db.prepare('SELECT body FROM library WHERE name=? AND source=?').get(x.name,x.source)?.body!==x.body){
   update.run(x.name,x.source,x.body,new Date().toLocaleString('pt-BR'));n++
  }
 }
 if(n)db.exec('UPDATE studio SET rev=rev+1')
 db.exec('COMMIT')
 console.log(n,'documentos atualizados.')
}catch(e){db.exec('ROLLBACK');throw e}
finally{db.close()}
