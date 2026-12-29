import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
const db=new DatabaseSync(process.env.DB||'studio.sqlite')
const report=JSON.parse(readFileSync(process.argv[2],'utf8').replace(/^\uFEFF/,''))
const day=new Date().toLocaleDateString('sv-SE')
const valid=(v,n)=>typeof v==='string'&&v.trim()&&v.length<=n
if(!valid(report.title,160)||!valid(report.text,10000)||!Array.isArray(report.ideas)||!report.ideas.every(v=>valid(v,280)))throw Error('Relatório inválido')
db.exec('PRAGMA busy_timeout=5000; BEGIN IMMEDIATE')
try{
 const d=JSON.parse(db.prepare('SELECT data FROM studio').get().data)
 const ig=d.instagram
 if(!ig?.history?.[day])throw Error('Importe as métricas de hoje antes do relatório.')
 const reports=ig.reports??=[]
 const snapshot=Object.values(ig.history[day])
 const totals=Object.fromEntries(['views','saved','shares'].map(k=>[k,snapshot.reduce((s,x)=>s+(x[k]??0),0)]))
 const entry={date:day,title:report.title,text:report.text,ideas:report.ideas.slice(0,12),count:snapshot.length,...totals}
 if(!reports.some(x=>x.date===day&&x.text===entry.text))reports.unshift(entry)
 reports.splice(90)
 db.prepare('UPDATE studio SET rev=rev+1,data=?').run(JSON.stringify(d))
 db.exec('COMMIT')
 console.log(day,entry.count,reports.length)
}catch(e){db.exec('ROLLBACK');throw e}finally{db.close()}
