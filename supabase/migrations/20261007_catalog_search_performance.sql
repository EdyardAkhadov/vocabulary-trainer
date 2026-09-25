-- Literal prefix lookup, with language included in each search key.
-- UNION removes overlaps without changing exact-first ranking or the 12-result limit.
begin;
set local lock_timeout='5s';
set local statement_timeout='120s';
create index if not exists catalog_entries_lemma_prefix on public.catalog_entries
 using spgist ((source_code||':'||lower(lemma))) where published;
create index if not exists catalog_entries_source_prefix on public.catalog_entries
 using spgist ((source_code||':'||lower(source_text))) where published;
create index if not exists catalog_translations_target_prefix on public.catalog_translations
 using spgist ((language_code||':'||lower(target_text)));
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
  from (
   select id from catalog_entries
    where published and (source_code||':'||lower(lemma)) ^@ (src||':'||base)
   union
   select id from catalog_entries
    where published and (source_code||':'||lower(source_text)) ^@ (src||':'||q)
   union
   select entry_id as id from catalog_translations
    where (language_code||':'||lower(target_text)) ^@ (dst||':'||q)
  ) candidates
  join catalog_entries e on e.id=candidates.id
  join catalog_translations t on t.entry_id=e.id and t.language_code=dst
  where e.published and e.source_code=src and (pos is null or e.part_of_speech=pos)
  order by rank,e.source_text,e.id limit 12
 ) x;
 return jsonb_build_object('supported',true,'words',result);
end $$;


-- Stop after finding one complete pack per language instead of grouping every
-- translation across every pack. Full-pack checks still exclude unpublished data.
create or replace function public.list_catalog_translation_languages() returns jsonb
language plpgsql stable security definer set search_path=public,pg_temp as $$
declare result jsonb;
begin
 if auth.uid() is null then raise exception 'Not authenticated'; end if;
 select coalesce(jsonb_agg(c.language_code order by c.language_code),'[]'::jsonb) into result
 from (select distinct language_code from catalog_translations) c
 where exists (
  select 1 from catalog_packs p
  where p.published
   and (select count(*) from catalog_pack_entries m where m.pack_id=p.id) between 1 and 100
   and not exists (
    select 1 from catalog_pack_entries m
    left join catalog_entries e on e.id=m.entry_id and e.published and e.source_code=p.source_code
    left join catalog_translations t on t.entry_id=e.id and t.language_code=c.language_code
    where m.pack_id=p.id and (e.id is null or t.entry_id is null)
   )
 );
 return result;
end $$;
revoke all on function public.list_catalog_translation_languages() from public,anon;
grant execute on function public.list_catalog_translation_languages() to authenticated;
revoke all on function public.search_catalog_words(uuid,text) from public,anon;
grant execute on function public.search_catalog_words(uuid,text) to authenticated;
notify pgrst,'reload schema';
commit;
