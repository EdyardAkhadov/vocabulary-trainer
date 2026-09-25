begin;
do $$ begin
 if to_regprocedure('public.start_reward_mixed_test(uuid[],text,uuid[])') is null then
  raise exception 'Install the existing rewards and mixed test migrations before the catalog';
 end if;
end $$;
create table if not exists public.catalog_entries (
 id uuid primary key, source_code text not null, lemma text not null, source_text text not null,
 sense_key text not null, part_of_speech text not null, gloss text not null,
 transcription text, pronunciation_locale text, example_text text not null,
 level text not null check(level in ('A1','A2','B1','B2','C1','C2')),
 source_note text not null, version integer not null default 1 check(version>0),
 published boolean not null default false,
 unique(source_code,lemma,part_of_speech,sense_key)
);
create table if not exists public.catalog_translations (
 entry_id uuid references public.catalog_entries(id), language_code text not null,
 target_text text not null, meaning text not null, example_translation text not null,
 primary key(entry_id,language_code)
);
create table if not exists public.catalog_packs (
 id uuid primary key, slug text not null unique, source_code text not null,
 level text not null check(level in ('A1','A2','B1','B2','C1','C2')),
 title_key text not null, version integer not null default 1 check(version>0),
 published boolean not null default false
);
create table if not exists public.catalog_pack_entries (
 pack_id uuid references public.catalog_packs(id), entry_id uuid references public.catalog_entries(id),
 position integer not null, primary key(pack_id,entry_id), unique(pack_id,position)
);
-- Provenance is private and independent of the current topic. Editing or moving
-- a word cannot change its origin. The deferred FK allows marking BEFORE insert.
create table if not exists public.catalog_word_origins (
 word_id uuid primary key references public.word_entries(id) on delete cascade deferrable initially deferred,
 entry_id uuid not null references public.catalog_entries(id), entry_version integer not null,
 imported_at timestamptz not null default now()
);
create index if not exists catalog_word_origins_entry on public.catalog_word_origins(entry_id);
create table if not exists public.catalog_import_requests (
 user_id uuid references auth.users(id) on delete cascade, request_id uuid not null,
 payload jsonb not null, result jsonb not null, primary key(user_id,request_id)
);
alter table public.catalog_entries enable row level security;
alter table public.catalog_translations enable row level security;
alter table public.catalog_packs enable row level security;
alter table public.catalog_pack_entries enable row level security;
alter table public.catalog_word_origins enable row level security;
alter table public.catalog_import_requests enable row level security;
revoke all on public.catalog_entries,public.catalog_translations,public.catalog_packs,public.catalog_pack_entries,public.catalog_word_origins,public.catalog_import_requests from anon,authenticated;
-- All reads and writes go through bounded RPCs; no client can publish a pack,
-- forge an import marker, remove provenance, or tamper with import receipts.
create or replace function public.list_catalog_packs(p_target text) returns jsonb
language plpgsql stable security definer set search_path=public,pg_temp as $$
declare result jsonb;
begin
 if auth.uid() is null then raise exception 'Not authenticated'; end if;
 select coalesce(jsonb_agg(to_jsonb(x) order by x.slug),'[]'::jsonb) into result from (
 select p.id,p.slug,p.source_code,p.level,p.title_key,p.version,count(*)::integer word_count
 from catalog_packs p join catalog_pack_entries m on m.pack_id=p.id
 join catalog_entries e on e.id=m.entry_id and e.published and e.source_code=p.source_code
 join catalog_translations tr on tr.entry_id=e.id and tr.language_code=p_target
 where p.published group by p.id having count(*) between 1 and 100
 and count(*)=(select count(*) from catalog_pack_entries all_members where all_members.pack_id=p.id)
 order by p.slug limit 100
 ) x;
 return result;
end $$;
create or replace function public.get_catalog_pack(p_pack uuid,p_target text) returns jsonb
language plpgsql stable security definer set search_path=public,pg_temp as $$
declare result jsonb;
begin
 if auth.uid() is null then raise exception 'Not authenticated'; end if;
 if not exists(select 1 from catalog_packs where id=p_pack and published) then raise exception 'Pack unavailable'; end if;
 select coalesce(jsonb_agg(to_jsonb(x) order by x.position),'[]'::jsonb) into result from (
 select e.id,e.source_text,e.part_of_speech,e.transcription,e.pronunciation_locale,e.example_text,
 e.source_note,e.version,tr.target_text,tr.meaning,tr.example_translation,m.position
 from catalog_pack_entries m join catalog_packs p on p.id=m.pack_id and p.published
 join catalog_entries e on e.id=m.entry_id and e.published and e.source_code=p.source_code
 join catalog_translations tr on tr.entry_id=e.id and tr.language_code=p_target
 where m.pack_id=p_pack order by m.position limit 100
 ) x;
 return result;
