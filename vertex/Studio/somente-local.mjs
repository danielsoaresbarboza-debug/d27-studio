// Sessão avulsa. Nenhum banco, transcrição, serviço da Central ou fila externa.
import {createInterface} from 'node:readline/promises'
import {execFileSync} from 'node:child_process'
import {existsSync} from 'node:fs'
const rl=createInterface({input:process.stdin,output:process.stdout})
try{
 if(!existsSync('runtime/qwen.gguf'))throw Error('Modelo local ausente.')
 console.log('D27 · Qwen local · sem histórico · não envie dados restritos. Enter vazio encerra.')
 for(;;){
   const prompt=await rl.question('Pedido > ')
   if(!prompt.trim())break
   if(prompt.length>2400){console.log('Limite de 2.400 caracteres.');continue}
   const input=JSON.stringify({system:'Responda em português. Não invente fatos. Você produz texto e não executa ações externas.',prompt,tokens:450})
   const out=execFileSync(process.execPath,['local.js'],{input,encoding:'utf8',timeout:180000,windowsHide:true,stdio:['pipe','pipe','ignore']})
   console.log(JSON.parse(out).text)
   if(!process.stdin.isTTY)break
 }
}catch{console.error('Modelo local indisponível. Nenhum envio externo.');process.exitCode=1}
finally{rl.close()}
