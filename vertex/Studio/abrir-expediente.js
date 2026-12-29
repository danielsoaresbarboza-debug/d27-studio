import {spawn} from 'node:child_process'
import {existsSync} from 'node:fs'
import {setTimeout as wait} from 'node:timers/promises'
const url='http://127.0.0.1:42734/'
async function isUp(){try{return (await (await fetch(url+'mapa')).json()).agents.length>0}catch{return false}}
if(!await isUp()){
 const service=spawn(process.execPath,['central6.js'],{windowsHide:true,detached:true,stdio:'ignore'})
 service.unref()
 for(let i=0;i<35&&!await isUp();i++)await wait(150)
 if(!await isUp())throw Error('Painel indisponível')
}
{
 const browser=[process.env.ProgramFiles,process.env['ProgramFiles(x86)'],process.env.LOCALAPPDATA].flatMap(d=>['Google/Chrome/Application/chrome.exe','Microsoft/Edge/Application/msedge.exe'].map(x=>d+'/'+x)).find(existsSync)
 spawn(browser,['--app='+url,'--window-position=-768,0','--window-size=768,1293'],{detached:true,stdio:'ignore'}).unref()
}
