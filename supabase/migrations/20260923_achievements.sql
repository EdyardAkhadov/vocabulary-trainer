begin;
create table if not exists public.achievement_claims (
 user_id uuid not null references auth.users(id) on delete cascade,
 achievement text not null,
 points integer not null check(points>0),
 claimed_at timestamptz not null default now(),
 primary key(user_id,achievement)
);
alter table public.achievement_claims enable row level security;
revoke all on public.achievement_claims from anon,authenticated;
create or replace function public.get_achievements() returns jsonb
language plpgsql security definer set search_path=public,pg_temp as $$
declare uid uuid:=auth.uid(); words bigint; tests bigint; pets bigint; best bigint;
begin
 if uid is null then raise exception 'Not authenticated'; end if;
 select count(*) filter(where kind='word'),count(*) filter(where kind='test') into words,tests from reward_events where user_id=uid;
 select count(*) into pets from zoo_pets where user_id=uid;
 -- Historical consecutive-day groups: an earned streak achievement never disappears.
 with days as (select distinct (created_at at time zone 'UTC')::date d from reward_events where user_id=uid and kind in ('word','test')),
 groups as (select d-(row_number() over(order by d))::integer g from days),
 runs as (select count(*) n from groups group by g)
 select coalesce(max(n),0) into best from runs;
 return (select jsonb_agg(jsonb_build_object('id',a.id,'kind',a.kind,'target',a.target,'points',a.points,
 'count',least(a.target,case a.kind when 'words' then words when 'tests' then tests when 'streak' then best else pets end),
 'claimed',exists(select 1 from achievement_claims c where c.user_id=uid and c.achievement=a.id)) order by a.ord)
 from (values
 (1,'words-1','words',1,2),(2,'words-50','words',50,10),(3,'words-100','words',100,20),
 (4,'tests-1','tests',1,3),(5,'tests-10','tests',10,15),
 (6,'streak-3','streak',3,5),(7,'streak-7','streak',7,15),
 (8,'pets-1','pets',1,5),(9,'pets-3','pets',3,15)
 ) a(ord,id,kind,target,points));
end $$;
create or replace function public.claim_achievement(p_achievement text) returns jsonb
language plpgsql security definer set search_path=public,pg_temp as $$
declare uid uuid:=auth.uid(); item jsonb; inserted integer;
begin
 if uid is null then raise exception 'Not authenticated'; end if;
 insert into reward_accounts(user_id) values(uid) on conflict do nothing;
 perform 1 from reward_accounts where user_id=uid for update;
 select value into item from jsonb_array_elements(get_achievements()) where value->>'id'=p_achievement;
 if item is null then raise exception 'Unknown achievement'; end if;
 if (item->>'count')::integer<(item->>'target')::integer then raise exception 'Achievement incomplete'; end if;
 insert into achievement_claims(user_id,achievement,points) values(uid,p_achievement,(item->>'points')::integer) on conflict do nothing;
 get diagnostics inserted=row_count;
 if inserted=1 then update reward_accounts set balance=balance+(item->>'points')::integer where user_id=uid; end if;
 return get_achievements();
end $$;
revoke all on function public.get_achievements(),public.claim_achievement(text) from public,anon;
grant execute on function public.get_achievements(),public.claim_achievement(text) to authenticated;
commit;
