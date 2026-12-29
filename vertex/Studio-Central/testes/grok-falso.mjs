#!/usr/bin/env node
import fs from 'node:fs'; const a=process.argv.slice(2);fs.appendFileSync(process.env.FG_LOG||'/tmp/fg.log',JSON.stringify({a,xai:process.env.XAI_API_KEY||'',casa:process.env.GROK_HOME})+'\n');
if(a[0]==='models'){console.log(fs.existsSync(process.env.FG_LOGADO||'/tmp/fg.logado')?'You are logged in with grok.com.\n':'You are not authenticated.');process.exit(0)}
if(process.env.FG_MODO==='semlogin'){console.log(JSON.stringify({type:'error',message:'Not signed in.'}));process.exit(1)}
if(process.env.FG_MODO==='limite'){console.log(JSON.stringify({type:'error',message:'You have reached your usage limit for the free plan'}));process.exit(1)}
const web=!a.includes('--disable-web-search'),p=fs.readFileSync(a[a.indexOf('--prompt-file')+1],'utf8');const o=x=>console.log(JSON.stringify(x));
if(web){o({type:'text',data:'Vou procurar.'});o({type:'tool_call',toolCallId:'1',toolName:'x_search',title:'X Search',rawInput:{query:'criatividade'}})}
const r=/"itens"/.test(p)?JSON.stringify({itens:[{titulo:'Volta do caderno',resumo:'No X, estão comentando',link:'https://x.com/ana/status/1234567890',veiculo:'X',data:'2026-12-29',porque:'combina',angulo:'E você?'},{titulo:'Noticia',resumo:'fato',link:'https://noticia.com.br/a',veiculo:'N',data:'2026-12-29',porque:'p',angulo:'q'}]}):/"achados"/.test(p)?JSON.stringify({achados:[{titulo:'Post',fato:'No X, estão comentando que o caderno voltou',data:'2026-12-29',link:'https://x.com/ana/status/1234567890'},{titulo:'Inventado',fato:'x',data:'',link:'https://x.com/ze/status/99999'},{titulo:'Not',fato:'y',data:'',link:'https://noticia.com.br/a'}]}):web?'https://x.com/ana/status/1234567890':'oi do grok';
o({type:'text',data:r});o({type:'end',stopReason:'end_turn',usage:{input_tokens:10,output_tokens:5}});
