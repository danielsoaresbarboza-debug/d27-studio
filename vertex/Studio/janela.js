import {spawn} from 'node:child_process'
import {existsSync} from 'node:fs'
import {setTimeout as wait} from 'node:timers/promises'
const url='http://127.0.0.1:42730'
const env=process.env
const browser=[env.ProgramFiles,env['ProgramFiles(x86)'],env.LOCALAPPDATA].flatMap(dir=>['Google/Chrome/Application/chrome.exe','Microsoft/Edge/Application/msedge.exe'].map(exe=>dir+'/'+exe)).find(existsSync)
if(!browser)throw Error('Chrome ou Edge necessário. Use Iniciar.cmd para o navegador padrão.')
async function ready(){
 try{
 const res=await fetch(url+'/api',{signal:AbortSignal.timeout(1500)})
 return res.ok&&Array.isArray((await res.json()).agents)
 }catch{return false}
}
if(!await ready()){
 const server=spawn(process.execPath,['server.js'],{env:{...env,PORT:'42730'},windowsHide:true,detached:true,stdio:'ignore'})
 server.unref()
 for(let i=0;i<25&&!await ready();i++)await wait(200)
 if(!await ready())throw Error('Servidor indisponível. Confira a porta 42730.')
}
const live='http://127.0.0.1:42731'
async function online(){
 try{return await (await fetch(live+'/sala',{signal:AbortSignal.timeout(1000)})).text()==='D27 local'}catch{return false}
}
if(!await online()){
 const service=spawn(process.execPath,['sala.js'],{windowsHide:true,detached:true,stdio:'ignore'})
 service.unref()
 for(let i=0;i<50&&!await online();i++)await wait(200)
 if(!await online())throw Error('Chat indisponível na porta 42731')
}
if(!process.argv.includes('--browser')){
const [x,y,w,h]=process.argv.slice(2).map(Number)
const app=spawn(browser,['--app='+live+'/#conversa', '--window-position='+x+','+y,'--window-size='+w+','+h],{detached:true,stdio:'ignore'})
app.unref()



}
