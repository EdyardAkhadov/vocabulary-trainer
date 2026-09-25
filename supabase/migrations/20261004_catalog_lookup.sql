begin;

-- Search only the learning/translation languages of an owned pair. UI locale is irrelevant.
create or replace function public.search_catalog_words(p_pair uuid, p_query text) returns jsonb
language plpgsql stable security definer set search_path=public,pg_temp as $$
declare src text; dst text; q text; base text; pos text; result jsonb;
begin
 if auth.uid() is null then raise exception 'Not authenticated'; end if;
 if not exists(select 1 from language_pairs where id=p_pair and user_id=auth.uid()) then raise exception 'Pair not found'; end if;
 select split_part(lower(s.code),'-',1),split_part(lower(t.code),'-',1) into src,dst
 from language_pairs p left join languages s on s.id=p.source_language_id
 left join languages t on t.id=p.target_language_id where p.id=p_pair;
 if not exists(select 1 from catalog_entries e join catalog_translations t on t.entry_id=e.id
   where e.published and e.source_code=src and t.language_code=dst) then
  return jsonb_build_object('supported',false,'words','[]'::jsonb);
 end if;
 q:=lower(regexp_replace(trim(coalesce(p_query,'')),'\s+',' ','g'));
 if char_length(q) not between 1 and 120 then raise exception 'Invalid query'; end if;
 base:=q;
 if src='en' and q ~ '^(a|an|to) .+' then
  pos:=case when q like 'to %' then 'verb' else 'noun' end;
  base:=regexp_replace(q,'^(a|an|to) ','');
 end if;
 select coalesce(jsonb_agg(to_jsonb(x)-'rank' order by x.rank,x.source_text,x.id),'[]'::jsonb) into result from (
  select e.id,e.source_text,e.part_of_speech,e.transcription,e.pronunciation_locale,e.example_text,
   e.source_note,e.version,t.target_text,t.meaning,t.example_translation,
   case when lower(e.lemma)=base or lower(e.source_text)=q or lower(t.target_text)=q then 0 else 1 end rank
  from catalog_entries e join catalog_translations t on t.entry_id=e.id and t.language_code=dst
  where e.published and e.source_code=src and (pos is null or e.part_of_speech=pos)
   and (starts_with(lower(e.lemma),base) or starts_with(lower(e.source_text),q) or starts_with(lower(t.target_text),q))
  order by rank,e.source_text,e.id limit 12
 ) x;
 return jsonb_build_object('supported',true,'words',result);
end $$;

-- The form can edit copied fields, but provenance remains server-owned and immutable.
create or replace function public.create_catalog_word(p_topic uuid,p_entry uuid,p_input jsonb,p_request uuid) returns jsonb
language plpgsql security definer set search_path=public,pg_temp as $$
declare uid uuid:=auth.uid(); src text; dst text; pair uuid; entry catalog_entries; saved record;
 payload jsonb; result jsonb; wid uuid; field text; detail jsonb;
begin
 if uid is null then raise exception 'Not authenticated'; end if;
 if p_request is null then raise exception 'Request id required'; end if;
 perform pg_advisory_xact_lock(hashtextextended(uid::text||p_request::text,0));
 select lp.id into pair from topics t join language_pairs lp on lp.id=t.language_pair_id
 where t.id=p_topic and lp.user_id=uid for update of lp;
 if not found then raise exception 'Topic not found'; end if;
 payload:=jsonb_build_array('word',p_topic,p_entry,p_input);
 select * into saved from catalog_import_requests where user_id=uid and request_id=p_request;
 if found then
  if saved.payload<>payload then raise exception 'Request id reused'; end if;
  return saved.result;
 end if;
 select split_part(lower(s.code),'-',1),split_part(lower(t.code),'-',1) into src,dst
 from language_pairs p join languages s on s.id=p.source_language_id join languages t on t.id=p.target_language_id where p.id=pair;
 select * into entry from catalog_entries e where e.id=p_entry and e.published and e.source_code=src
 and exists(select 1 from catalog_translations t where t.entry_id=e.id and t.language_code=dst);
 if not found then raise exception 'Entry unavailable for this pair'; end if;
 if p_input is null or jsonb_typeof(p_input)<>'object' then raise exception 'Invalid fields'; end if;
 for field in select jsonb_object_keys(p_input) loop
  if field not in ('source_text','target_text','meaning','context_text','encounter_source','part_of_speech',
   'transcription','pronunciation_locale','example_text','example_translation','language_details','ai_enriched_at','ai_provider') then raise exception 'Invalid field'; end if;
  if field<>'language_details' and jsonb_typeof(p_input->field) not in ('string','null') then raise exception 'Invalid field type'; end if;
  if field<>'language_details' and char_length(p_input->>field)>4000 then raise exception 'Field too long'; end if;
 end loop;
 if coalesce(char_length(trim(p_input->>'source_text')),0) not between 1 and 500
 or coalesce(char_length(trim(p_input->>'target_text')),0) not between 1 and 500 then raise exception 'Both words required'; end if;
 if p_input->>'pronunciation_locale' is not null and p_input->>'pronunciation_locale' not in ('en-GB','en-US') then raise exception 'Invalid pronunciation'; end if;
 if p_input ? 'language_details' then
  if jsonb_typeof(p_input->'language_details')<>'array' or jsonb_array_length(p_input->'language_details')>6 then raise exception 'Invalid language details'; end if;
  for detail in select value from jsonb_array_elements(p_input->'language_details') loop
   if jsonb_typeof(detail)<>'object' or jsonb_typeof(detail->'label') is distinct from 'string'
    or jsonb_typeof(detail->'value') is distinct from 'string'
    or char_length(detail->>'label') not between 1 and 80 or char_length(detail->>'value') not between 1 and 220 then raise exception 'Invalid language details'; end if;
  end loop;
 end if;
 -- The form checks duplicates and offers "add anyway". Only retries of the same
 -- request are deduplicated: a deliberately new card never overwrites an old one.
  wid:=gen_random_uuid();
  insert into catalog_word_origins(word_id,entry_id,entry_version) values(wid,p_entry,entry.version);
  insert into word_entries(id,topic_id,source_text,target_text,meaning,context_text,encounter_source,part_of_speech,
    transcription,pronunciation_locale,example_text,example_translation,language_details)
  values(wid,p_topic,trim(p_input->>'source_text'),trim(p_input->>'target_text'),nullif(trim(p_input->>'meaning'),''),
    nullif(trim(p_input->>'context_text'),''),nullif(trim(p_input->>'encounter_source'),''),nullif(trim(p_input->>'part_of_speech'),''),
    nullif(trim(p_input->>'transcription'),''),p_input->>'pronunciation_locale',nullif(trim(p_input->>'example_text'),''),
    nullif(trim(p_input->>'example_translation'),''),coalesce(p_input->'language_details','[]'::jsonb));
 select to_jsonb(w) into result from word_entries w where w.id=wid;
 insert into catalog_import_requests values(uid,p_request,payload,result);
 return result;
end $$;
revoke all on function public.search_catalog_words(uuid,text),public.create_catalog_word(uuid,uuid,jsonb,uuid) from public,anon;
grant execute on function public.search_catalog_words(uuid,text),public.create_catalog_word(uuid,uuid,jsonb,uuid) to authenticated;
notify pgrst,'reload schema';
commit;
