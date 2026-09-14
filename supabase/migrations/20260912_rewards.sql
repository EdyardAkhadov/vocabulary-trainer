begin;
create table if not exists public.reward_accounts (
 user_id uuid primary key references auth.users(id) on delete cascade,
 balance integer not null default 0 check(balance >= 0),
 alias text not null default '' check(char_length(alias)<=32),
 listed boolean not null default false,
 badge text not null default '',
 owned text[] not null default '{}'
);
create table if not exists public.reward_events (
 user_id uuid not null references auth.users(id) on delete cascade,
 event_key text not null,
 kind text not null check(kind in ('word','test','purchase')),
 points integer not null,
 created_at timestamptz not null default now(),
 primary key(user_id,event_key)
);
create index if not exists reward_events_day on public.reward_events(user_id,kind,created_at);
create table if not exists public.reward_tests (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 expected jsonb not null,
 answers jsonb not null default '{}',
 signature text not null,
 completed boolean not null default false,
 created_at timestamptz not null default now()
);
alter table public.reward_accounts enable row level security;
alter table public.reward_events enable row level security;
alter table public.reward_tests enable row level security;
revoke all on public.reward_accounts, public.reward_events, public.reward_tests from anon, authenticated;

-- Called only by trusted database functions/triggers. A wallet row serializes credits and purchases.
create or replace function public.reward_credit(p_user uuid,p_key text,p_kind text,p_points integer) returns integer
language plpgsql security definer set search_path=public,pg_temp as $$
declare n integer; limit_count integer;
begin
 insert into reward_accounts(user_id) values(p_user) on conflict do nothing;
 perform 1 from reward_accounts where user_id=p_user for update;
 if exists(select 1 from reward_events where user_id=p_user and event_key=p_key) then return 0; end if;
 select count(*) into n from reward_events where user_id=p_user and kind=p_kind and created_at>=date_trunc('day',now() at time zone 'UTC') at time zone 'UTC' and points>0;
 limit_count:=case p_kind when 'word' then 30 when 'test' then 3 else 0 end;
 -- Zero-value entries still remember word fingerprints after the daily limit.
 insert into reward_events(user_id,event_key,kind,points) values(p_user,p_key,p_kind,case when n<limit_count then p_points else 0 end);
 if n<limit_count then update reward_accounts set balance=balance+p_points where user_id=p_user; return p_points; end if;
 return 0;
end $$;
revoke all on function public.reward_credit(uuid,text,text,integer) from public,anon,authenticated;

create or replace function public.reward_new_word() returns trigger
language plpgsql security definer set search_path=public,pg_temp as $$
declare owner_id uuid; pair_id uuid; fingerprint text;
begin
 select lp.user_id,lp.id into owner_id,pair_id from topics t join language_pairs lp on lp.id=t.language_pair_id where t.id=new.topic_id;
 if owner_id is null then return new; end if;
 fingerprint:=md5(pair_id::text||'|'||lower(regexp_replace(trim(new.source_text),'\s+',' ','g'))||'|'||lower(regexp_replace(trim(new.target_text),'\s+',' ','g'))||'|'||lower(trim(coalesce(new.meaning,''))));
 perform reward_credit(owner_id,'word:'||fingerprint,'word',1);
 return new;
end $$;
revoke all on function public.reward_new_word() from public,anon,authenticated;
drop trigger if exists reward_word_insert on public.word_entries;
create trigger reward_word_insert after insert on public.word_entries for each row execute function public.reward_new_word();

create or replace function public.start_reward_test(p_words uuid[],p_mode text) returns uuid
language plpgsql security definer set search_path=public,pg_temp as $$
declare uid uuid:=auth.uid(); expected_answers jsonb; session_id uuid; n integer; sig text;
begin
 if uid is null then raise exception 'Not authenticated'; end if;
 if p_words is null or p_mode is null or p_mode not in ('source-to-target','target-to-source','meaning-to-source','meaning-to-target') or cardinality(p_words) not between 1 and 1000 then raise exception 'Invalid test'; end if;
 select count(*) into n from reward_tests where user_id=uid and created_at>now()-interval '1 day';
 if n>=100 then raise exception 'Test limit reached'; end if;
 select jsonb_object_agg(w.id::text,case when p_mode in ('source-to-target','meaning-to-target') then w.target_text else w.source_text end),md5(string_agg(w.id::text,',' order by w.id)) into expected_answers,sig
 from word_entries w join topics t on t.id=w.topic_id join language_pairs lp on lp.id=t.language_pair_id
 where w.id=any(p_words) and lp.user_id=uid;
 if expected_answers is null or (select count(*) from jsonb_object_keys(expected_answers)) <> cardinality(p_words) then raise exception 'Invalid words'; end if;
 insert into reward_tests(user_id,expected,signature) values(uid,expected_answers,sig) returning id into session_id;
 return session_id;
