export function chat(url){
 if(!url)return url
 const u=new URL(url)
 if(u.protocol!=='https:'||u.username||u.password||!['chatgpt.com','chat.openai.com','claude.ai'].includes(u.host))throw Error('Use um link HTTPS do ChatGPT ou Claude.')
 return u.href
}
export const providers=new Map()
export async function run(provider,prompt,remainingCents){
 const adapter=providers.get(provider)
 if(!adapter)throw Error('Provedor indisponível')
 const max=adapter.maxCost(prompt)
 if(!(max>0 && max<=remainingCents && max<=Number(process.env.MAX_CENTS)))throw Error('Limite de custo')
 return adapter.execute({prompt,max,key:process.env[adapter.keyName]})
}
export const connectors={drive:null,github:null}
