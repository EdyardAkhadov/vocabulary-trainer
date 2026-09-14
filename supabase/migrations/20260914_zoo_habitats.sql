begin;
create table if not exists public.zoo_furnishings(
 pet_id uuid not null references public.zoo_pets(id) on delete cascade,
 item text not null check(item in ('house','feeder','toy')),
 purchased_at timestamptz not null default now(), primary key(pet_id,item)
);
alter table public.zoo_furnishings enable row level security;
revoke all on public.zoo_furnishings from public,anon,authenticated;
create or replace function public.get_zoo() returns jsonb
language plpgsql security definer set search_path=public,pg_temp as $$
declare uid uuid:=auth.uid(); balance_value integer; pets jsonb; catalog jsonb;
begin
 if uid is null then raise exception 'Not authenticated'; end if;
 insert into reward_accounts(user_id) values(uid) on conflict do nothing;
 select balance into balance_value from reward_accounts where user_id=uid;
 select coalesce(jsonb_agg(x order by x.created_at desc),'[]'::jsonb) into pets from (
 select p.id,p.species,c.art,coalesce((select jsonb_agg(f.item order by f.item) from zoo_furnishings f where f.pet_id=p.id),'[]'::jsonb) as furnishings,p.name,p.created_at,p.last_fed_at,
 p.last_fed_at+interval '3 days' as fed_until,p.last_fed_at+interval '14 days' as shelter_at,
 case when now()>=p.last_fed_at+interval '14 days' then 'shelter' when now()>=p.last_fed_at+interval '3 days' then 'hungry' else 'happy' end as status
 from zoo_pets p join zoo_catalog c on c.id=p.species where p.user_id=uid) x;
 select coalesce(jsonb_agg(x order by x.price),'[]'::jsonb) into catalog from (
 select id,art,price,ends_at from zoo_catalog where starts_at is null or (starts_at<=now() and now()<ends_at)) x;
 return jsonb_build_object('balance',balance_value,'pets',pets,'catalog',catalog,'server_time',now());
end $$;

create or replace function public.buy_zoo_furnishing(p_request uuid,p_pet uuid,p_item text) returns uuid
language plpgsql security definer set search_path=public,pg_temp as $$
declare uid uuid:=auth.uid(); cost integer; funds integer; previous zoo_commands; payload_value jsonb;
begin
 if uid is null then raise exception 'Not authenticated'; end if;
 if p_request is null or p_item is null or p_item not in ('house','feeder','toy') then raise exception 'Invalid item'; end if;
 insert into reward_accounts(user_id) values(uid) on conflict do nothing;
 select balance into funds from reward_accounts where user_id=uid for update;
 payload_value:=jsonb_build_object('action','furnishing','pet',p_pet,'item',p_item);
 select * into previous from zoo_commands where user_id=uid and request_id=p_request;
 if found then
  if previous.payload<>payload_value then raise exception 'Request conflict'; end if;
  return previous.pet_id;
 end if;
 perform 1 from zoo_pets where id=p_pet and user_id=uid for update;
 if not found then raise exception 'Pet not found'; end if;
 if not exists(select 1 from zoo_furnishings where pet_id=p_pet and item=p_item) then
  cost:=case p_item when 'house' then 40 when 'feeder' then 25 else 15 end;
  if funds<cost then raise exception 'Insufficient points'; end if;
  insert into zoo_furnishings(pet_id,item) values(p_pet,p_item);
  update reward_accounts set balance=balance-cost where user_id=uid;
  insert into reward_events(user_id,event_key,kind,points) values(uid,'zoo:'||p_request::text,'purchase',-cost);
 end if;
 insert into zoo_commands(user_id,request_id,payload,pet_id) values(uid,p_request,payload_value,p_pet);
 return p_pet;
end $$;
revoke all on function public.buy_zoo_furnishing(uuid,uuid,text) from public,anon;
grant execute on function public.buy_zoo_furnishing(uuid,uuid,text) to authenticated;
commit;