end $$;
create or replace function public.answer_reward_test(p_test uuid,p_word uuid,p_answer text) returns jsonb
language plpgsql security definer set search_path=public,pg_temp as $$
declare uid uuid:=auth.uid(); s reward_tests; correct boolean; earned integer:=0; total integer;
begin
 if uid is null then raise exception 'Not authenticated'; end if;
 select * into s from reward_tests where id=p_test and user_id=uid for update;
 if not found then raise exception 'Test not found'; end if;
 if s.created_at<now()-interval '24 hours' then raise exception 'Test expired'; end if;
 if not (s.expected ? p_word::text) or p_answer is null or char_length(p_answer)>2000 then raise exception 'Invalid answer'; end if;
 if s.answers ? p_word::text then return jsonb_build_object('correct',s.answers->p_word::text,'earned',0); end if;
 correct:=(p_answer = (s.expected->>p_word::text));
 s.answers:=s.answers||jsonb_build_object(p_word::text,correct);
 select count(*) into total from jsonb_object_keys(s.expected);
 s.completed:=(select count(*) from jsonb_object_keys(s.answers))=total;
 update reward_tests set answers=s.answers,completed=s.completed where id=s.id;
 if s.completed and total>=4 then
  earned:=reward_credit(uid,'test:'||to_char(now() at time zone 'UTC','YYYY-MM-DD')||':'||s.signature,'test',5);
 end if;
 return jsonb_build_object('correct',correct,'earned',earned);
end $$;

create or replace function public.get_rewards() returns jsonb
language plpgsql security definer set search_path=public,pg_temp as $$
declare uid uuid:=auth.uid(); account reward_accounts; leaders jsonb;
begin
 if uid is null then raise exception 'Not authenticated'; end if;
 insert into reward_accounts(user_id) values(uid) on conflict do nothing;
 select * into account from reward_accounts where user_id=uid;
 select coalesce(jsonb_agg(x),'[]'::jsonb) into leaders from (
 select a.alias,a.badge,count(e.event_key)::integer as words
 from reward_accounts a left join reward_events e on e.user_id=a.user_id and e.kind='word'
 where a.listed=true and a.alias<>'' group by a.user_id,a.alias,a.badge order by count(e.event_key) desc,a.alias,a.user_id limit 50
 ) x;
 return jsonb_build_object('balance',account.balance,'alias',account.alias,'listed',account.listed,'badge',account.badge,'owned',account.owned,'leaders',leaders);
end $$;

create or replace function public.set_reward_profile(p_alias text,p_listed boolean) returns void
language plpgsql security definer set search_path=public,pg_temp as $$
declare uid uuid:=auth.uid();
begin
 if uid is null then raise exception 'Not authenticated'; end if;
 if p_alias is null or char_length(trim(p_alias))>32 or (p_listed and char_length(trim(p_alias))<3) then raise exception 'Name must have 3-32 characters'; end if;
 insert into reward_accounts(user_id,alias,listed) values(uid,trim(p_alias),coalesce(p_listed,false))
 on conflict(user_id) do update set alias=excluded.alias,listed=excluded.listed;
end $$;

create or replace function public.buy_reward_badge(p_badge text) returns void
language plpgsql security definer set search_path=public,pg_temp as $$
declare uid uuid:=auth.uid(); cost integer; account reward_accounts;
begin
 if uid is null then raise exception 'Not authenticated'; end if;
 cost:=case p_badge when '🌱' then 30 when '⭐' then 60 when '🏆' then 100 else null end;
 if cost is null then raise exception 'Unknown badge'; end if;
 insert into reward_accounts(user_id) values(uid) on conflict do nothing;
 select * into account from reward_accounts where user_id=uid for update;
 if not (p_badge=any(account.owned)) then
  if account.balance<cost then raise exception 'Insufficient points'; end if;
  update reward_accounts set balance=balance-cost,owned=array_append(owned,p_badge) where user_id=uid;
  insert into reward_events(user_id,event_key,kind,points) values(uid,'badge:'||p_badge,'purchase',-cost);
 end if;
 update reward_accounts set badge=p_badge where user_id=uid;
end $$;
revoke all on function public.start_reward_test(uuid[],text),public.answer_reward_test(uuid,uuid,text),public.get_rewards(),public.set_reward_profile(text,boolean),public.buy_reward_badge(text) from public,anon;
grant execute on function public.start_reward_test(uuid[],text),public.answer_reward_test(uuid,uuid,text),public.get_rewards(),public.set_reward_profile(text,boolean),public.buy_reward_badge(text) to authenticated;
commit;
