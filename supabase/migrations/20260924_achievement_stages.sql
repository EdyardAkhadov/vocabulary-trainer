begin;
-- Preserve existing identifiers and claimed rewards; add higher milestones.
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
 (1,'words-1','words',1,2),
 (2,'words-10','words',10,5),
 (3,'words-50','words',50,10),
 (4,'words-100','words',100,20),
 (5,'words-200','words',200,30),
 (6,'words-500','words',500,50),
 (7,'words-1000','words',1000,80),
 (8,'tests-1','tests',1,3),
 (9,'tests-10','tests',10,15),
 (10,'tests-25','tests',25,25),
 (11,'tests-50','tests',50,40),
 (12,'tests-100','tests',100,60),
 (13,'streak-3','streak',3,5),
 (14,'streak-7','streak',7,15),
 (15,'streak-14','streak',14,25),
 (16,'streak-30','streak',30,50),
 (17,'pets-1','pets',1,5),
 (18,'pets-3','pets',3,15),
 (19,'pets-6','pets',6,30)
 ) a(ord,id,kind,target,points));
end $$;
revoke all on function public.get_achievements() from public,anon;
grant execute on function public.get_achievements() to authenticated;
commit;