end $$;
create or replace function public.import_catalog_pack(p_pack uuid,p_pair uuid,p_topic uuid,p_name text,p_target text,p_request uuid) returns jsonb
language plpgsql security definer set search_path=public,pg_temp as $$
declare uid uuid:=auth.uid(); dest uuid:=p_topic; pack catalog_packs; row record;
 new_id uuid; added integer:=0; skipped integer:=0; saved record; request_payload jsonb; result jsonb;
 source_lang text; target_lang text; n integer;
begin
 if uid is null then raise exception 'Not authenticated'; end if;
 if p_request is null then raise exception 'Request id required'; end if;
 -- Serialize imports into a pair, including simultaneous imports from two tabs.
 perform 1 from language_pairs where id=p_pair and user_id=uid for update;
 if not found then raise exception 'Pair not found'; end if;
 request_payload:=jsonb_build_array(p_pack,p_pair,p_topic,p_name,p_target);
 select * into saved from catalog_import_requests where user_id=uid and request_id=p_request;
 if found then
  if saved.payload<>request_payload then raise exception 'Request id reused'; end if;
  return saved.result;
 end if;
 select * into pack from catalog_packs where id=p_pack and published;
 if not found then raise exception 'Pack unavailable'; end if;
 select split_part(s.code,'-',1),split_part(t.code,'-',1) into source_lang,target_lang
 from language_pairs lp join languages s on s.id=lp.source_language_id join languages t on t.id=lp.target_language_id
 where lp.id=p_pair;
 if source_lang is distinct from pack.source_code or target_lang is distinct from p_target then raise exception 'Language mismatch'; end if;
 select count(*) into n from catalog_pack_entries m join catalog_entries e on e.id=m.entry_id and e.published
 join catalog_translations tr on tr.entry_id=e.id and tr.language_code=p_target
 where m.pack_id=p_pack and e.source_code=pack.source_code;
 if n not between 1 and 100 or n<>(select count(*) from catalog_pack_entries where pack_id=p_pack) then raise exception 'Pack incomplete'; end if;
 if dest is null then
  if p_name is null or char_length(trim(p_name)) not between 1 and 100 then raise exception 'Topic name required'; end if;
  insert into topics(language_pair_id,name) values(p_pair,trim(p_name)) returning id into dest;
 elsif not exists(select 1 from topics where id=dest and language_pair_id=p_pair) then raise exception 'Topic not found';
 end if;
 for row in select e.*,tr.target_text,tr.meaning,tr.example_translation from catalog_pack_entries m
 join catalog_entries e on e.id=m.entry_id join catalog_translations tr on tr.entry_id=e.id and tr.language_code=p_target
 where m.pack_id=p_pack order by m.position loop
  -- A previously imported entry remains a duplicate even after the user edits it.
  -- An identical personal card is kept untouched and retains its own origin.
  if exists(select 1 from word_entries w left join catalog_word_origins o on o.word_id=w.id
    where w.topic_id=dest and (o.entry_id=row.id or (
      lower(trim(w.source_text))=lower(trim(row.source_text)) and lower(trim(w.target_text))=lower(trim(row.target_text))
      and coalesce(w.part_of_speech,'')=row.part_of_speech and coalesce(w.meaning,'')=row.meaning))) then
   skipped:=skipped+1; continue;
  end if;
  new_id:=gen_random_uuid();
  insert into catalog_word_origins(word_id,entry_id,entry_version) values(new_id,row.id,row.version);
  insert into word_entries(id,topic_id,source_text,target_text,meaning,part_of_speech,transcription,pronunciation_locale,example_text,example_translation,language_details)
  values(new_id,dest,row.source_text,row.target_text,row.meaning,row.part_of_speech,row.transcription,row.pronunciation_locale,row.example_text,row.example_translation,'[]'::jsonb);
  added:=added+1;
 end loop;
 result:=jsonb_build_object('topic_id',dest,'pair_id',p_pair,'added',added,'skipped',skipped);
 insert into catalog_import_requests values(uid,p_request,request_payload,result);
 return result;
end $$;

