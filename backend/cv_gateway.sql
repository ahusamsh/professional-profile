create schema if not exists cv_gateway_private;
revoke all on schema cv_gateway_private from public,anon,authenticated;
grant usage on schema cv_gateway_private to service_role;
create table if not exists cv_gateway_private.budget (
  bucket text not null, day date not null, used integer not null,
  primary key(bucket,day)
);
create table if not exists cv_gateway_private.jobs (
  id uuid primary key default gen_random_uuid(),
  ticket uuid not null default gen_random_uuid(),
  lang text not null check(lang in ('ar','en')),
  question text check(length(question) <= 900),
  state text not null default 'queued' check(state in ('queued','running','done','failed')),
  created_at timestamptz not null default now(),
  expires timestamptz not null default now()+interval '4 minutes',
  lease uuid, lease_to timestamptz, answer text check(length(answer) <= 3500),
  model text check(length(model) <= 100)
);
create table if not exists cv_gateway_private.heartbeat (
  singleton boolean primary key default true check(singleton), seen timestamptz not null
);
alter table cv_gateway_private.heartbeat enable row level security;
alter table cv_gateway_private.budget enable row level security;
alter table cv_gateway_private.jobs enable row level security;
revoke all on all tables in schema cv_gateway_private from public, anon, authenticated;
grant select, insert, update, delete on cv_gateway_private.budget,cv_gateway_private.jobs,cv_gateway_private.heartbeat to service_role;
create or replace function public.cv_gateway_budget(p_provider text) returns boolean
language plpgsql security invoker set search_path = '' as $$
declare n int; today date := (now() at time zone 'UTC')::date;
begin
 if p_provider not in ('openai','local') or p_provider is null then return false; end if;
 delete from cv_gateway_private.budget where day < today - 2;
 insert into cv_gateway_private.budget as b(bucket,day,used) values(p_provider,today,1)
 on conflict(bucket,day) do update set used=b.used+1 where b.used < case when p_provider='openai' then 35 else 60 end
 returning used into n;
 return n is not null;
end $$;
create or replace function public.cv_gateway_enqueue(p_question text,p_lang text) returns jsonb
language plpgsql security invoker set search_path = '' as $$
declare j cv_gateway_private.jobs;
begin
 perform pg_catalog.pg_advisory_xact_lock(534858112);
 delete from cv_gateway_private.jobs where expires <= now();
 if p_question is null or length(p_question) not between 2 and 900 or p_lang not in ('ar','en') then return null; end if;
 if not exists(select 1 from cv_gateway_private.heartbeat where seen>now()-interval '55 seconds') then return null; end if;
 if (select count(*) from cv_gateway_private.jobs where state in ('queued','running')) >= 3 then return null; end if;
 if not public.cv_gateway_budget('local') then return null; end if;
 insert into cv_gateway_private.jobs(question,lang) values(p_question,p_lang) returning * into j;
 return jsonb_build_object('ticket',j.ticket);
end $$;
create or replace function public.cv_gateway_result(p_ticket uuid) returns jsonb
language plpgsql security invoker set search_path = '' as $$
declare j cv_gateway_private.jobs; result jsonb;
begin
 delete from cv_gateway_private.jobs where expires <= now();
 select * into j from cv_gateway_private.jobs where ticket=p_ticket;
 if not found then return null; end if;
 result := jsonb_build_object('state',j.state,'answer',j.answer,'model',j.model);
 if j.state in ('done','failed') then delete from cv_gateway_private.jobs where id=j.id; end if;
 return result;
end $$;
create or replace function public.cv_gateway_worker(p_action text,p_id uuid default null,p_lease uuid default null,p_answer text default null,p_model text default null) returns jsonb
language plpgsql security invoker set search_path = '' as $$
declare j cv_gateway_private.jobs;
begin
 delete from cv_gateway_private.jobs where expires <= now();
 update cv_gateway_private.jobs set state='failed', question=null where state='running' and lease_to<=now();
 if p_action='claim' then
  insert into cv_gateway_private.heartbeat as h(singleton,seen) values(true,now()) on conflict(singleton) do update set seen=excluded.seen;
  select * into j from cv_gateway_private.jobs where state='queued' order by created_at limit 1 for update skip locked;
  if not found then return null; end if;
  update cv_gateway_private.jobs set state='running',lease=gen_random_uuid(),lease_to=now()+interval '70 seconds' where id=j.id returning * into j;
  return jsonb_build_object('id',j.id,'lease',j.lease,'lang',j.lang,'question',j.question);
 elsif p_action in ('complete','fail') then
  update cv_gateway_private.jobs set state=case when p_action='complete' then 'done' else 'failed' end,
  question=null, answer=case when p_action='complete' then left(p_answer,3500) end,
  model=case when p_action='complete' then left(p_model,100) end
  where id=p_id and lease=p_lease and lease_to>now() and state='running' returning * into j;
  return jsonb_build_object('ok',found);
 end if;
 return null;
end $$;
create or replace function public.cv_gateway_local_ready() returns boolean
language sql stable security invoker set search_path = '' as $$
 select exists(select 1 from cv_gateway_private.heartbeat where seen>now()-interval '55 seconds');
$$;
revoke all on function public.cv_gateway_local_ready() from public,anon,authenticated;
grant execute on function public.cv_gateway_local_ready() to service_role;
revoke all on function public.cv_gateway_budget(text),public.cv_gateway_enqueue(text,text),public.cv_gateway_result(uuid),public.cv_gateway_worker(text,uuid,uuid,text,text) from public,anon,authenticated;
grant execute on function public.cv_gateway_budget(text),public.cv_gateway_enqueue(text,text),public.cv_gateway_result(uuid),public.cv_gateway_worker(text,uuid,uuid,text,text) to service_role;
