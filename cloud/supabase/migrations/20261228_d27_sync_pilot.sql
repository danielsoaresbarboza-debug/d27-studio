-- D27 pilot: isolated namespace, one authenticated owner per record.
-- Apply ONLY in a dedicated staging project after review.
begin;
create table public.d27_sync_records (
  owner_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('agenda','idea')),
  record_id text not null check (length(record_id) between 1 and 128),
  body jsonb not null check (jsonb_typeof(body) = 'object' and pg_column_size(body) <= 65536),
  revision integer not null check (revision > 0),
  updated_at timestamptz not null default now(),
  primary key (owner_id,kind,record_id)
);
create table public.d27_sync_operations (
  owner_id uuid not null references auth.users(id) on delete cascade,
  operation_id uuid not null,
  request jsonb not null,
  result jsonb not null,
  created_at timestamptz not null default now(),
  primary key (owner_id,operation_id)
);
alter table public.d27_sync_records enable row level security;
alter table public.d27_sync_operations enable row level security;
revoke all on public.d27_sync_records, public.d27_sync_operations from public, anon, authenticated;
grant select on public.d27_sync_records to authenticated;
create policy d27_own_records_select on public.d27_sync_records for select to authenticated
  using (owner_id = (select auth.uid()));
-- Never grant direct INSERT/UPDATE/DELETE or access to the operation log.
create function public.d27_apply_change(p_expected_owner_id uuid, p_operation_id uuid, p_kind text, p_record_id text,
  p_base_revision integer, p_body jsonb)
returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  existing public.d27_sync_records%rowtype;
  prior public.d27_sync_operations%rowtype;
  req jsonb;
  result jsonb;
begin
  if uid is null or uid is distinct from p_expected_owner_id then raise exception 'authentication or account mismatch' using errcode='42501'; end if;
  if p_operation_id is null or p_kind is null or p_kind not in ('agenda','idea')
    or p_record_id is null or length(p_record_id) not between 1 and 128
    or p_base_revision is null or p_base_revision < 0
    or p_body is null or jsonb_typeof(p_body) <> 'object' or pg_column_size(p_body)>65536
    or p_body->>'id' is distinct from p_record_id
    then raise exception 'invalid change' using errcode='22023'; end if;
  -- Pilot does not accept arbitrary keys, files, full profiles, or operational agent states.
  if p_kind='agenda' then
    if (p_body - array['id','title','project','date','time','done','createdAt']) <> '{}'::jsonb
      or jsonb_typeof(p_body->'title') is distinct from 'string'
      or length(btrim(p_body->>'title')) not between 1 and 500
      or jsonb_typeof(p_body->'done') is distinct from 'boolean'
      then raise exception 'invalid agenda body' using errcode='22023'; end if;
  else
    if (p_body - array['id','text','project','createdAt','status']) <> '{}'::jsonb
      or jsonb_typeof(p_body->'text') is distinct from 'string'
      or length(btrim(p_body->>'text')) not between 1 and 20000
      then raise exception 'invalid idea body' using errcode='22023'; end if;
  end if;
  req := jsonb_build_object('kind',p_kind,'id',p_record_id,'revision',p_base_revision,'body',p_body);
  -- serialize same retry key and same record, including concurrent creation
  perform pg_advisory_xact_lock(hashtextextended('d27:op:'||uid::text||':'||p_operation_id::text,0));
  select * into prior from public.d27_sync_operations
    where owner_id=uid and operation_id=p_operation_id;
  if found then
    if prior.request <> req then raise exception 'operation id reused with different payload' using errcode='22023'; end if;
    return prior.result || jsonb_build_object('replayed',true);
  end if;
  perform pg_advisory_xact_lock(hashtextextended('d27:record:'||uid::text||':'||p_kind||':'||p_record_id,0));
  select * into existing from public.d27_sync_records
    where owner_id=uid and kind=p_kind and record_id=p_record_id for update;
  if coalesce(existing.revision,0) <> p_base_revision then
    result := jsonb_build_object('status','conflict','current',case when existing.revision is null then null else to_jsonb(existing)-'owner_id' end);
  else
    insert into public.d27_sync_records(owner_id,kind,record_id,body,revision)
      values(uid,p_kind,p_record_id,p_body,1)
    on conflict(owner_id,kind,record_id) do update
      set body=excluded.body,revision=d27_sync_records.revision+1,updated_at=now()
    returning * into existing;
    result := jsonb_build_object('status','applied','record',to_jsonb(existing)-'owner_id');
  end if;
  insert into public.d27_sync_operations(owner_id,operation_id,request,result)
    values(uid,p_operation_id,req,result);
  return result;
end;
$$;
revoke all on function public.d27_apply_change(uuid,uuid,text,text,integer,jsonb) from public, anon, authenticated;
grant execute on function public.d27_apply_change(uuid,uuid,text,text,integer,jsonb) to authenticated;

-- Privacy-preserving widget snapshot: no titles, text or identifiers.
create function public.d27_widget_snapshot(p_expected_owner_id uuid)
returns jsonb language sql stable security invoker set search_path=''
as $$
  select jsonb_build_object(
    'pendingAgenda',count(*) filter (where kind='agenda' and body->>'done'='false'),
    'capturedIdeas',count(*) filter(where kind='idea'),
    'updatedAt',max(updated_at),
    'generatedAt',now()
  ) from public.d27_sync_records where owner_id=auth.uid() and owner_id=p_expected_owner_id;
$$;
revoke all on function public.d27_widget_snapshot(uuid) from public, anon, authenticated;
grant execute on function public.d27_widget_snapshot(uuid) to authenticated;
-- Use polling until realtime publication and RLS are validated in staging.
commit;
