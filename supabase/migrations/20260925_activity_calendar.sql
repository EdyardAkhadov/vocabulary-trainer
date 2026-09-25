begin;
create or replace function public.get_activity_calendar() returns jsonb
language plpgsql security definer set search_path=public,pg_temp as $$
declare uid uuid:=auth.uid(); today date:=(now() at time zone 'UTC')::date;
 first_day date; last_day date; current_streak bigint; best_streak bigint; calendar jsonb;
begin
 if uid is null then raise exception 'Not authenticated'; end if;
 first_day:=today-((extract(isodow from today))::integer-1)-21;
 last_day:=first_day+27;
 with dates as (
  select distinct (created_at at time zone 'UTC')::date d from reward_events
  where user_id=uid and kind in ('word','test') and created_at<(today+1)::timestamp at time zone 'UTC'
 ), groups as (select d,d-(row_number() over(order by d))::integer g from dates),
 runs as (select count(*) n,max(d) last_active from groups group by g)
 select coalesce(max(n) filter(where last_active>=today-1),0),coalesce(max(n),0) into current_streak,best_streak from runs;
 with totals as (
  select (created_at at time zone 'UTC')::date d,
  count(*) filter(where kind='word') words,count(*) filter(where kind='test') tests
  from reward_events where user_id=uid and kind in ('word','test')
  and created_at>=first_day::timestamp at time zone 'UTC' and created_at<(today+1)::timestamp at time zone 'UTC'
  group by 1
 ), days as (select first_day+i d from generate_series(0,27) i)
 select jsonb_agg(jsonb_build_object('date',days.d,'words',coalesce(t.words,0),'tests',coalesce(t.tests,0)) order by days.d)
 into calendar from days left join totals t on t.d=days.d;
 return jsonb_build_object('today',today,'currentStreak',current_streak,'bestStreak',best_streak,'days',calendar);
end $$;
revoke all on function public.get_activity_calendar() from public,anon;
grant execute on function public.get_activity_calendar() to authenticated;
commit;
