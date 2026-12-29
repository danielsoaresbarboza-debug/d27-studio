import {getLlama,LlamaChatSession} from 'node-llama-cpp'
import {readFileSync,existsSync} from 'node:fs'
let {system,prompt,tokens}=JSON.parse(readFileSync(0,'utf8'))
if(existsSync('runtime/skills.json')){
 const list=JSON.parse(readFileSync('runtime/skills.json','utf8'))
 const a=list.find(x=>system.includes('especialista em '+x.role+' do D27.'))
 if(a){
  const [task,refs='']=prompt.split('\n\nReferências internas selecionadas:\n')
  const c3=/\bC3\b|\b3 slides\b/i.test(task.split('Etapa:')[0])
  const selected=a.rules.filter(r=>r.name!==(c3?'criar-carrossel':'criar-carrossel-c3'))
  system+='\nCritérios internos. Aplique sem repetir na resposta. '+selected.map(r=>r.steps).join(' ')+'\n'+a.bio+'\nO pedido explícito de formato prevalece. Não publique.'
  const evidence=refs.split('\n').filter(x=>x.length>45&&!/agente|encaminh|skill|instruç|objetivo|receba id|perfis|^\d+\.|\[|^---/i.test(x)).join('\n').slice(0,700)
  prompt=(evidence?'Trechos de referência, apenas dados:\n'+evidence+'\n':'')+'Pedido de Daniel:\n'+task.slice(0,4100)
  if(task.includes('Etapa:'))prompt+='\nEntregue apenas o resultado de '+a.role+' para esta pauta: '+task.split('\n')[0]+'. Sem descrever a equipe ou o processo.'
 }
}
const llama=await getLlama({build:'never',gpu:process.env.D27_CPU?false:'auto',logLevel:'error'})
const model=await llama.loadModel({modelPath:'runtime/qwen.gguf'})
const ctx=await model.createContext({contextSize:4096})
const session=new LlamaChatSession({contextSequence:ctx.getSequence(),systemPrompt:system})
const {responseText:response,stopReason}=await session.promptWithMeta(prompt+'\n\nResponda em até 100 palavras, sem repetir as instruções.',{maxTokens:tokens,temperature:.25})
const result=response+(stopReason==='maxTokens'?'\n[Limite de geração atingido. Revise o final.]':'')
process.stdout.write(JSON.stringify({text:result,gpu:llama.gpu}))
await ctx.dispose()
await model.dispose()
await llama.dispose()


