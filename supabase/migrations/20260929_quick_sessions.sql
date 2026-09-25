begin;
create or replace function public.get_pair_test_words(p_pair uuid,p_topic uuid default null,p_after uuid default null) returns jsonb
language plpgsql stable security definer set search_path=public,pg_temp as $$
declare uid uuid:=auth.uid(); result jsonb;
begin
 if uid is null then raise exception 'Not authenticated'; end if;
 if not exists(select 1 from language_pairs where id=p_pair and user_id=uid) then raise exception 'Pair not found'; end if;
 if p_topic is not null and not exists(select 1 from topics where id=p_topic and language_pair_id=p_pair) then raise exception 'Topic not found in pair'; end if;
 select coalesce(jsonb_agg(row_to_json(x) order by x.id),'[]'::jsonb) into result from (
 select w.id,to_jsonb(w) word,t.name topic_name,
 coalesce(s.is_learned,false) is_learned,coalesce(d.correct_run<3,false) is_difficult,
 coalesce(r.due_at<=now(),false) is_due,r.due_at,
 (coalesce(s.times_seen,0)=0 and r.last_reviewed_at is null and not coalesce(s.is_learned,false)) is_new
 from word_entries w join topics t on t.id=w.topic_id
 left join study_progress s on s.word_entry_id=w.id and s.user_id=uid
 left join word_review_progress r on r.word_entry_id=w.id and r.user_id=uid
 left join difficult_words d on d.word_id=w.id and d.user_id=uid
 where t.language_pair_id=p_pair and (p_topic is null or t.id=p_topic) and (p_after is null or w.id>p_after)
 order by w.id limit 400
 ) x;
 return result;
end $$;
revoke all on function public.get_pair_test_words(uuid,uuid,uuid) from public,anon;
grant execute on function public.get_pair_test_words(uuid,uuid,uuid) to authenticated;
commit;
