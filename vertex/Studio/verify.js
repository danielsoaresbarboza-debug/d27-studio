import {chromium} from 'playwright-core'
import {once} from 'node:events'
import {spawn} from 'node:child_process'
import {mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import assert from 'node:assert/strict'
import {protect} from './providers.js'
const url='http://127.0.0.1:2741'
const DB=mkdtempSync(tmpdir()+'/d27checks-')+'/studio.sqlite'
const server=spawn(process.execPath,['server.js'],{env:{...process.env,DB,PORT:'2741'},stdio:['ignore','pipe','inherit']})
await once(server.stdout,'data')
let browser
const get=async()=>await (await fetch(url+'/api')).json()
const post=async p=>{
 const r=await fetch(url+'/api',{method:'POST',headers:{origin:url,'content-type':'application/json'},body:JSON.stringify({...p,rev:(await get()).rev})})
 if(!r.ok)throw Error(await r.text())
 return r.json()
}
try{
 assert.equal(protect(protect('credencial fictícia'),true),'credencial fictícia')
 assert.match((await post({op:'compare',original:'Olá mundo',speech:'Olá mundo pessoal pessoal'})).text,/pessoal \(2\)/)
 await post({op:'learn',name:'Preferência',body:'Frases breves e exemplos de fotografia'})
 assert.match((await post({op:'context',query:'Fotografia',owner:0})).text,/Frases breves/)
 browser=await chromium.launch({channel:'chrome'})
 const p=await browser.newPage({viewport:{width:768,height:1293}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('dialog',async a=>{errors.push(a.message());await a.dismiss()})
 p.setDefaultTimeout(5000)
 await p.goto(url)
 await p.waitForSelector('#speech')
 await p.waitForTimeout(400)
 await p.screenshot({path:'office.png'})
 await p.fill('#speech','Bom dia, pessoal')
 await p.press('#speech','Enter')
 await p.click('[data-action=record]')
 await p.click('[data-action=record]')
 await p.click('dialog form button.gold')
 await p.waitForSelector('dialog',{state:'hidden'})
 assert.equal((await get()).minutes.length,1)
 for(const [flow,title] of [['Carrossel editorial','Testar luz na fotografia'],['Acervo','Aprender o jeito de falar']]){
  await p.click('[data-action=squad][data-n="'+flow+'"]')
  await p.fill('[name=title]',title)
  await p.click('dialog form button.gold')
  await p.waitForSelector('dialog',{state:'hidden'})
  await p.click('.hidePanel')
 }
 await p.waitForTimeout(3700)
 await p.screenshot({path:'equipes.png'})
 await p.click('[data-action=tab][data-n="7"]')
 assert.equal(await p.locator('[data-action=connect]').count(),6)
 await p.click('.hidePanel')
 await p.click('[data-action=tab][data-n="8"]')
 assert.ok(await p.locator('[data-action=read]').count())
 const state=await get()
 assert.deepEqual(state.missions.map(x=>x.tasks.length),[5,7])
 assert.deepEqual(errors,[])
 console.log('UI + times + atas + acervo + DPAPI OK')
 if(process.argv.includes('--local')){
 const mission=await post({op:'create',team:[0,5],title:'Dê uma frase curta em português sobre luz natural.',flow:'Stories',date:'',priority:'Normal',workspace:true})
 const id=mission.missions[0].id
 await post({op:'run',id,route:'local',auto:true,web:false})
 for(let i=0;i<180;i++){
  await new Promise(r=>setTimeout(r,2000))
  const s=await get()
  if(!s.running.length)break
 }
 const done=(await get()).missions[0]
 console.log(done.tasks.map(x=>[x.status,x.provider,x.result?.length]),done.error)
 assert.equal(done.tasks[0].status,'Concluída')
 assert.equal(done.tasks[1].status,'Em revisão')
 assert.equal(done.files.length,2)
 }
}finally{await browser?.close();server.kill()}
