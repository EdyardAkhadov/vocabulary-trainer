-- NULL keeps the existing appearance: the topic follows its language pair.
begin;
alter table public.topics add column if not exists color_key smallint;
do $$
begin
  if not exists (select 1 from pg_constraint where conrelid = 'public.topics'::regclass and conname = 'topics_color_key_range') then
    alter table public.topics add constraint topics_color_key_range
      check (color_key is null or color_key between 0 and 7);
  end if;
end $$;
comment on column public.topics.color_key is 'Optional palette index 0..7. NULL inherits language_pairs.color_key.';
notify pgrst, 'reload schema';
commit;