create or replace function public.reward_new_word() returns trigger
language plpgsql security definer set search_path=public,pg_temp as $$
declare owner_id uuid; pair_id uuid; fingerprint text;
begin
 if exists(select 1 from catalog_word_origins where word_id=new.id) then return new; end if;
 select lp.user_id,lp.id into owner_id,pair_id from topics t join language_pairs lp on lp.id=t.language_pair_id where t.id=new.topic_id;
 if owner_id is null then return new; end if;
 fingerprint:=md5(pair_id::text||'|'||lower(regexp_replace(trim(new.source_text),'\s+',' ','g'))||'|'||lower(regexp_replace(trim(new.target_text),'\s+',' ','g'))||'|'||lower(trim(coalesce(new.meaning,''))));
 perform reward_credit(owner_id,'word:'||fingerprint,'word',1);
 return new;
end $$;
revoke all on function public.reward_new_word() from public,anon,authenticated;

alter table public.reward_tests add column if not exists reward_word_ids uuid[];
create or replace function public.start_reward_test(p_words uuid[],p_mode text) returns uuid
language plpgsql security definer set search_path=public,pg_temp as $$
declare uid uuid:=auth.uid(); expected_answers jsonb; session_id uuid; n integer; sig text; eligible uuid[];
begin
 if uid is null then raise exception 'Not authenticated'; end if;
 if p_words is null or p_mode is null or p_mode not in ('source-to-target','target-to-source','meaning-to-source','meaning-to-target') or cardinality(p_words) not between 1 and 1000 then raise exception 'Invalid test'; end if;
 select count(*) into n from reward_tests where user_id=uid and created_at>now()-interval '1 day';
 if n>=100 then raise exception 'Test limit reached'; end if;
 select jsonb_object_agg(w.id::text,case when p_mode in ('source-to-target','meaning-to-target') then w.target_text else w.source_text end),
 coalesce(array_agg(w.id order by w.id) filter(where o.word_id is null),'{}'::uuid[]),
 md5(coalesce(string_agg(w.id::text,',' order by w.id) filter(where o.word_id is null),''))
 into expected_answers,eligible,sig
 from word_entries w join topics t on t.id=w.topic_id join language_pairs lp on lp.id=t.language_pair_id
 left join catalog_word_origins o on o.word_id=w.id where w.id=any(p_words) and lp.user_id=uid;
 if expected_answers is null or (select count(*) from jsonb_object_keys(expected_answers))<>cardinality(p_words) then raise exception 'Invalid words'; end if;
 insert into reward_tests(user_id,expected,signature,reward_word_ids) values(uid,expected_answers,sig,eligible) returning id into session_id;
 return session_id;
end $$;
create or replace function public.answer_reward_test(p_test uuid,p_word uuid,p_answer text) returns jsonb
language plpgsql security definer set search_path=public,pg_temp as $$
declare uid uuid:=auth.uid(); s reward_tests; correct boolean; earned integer:=0; total integer; eligible integer;
begin
 if uid is null then raise exception 'Not authenticated'; end if;
 select * into s from reward_tests where id=p_test and user_id=uid for update;
 if not found then raise exception 'Test not found'; end if;
 if s.created_at<now()-interval '24 hours' then raise exception 'Test expired'; end if;
 if not (s.expected ? p_word::text) or p_answer is null or char_length(p_answer)>2000 then raise exception 'Invalid answer'; end if;
 if s.answers ? p_word::text then return jsonb_build_object('correct',s.answers->p_word::text,'earned',0); end if;
 correct:=case when (s.input_mode='written' or (s.input_mode='mixed' and p_word=any(s.written_word_ids))) then normalize_test_answer(p_answer)=normalize_test_answer(s.expected->>p_word::text) else p_answer=(s.expected->>p_word::text) end;
 s.answers:=s.answers||jsonb_build_object(p_word::text,correct);
 select count(*) into total from jsonb_object_keys(s.expected);
 eligible:=coalesce(cardinality(s.reward_word_ids),total); -- old sessions predate catalog imports
 s.completed:=(select count(*) from jsonb_object_keys(s.answers))=total;
 update reward_tests set answers=s.answers,completed=s.completed where id=s.id;
 if s.completed and eligible>=4 then
  earned:=reward_credit(uid,'test:'||to_char(now() at time zone 'UTC','YYYY-MM-DD')||':'||s.signature,'test',5);
 end if;
 return jsonb_build_object('correct',correct,'earned',earned);
end $$;
revoke all on function public.list_catalog_packs(text),public.get_catalog_pack(uuid,text),public.import_catalog_pack(uuid,uuid,uuid,text,text,uuid),public.start_reward_test(uuid[],text),public.answer_reward_test(uuid,uuid,text) from public,anon;
grant execute on function public.list_catalog_packs(text),public.get_catalog_pack(uuid,text),public.import_catalog_pack(uuid,uuid,uuid,text,text,uuid),public.start_reward_test(uuid[],text),public.answer_reward_test(uuid,uuid,text) to authenticated;
notify pgrst,'reload schema';
commit;
