begin;
create table if not exists public.profile_pet_avatars (
 user_id uuid primary key references auth.users(id) on delete cascade,
 pet_id uuid not null references public.zoo_pets(id) on delete cascade
);
create table if not exists public.daily_quest_claims (
 user_id uuid references auth.users(id) on delete cascade,
 day date not null,
 quest text not null check(quest in ('words','test')),
 points integer not null,
 primary key(user_id,day,quest)
);
alter table public.profile_pet_avatars enable row level security;
alter table public.daily_quest_claims enable row level security;
revoke all on public.profile_pet_avatars, public.daily_quest_claims from anon,authenticated;
create or replace function public.get_pet_avatar() returns jsonb
language sql stable security definer set search_path=public,pg_temp as $$
 select jsonb_build_object('id',p.id,'name',p.name,'art',c.art)
 from profile_pet_avatars a join zoo_pets p on p.id=a.pet_id and p.user_id=a.user_id
 join zoo_catalog c on c.id=p.species where a.user_id=auth.uid();
$$;
create or replace function public.set_pet_avatar(p_pet uuid default null) returns void
language plpgsql security definer set search_path=public,pg_temp as $$
declare uid uuid:=auth.uid();
begin
 if uid is null then raise exception 'Not authenticated'; end if;
 if p_pet is null then delete from profile_pet_avatars where user_id=uid; return; end if;
 if not exists(select 1 from zoo_pets where id=p_pet and user_id=uid) then raise exception 'Pet not owned'; end if;
 insert into profile_pet_avatars values(uid,p_pet) on conflict(user_id) do update set pet_id=excluded.pet_id;
end $$;
create or replace function public.get_daily_missions() returns jsonb
language plpgsql security definer set search_path=public,pg_temp as $$
declare uid uuid:=auth.uid(); d date:=(now() at time zone 'UTC')::date;
 w integer; t integer; streak integer:=0; last_day date; day_cursor date;
begin
 if uid is null then raise exception 'Not authenticated'; end if;
 select count(*) filter(where kind='word'),count(*) filter(where kind='test') into w,t
 from reward_events where user_id=uid and kind in ('word','test')
 and created_at>=d::timestamp at time zone 'UTC' and created_at<(d+1)::timestamp at time zone 'UTC';
 -- Existing trusted events preserve historical activity. Purchases and claims never count.
 for day_cursor in select distinct (created_at at time zone 'UTC')::date from reward_events
 where user_id=uid and kind in ('word','test') order by 1 desc loop
  if last_day is null then
   if day_cursor<d-1 then exit; end if;
  elsif day_cursor<>last_day-1 then exit;
  end if;
  streak:=streak+1; last_day:=day_cursor;
 end loop;
 return jsonb_build_object('day',d,'streak',streak,'activeToday',w+t>0,
 'resetsAt',(d+1)::timestamp at time zone 'UTC',
 'quests',jsonb_build_array(
 jsonb_build_object('id','words','count',least(w,3),'target',3,'points',3,'claimed',exists(select 1 from daily_quest_claims where user_id=uid and day=d and quest='words')),
 jsonb_build_object('id','test','count',least(t,1),'target',1,'points',5,'claimed',exists(select 1 from daily_quest_claims where user_id=uid and day=d and quest='test'))));
end $$;
create or replace function public.claim_daily_mission(p_quest text,p_day date) returns jsonb
language plpgsql security definer set search_path=public,pg_temp as $$
declare uid uuid:=auth.uid(); d date:=(now() at time zone 'UTC')::date; n integer; award integer; inserted integer;
begin
 if uid is null then raise exception 'Not authenticated'; end if;
 if p_day is distinct from d or p_quest is null or p_quest not in ('words','test') then raise exception 'Invalid quest or day'; end if;
 insert into reward_accounts(user_id) values(uid) on conflict do nothing;
 perform 1 from reward_accounts where user_id=uid for update;
 select count(*) into n from reward_events where user_id=uid and kind=case p_quest when 'words' then 'word' else 'test' end
 and created_at>=d::timestamp at time zone 'UTC' and created_at<(d+1)::timestamp at time zone 'UTC';
 if n<(case p_quest when 'words' then 3 else 1 end) then raise exception 'Quest incomplete'; end if;
 award:=case p_quest when 'words' then 3 else 5 end;
 insert into daily_quest_claims values(uid,d,p_quest,award) on conflict do nothing;
 get diagnostics inserted=row_count;
 if inserted=1 then update reward_accounts set balance=balance+award where user_id=uid; end if;
 return get_daily_missions();
end $$;
revoke all on function public.get_pet_avatar(),public.set_pet_avatar(uuid),public.get_daily_missions(),public.claim_daily_mission(text,date) from public,anon;
grant execute on function public.get_pet_avatar(),public.set_pet_avatar(uuid),public.get_daily_missions(),public.claim_daily_mission(text,date) to authenticated;
commit;
