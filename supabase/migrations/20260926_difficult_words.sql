begin;
create table if not exists public.difficult_words (
 user_id uuid not null references auth.users(id) on delete cascade,
 word_id uuid not null references public.word_entries(id) on delete cascade,
 correct_run integer not null default 0 check(correct_run between 0 and 3),
 wrong_count integer not null default 1 check(wrong_count>0),
 updated_at timestamptz not null default now(),
 primary key(user_id,word_id)
);
alter table public.difficult_words enable row level security;
revoke all on public.difficult_words from anon,authenticated;
-- Historical counters cannot reconstruct consecutive answers. Import old mistakes
-- once and let three new correct answers clear them; replay never resets progress.
insert into difficult_words(user_id,word_id,wrong_count)
select s.user_id,s.word_entry_id,s.times_wrong from study_progress s
join word_entries w on w.id=s.word_entry_id join topics t on t.id=w.topic_id
join language_pairs p on p.id=t.language_pair_id and p.user_id=s.user_id
where s.times_wrong>0 on conflict do nothing;
create or replace function public.track_test_difficult_words() returns trigger
language plpgsql security definer set search_path=public,pg_temp as $$
declare answer record; wid uuid;
begin
 -- Only server-validated, newly recorded answers count. Retries are no-ops.
 for answer in select key,value from jsonb_each(new.answers) where not(old.answers ? key) order by key loop
  wid:=answer.key::uuid;
  if not exists(select 1 from word_entries w join topics t on t.id=w.topic_id join language_pairs p on p.id=t.language_pair_id where w.id=wid and p.user_id=new.user_id) then continue; end if;
  if answer.value='false'::jsonb then
   insert into difficult_words(user_id,word_id) values(new.user_id,wid)
   on conflict(user_id,word_id) do update set correct_run=0,wrong_count=difficult_words.wrong_count+1,updated_at=now();
  elsif answer.value='true'::jsonb then
   update difficult_words set correct_run=least(3,correct_run+1),updated_at=now() where user_id=new.user_id and word_id=wid;
  end if;
 end loop;
 return new;
end $$;
revoke all on function public.track_test_difficult_words() from public,anon,authenticated;
drop trigger if exists track_test_mistakes on public.reward_tests;
create trigger track_test_mistakes after update of answers on public.reward_tests for each row execute function public.track_test_difficult_words();
create or replace function public.get_difficult_words(p_topic uuid default null,p_after uuid default null) returns jsonb
language plpgsql stable security definer set search_path=public,pg_temp as $$
declare uid uuid:=auth.uid(); result jsonb;
begin
 if uid is null then raise exception 'Not authenticated'; end if;
 select coalesce(jsonb_agg(row_to_json(x) order by x.id),'[]'::jsonb) into result from (
 select w.id,w.source_text,w.target_text,w.topic_id,t.name topic_name,p.id pair_id,p.name pair_name,d.correct_run
 from difficult_words d join word_entries w on w.id=d.word_id
 join topics t on t.id=w.topic_id join language_pairs p on p.id=t.language_pair_id
 where d.user_id=uid and p.user_id=uid and d.correct_run<3
 and (p_topic is null or t.id=p_topic) and (p_after is null or w.id>p_after)
 order by w.id limit 200
 ) x;
 return result;
end $$;
revoke all on function public.get_difficult_words(uuid,uuid) from public,anon;
grant execute on function public.get_difficult_words(uuid,uuid) to authenticated;
commit;
