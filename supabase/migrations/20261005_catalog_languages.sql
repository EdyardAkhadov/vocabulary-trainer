begin;
create or replace function public.list_catalog_translation_languages() returns jsonb
language plpgsql stable security definer set search_path=public,pg_temp as $$
declare result jsonb;
begin
 if auth.uid() is null then raise exception 'Not authenticated'; end if;
 -- A language is offered only when at least one whole published pack is usable.
 select coalesce(jsonb_agg(language_code order by language_code),'[]'::jsonb) into result
 from (select distinct language_code from (
  select p.id,tr.language_code
  from catalog_packs p join catalog_pack_entries m on m.pack_id=p.id
  join catalog_entries e on e.id=m.entry_id and e.published and e.source_code=p.source_code
  join catalog_translations tr on tr.entry_id=e.id
  where p.published group by p.id,tr.language_code
  having count(*) between 1 and 100
   and count(*)=(select count(*) from catalog_pack_entries all_members where all_members.pack_id=p.id)
 ) complete_packs) languages;
 return result;
end $$;
revoke all on function public.list_catalog_translation_languages() from public,anon;
grant execute on function public.list_catalog_translation_languages() to authenticated;
notify pgrst,'reload schema';
commit;
