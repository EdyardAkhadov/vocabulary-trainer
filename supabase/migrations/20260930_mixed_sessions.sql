begin;
alter table public.reward_tests drop constraint if exists reward_tests_input_mode_check;
alter table public.reward_tests add constraint reward_tests_input_mode_check check(input_mode in ('choice','written','mixed'));
alter table public.reward_tests add column if not exists written_word_ids uuid[] not null default '{}';
create or replace function public.start_reward_mixed_test(p_words uuid[],p_mode text,p_written uuid[]) returns uuid
language plpgsql security definer set search_path=public,pg_temp as $$
declare session_id uuid;
begin
 if p_written is null or cardinality(p_written)>1000 or array_position(p_written,null) is not null or not (p_written <@ p_words) then
  raise exception 'Invalid written words';
 end if;
 session_id:=start_reward_test(p_words,p_mode);
 update reward_tests set input_mode='mixed',written_word_ids=p_written where id=session_id and user_id=auth.uid();
 return session_id;
end $$;
revoke all on function public.start_reward_mixed_test(uuid[],text,uuid[]) from public,anon;
grant execute on function public.start_reward_mixed_test(uuid[],text,uuid[]) to authenticated;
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
 correct:=case when (s.input_mode='written' or (s.input_mode='mixed' and p_word=any(s.written_word_ids))) then normalize_test_answer(p_answer)=normalize_test_answer(s.expected->>p_word::text) else p_answer=(s.expected->>p_word::text) end;
 s.answers:=s.answers||jsonb_build_object(p_word::text,correct);
 select count(*) into total from jsonb_object_keys(s.expected);
 s.completed:=(select count(*) from jsonb_object_keys(s.answers))=total;
 update reward_tests set answers=s.answers,completed=s.completed where id=s.id;
 if s.completed and total>=4 then
  earned:=reward_credit(uid,'test:'||to_char(now() at time zone 'UTC','YYYY-MM-DD')||':'||s.signature,'test',5);
 end if;
 return jsonb_build_object('correct',correct,'earned',earned);
end $$;

revoke all on function public.answer_reward_test(uuid,uuid,text) from public,anon;
grant execute on function public.answer_reward_test(uuid,uuid,text) to authenticated;
commit;
