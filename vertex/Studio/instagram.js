import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
const db=new DatabaseSync(process.env.DB||'studio.sqlite')
const rows=JSON.parse(readFileSync(process.argv[2],'utf8').replace(/^\uFEFF/,''))
if(!Array.isArray(rows)||!rows.length)throw Error('Sem mídia para sincronizar')
const day=new Date().toLocaleDateString('sv-SE')
db.exec('PRAGMA busy_timeout=5000; BEGIN IMMEDIATE')
try{
 const d=JSON.parse(db.prepare('SELECT data FROM studio').get().data)
 const ig=d.instagram??={posts:{},history:{}}
 const current={}
 for(const row of rows){
  const {media_id:id,media_permalink:url,date,media_type:type,media_caption:caption}=row
  if(!/^\d+$/.test(id)||!/^https:\/\/(www\.)?instagram\.com\/(p|reel|tv)\/[a-zA-Z0-9_-]+\/?$/.test(url)||!/^\d{4}-\d{2}-\d{2}$/.test(date))throw Error('Mídia inválida')
  const metrics={}
  for(const key of ['reach','views','shares','saved']){
   const value=row['media_'+key]
   metrics[key]=Number.isFinite(value)&&value>=0?value:null
  }
  ig.posts[id]={url,date,type,caption:String(caption||'').slice(0,180),...metrics,updated:day}
  current[id]=metrics
 }
 ig.history[day]={...ig.history[day],...current}
 for(const older of Object.keys(ig.history).sort().slice(0,-60))delete ig.history[older]
 ig.updated=day
 db.prepare('UPDATE studio SET rev=rev+1,data=?').run(JSON.stringify(d))
 db.exec('COMMIT')
 console.log(day,Object.keys(current).length,'mídias atualizadas')
}catch(e){db.exec('ROLLBACK');throw e}
finally{db.close()}
