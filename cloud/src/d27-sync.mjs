// Supabase JavaScript client injected by host after official authentication.
// No credentials, demo missions, full profiles or files are uploaded.
const allowed = {
  agenda: ['id','title','project','date','time','done','createdAt'],
  idea: ['id','text','project','createdAt','status']
};
function normalize(kind, body) {
  if (!allowed[kind] || !body || typeof body.id !== 'string' || !body.id.trim() || body.id.length > 128) throw Error('Registro inválido');
  const out = Object.fromEntries(allowed[kind].filter(k=>Object.hasOwn(body,k)).map(k=>[k,body[k]]));
  if(kind==='agenda' && (typeof out.title!=='string'||!out.title.trim()||out.title.length>500||typeof out.done!=='boolean')) throw Error('Agenda inválida');
  if(kind==='idea' && (typeof out.text!=='string'||!out.text.trim()||out.text.length>20000)) throw Error('Ideia inválida');
  if (Object.values(out).some(v=>v!==null && typeof v!=='string' && typeof v!=='boolean')) throw Error('Atributo inválido');
  if (new TextEncoder().encode(JSON.stringify(out)).length>60000) throw Error('Registro muito grande');
  return out;
}
export function extractCentralRecords(central) {
  if(!central || !Array.isArray(central.ideas)||!Array.isArray(central.agenda)) throw Error('Formato da Central V3.1 inválido');
  return [...central.ideas.map(x=>({kind:'idea',body:normalize('idea',x)})),
          ...central.agenda.map(x=>({kind:'agenda',body:normalize('agenda',x)}))];
}
export async function createD27Sync(client, {storage=null, trustedDevice=false}={}) {
  // getUser verifies the active session against Auth; never trust a demo profile name.
  const {data,error}=await client.auth.getUser();
  if(error||!data?.user?.id) throw Error('Entre na conta D27 antes de sincronizar.');
  const uid=data.user.id;
  const key='d27-cloud-queue-v1:'+uid;
  let queue=[];
  if(storage && trustedDevice) {
    const raw=storage.getItem(key);
    if(raw) {queue=JSON.parse(raw);if(!Array.isArray(queue))throw Error('Fila local inválida; preserve uma cópia antes de corrigir.');}
  }
  let active=true, busy=false, paused=false;
  const persist=()=>{if(storage&&trustedDevice)storage.setItem(key,JSON.stringify(queue));};
  const assertActive=async()=>{
    if(!active)throw Error('Sessão encerrada');
    const {data,error}=await client.auth.getUser();
    if(error || data?.user?.id!==uid)throw Error('Conta desconectada ou alterada. Fila não enviada.');
  };
  async function enqueue(kind,body,baseRevision=0){
    await assertActive();
    if(busy)throw Error('Sincronização em andamento; tente novamente.');
    if(!Number.isInteger(baseRevision)||baseRevision<0)throw Error('Revisão inválida');
    const cleaned=normalize(kind,body);
    if(queue.some(x=>x.kind===kind&&x.body.id===cleaned.id))throw Error('Existe uma alteração pendente para este registro.');
    const item={op:crypto.randomUUID(),kind,body:cleaned,baseRevision,state:'pending'};
    queue.push(item);
    try{persist()}catch(e){queue.pop();throw e}
    return item.op;
  }
  async function flush(){
    if(busy||paused)return [];
    busy=true;const results=[];
    try{
      await assertActive();
      for(const item of [...queue]){
        if(item.state==='conflict')continue;
        await assertActive();
        const {data,error}=await client.rpc('d27_apply_change',{
          p_expected_owner_id:uid,p_operation_id:item.op,p_kind:item.kind,p_record_id:item.body.id,
          p_base_revision:item.baseRevision,p_body:item.body
        });
        if(error)throw Error(error.message||'Sincronização falhou; fila preservada');
        if(!data || !['applied','conflict'].includes(data.status))throw Error('Resposta inesperada');
        if(data.status==='conflict'){item.state='conflict';item.current=data.current}
        else queue=queue.filter(x=>x.op!==item.op);
        persist();results.push({op:item.op,...data});
      }
      return results;
    }finally{busy=false}
  }
  async function list(){
    await assertActive();
    const all=[];const limit=200;
    for(let offset=0;;offset+=limit){
      const {data,error}=await client.from('d27_sync_records').select('kind,record_id,body,revision,updated_at').eq('owner_id',uid).order('kind').order('record_id').range(offset,offset+limit-1);
      if(error)throw Error(error.message);if(!Array.isArray(data))throw Error('Resposta inválida');
      all.push(...data);if(data.length<limit)break;
    }return all;
  }
  async function resolveConflict(op, body, revision){
    await assertActive();
    if(busy)throw Error('Sincronização em andamento');
    const i=queue.findIndex(x=>x.op===op&&x.state==='conflict');if(i<0)throw Error('Conflito inexistente');
    const old=queue[i]; const clean=normalize(old.kind,body);
    if(clean.id!==old.body.id||revision!==old.current?.revision)throw Error('Revisão ou ID não confirmado');
    queue[i]={op:crypto.randomUUID(),kind:old.kind,body:clean,baseRevision:revision,state:'pending'};
    try{persist()}catch(e){queue[i]=old;throw e}return queue[i].op;
  }
  async function snapshot(){
    await assertActive();const {data,error}=await client.rpc('d27_widget_snapshot',{p_expected_owner_id:uid});
    if(error)throw Error(error.message);return data;
  }
  return {enqueue,flush,list,resolveConflict,snapshot,
    pending:()=>structuredClone(queue),
    pause:()=>{paused=true}, resume:()=>{paused=false},
    close:()=>{active=false;paused=true},
    // Explicit logout and cache clearing belong to the host. Do not erase pending edits.
  };
}
