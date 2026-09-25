begin;
alter table public.zoo_pets add column if not exists food_stock integer not null default 0 check(food_stock between 0 and 100);

-- Private helpers. All callers serialize changes using the owner's wallet lock.
create or replace function public.zoo_shelter_deadline(p_pet uuid) returns timestamptz
language sql stable security definer set search_path=public,pg_temp as $$
 select p.last_fed_at + case when exists(select 1 from zoo_furnishings f where f.pet_id=p.id and f.item='house') then interval '21 days' else interval '14 days' end
 from zoo_pets p where p.id=p_pet and p.user_id=auth.uid()
$$;

create or replace function public.sync_zoo_food(p_pet uuid) returns void
language plpgsql security definer set search_path=public,pg_temp as $$
declare pet zoo_pets; used integer;
begin
 select * into pet from zoo_pets where id=p_pet and user_id=auth.uid() for update;
 if not found then raise exception 'Pet not found'; end if;
 if pet.food_stock>0 and exists(select 1 from zoo_furnishings where pet_id=p_pet and item='feeder') then
  -- Consume only portions that were already available during the elapsed period.
  used:=least(pet.food_stock,greatest(0,floor(extract(epoch from (now()-pet.last_fed_at))/259200)))::integer;
  if used>0 then
   update zoo_pets set food_stock=food_stock-used,last_fed_at=last_fed_at+used*interval '3 days' where id=p_pet;
  end if;
 end if;
end $$;

create or replace function public.buy_zoo_food(p_request uuid,p_pet uuid,p_quantity integer) returns uuid
language plpgsql security definer set search_path=public,pg_temp as $$
declare uid uuid:=auth.uid(); funds integer; previous zoo_commands; payload_value jsonb; pet zoo_pets; cost integer;
begin
 if uid is null then raise exception 'Not authenticated'; end if;
 if p_request is null or p_quantity is null or p_quantity not in (1,3,10) then raise exception 'Invalid quantity'; end if;
 insert into reward_accounts(user_id) values(uid) on conflict do nothing;
 select balance into funds from reward_accounts where user_id=uid for update;
 payload_value:=jsonb_build_object('action','food','pet',p_pet,'quantity',p_quantity);
 select * into previous from zoo_commands where user_id=uid and request_id=p_request;
 if found then
  if previous.payload<>payload_value then raise exception 'Request conflict'; end if;
  return previous.pet_id;
 end if;
 perform sync_zoo_food(p_pet);
 select * into pet from zoo_pets where id=p_pet and user_id=uid for update;
 if now()>=zoo_shelter_deadline(p_pet) then raise exception 'Pet is in shelter'; end if;
 if pet.food_stock+p_quantity>100 then raise exception 'Stock is full'; end if;
 cost:=p_quantity*5;
 if funds<cost then raise exception 'Insufficient points'; end if;
 update zoo_pets set food_stock=food_stock+p_quantity where id=p_pet;
 -- Newly purchased food starts now; it cannot pay for days before purchase.
 if now()>=pet.last_fed_at+interval '3 days' and exists(select 1 from zoo_furnishings where pet_id=p_pet and item='feeder') then
  update zoo_pets set food_stock=food_stock-1,last_fed_at=now() where id=p_pet;
 end if;
 update reward_accounts set balance=balance-cost where user_id=uid;
 insert into reward_events(user_id,event_key,kind,points) values(uid,'zoo:'||p_request::text,'purchase',-cost);
 insert into zoo_commands(user_id,request_id,payload,pet_id) values(uid,p_request,payload_value,p_pet);
 return p_pet;
end $$;
create or replace function public.get_zoo() returns jsonb
language plpgsql security definer set search_path=public,pg_temp as $$
declare uid uuid:=auth.uid(); balance_value integer; pets jsonb; catalog jsonb; pet_id_value uuid;
begin
 if uid is null then raise exception 'Not authenticated'; end if;
 insert into reward_accounts(user_id) values(uid) on conflict do nothing;
 select balance into balance_value from reward_accounts where user_id=uid for update;
 for pet_id_value in select id from zoo_pets where user_id=uid order by id loop
  perform sync_zoo_food(pet_id_value);
 end loop;
 select coalesce(jsonb_agg(x order by x.created_at desc),'[]'::jsonb) into pets from (
 select p.id,p.species,c.art,coalesce((select jsonb_agg(f.item order by f.item) from zoo_furnishings f where f.pet_id=p.id),'[]'::jsonb) as furnishings,p.name,p.created_at,p.last_fed_at,p.food_stock,
 p.last_fed_at+interval '3 days' as fed_until,case when exists(select 1 from zoo_furnishings where pet_id=p.id and item='feeder') then p.last_fed_at+(p.food_stock+1)*interval '3 days' else p.last_fed_at+interval '3 days' end as food_until,zoo_shelter_deadline(p.id) as shelter_at,
 case when now()>=zoo_shelter_deadline(p.id) then 'shelter' when now()>=p.last_fed_at+interval '3 days' then 'hungry' else 'happy' end as status
 from zoo_pets p join zoo_catalog c on c.id=p.species where p.user_id=uid) x;
 select coalesce(jsonb_agg(x order by x.price),'[]'::jsonb) into catalog from (
 select id,art,price,ends_at from zoo_catalog where starts_at is null or (starts_at<=now() and now()<ends_at)) x;
 return jsonb_build_object('balance',balance_value,'pets',pets,'catalog',catalog,'server_time',now());
end $$;

create or replace function public.zoo_action(p_request uuid,p_action text,p_pet uuid default null,p_species text default null,p_name text default null) returns uuid
language plpgsql security definer set search_path=public,pg_temp as $$
declare uid uuid:=auth.uid(); cost integer:=0; pet zoo_pets; species_row zoo_catalog;
 payload_value jsonb; previous zoo_commands; balance_value integer; result_id uuid;
begin
 if uid is null then raise exception 'Not authenticated'; end if;
 if p_request is null or p_action is null or p_action not in ('buy','feed','rescue','rename') then raise exception 'Invalid action'; end if;
 insert into reward_accounts(user_id) values(uid) on conflict do nothing;
 select balance into balance_value from reward_accounts where user_id=uid for update;
 payload_value:=jsonb_build_object('action',p_action,'pet',p_pet,'species',p_species,'name',p_name);
 select * into previous from zoo_commands where user_id=uid and request_id=p_request;
 if found then
  if previous.payload<>payload_value then raise exception 'Request conflict'; end if;
  return previous.pet_id;
 end if;
 if p_action in ('buy','rename') and (p_name is null or char_length(trim(p_name)) not between 1 and 32) then raise exception 'Invalid name'; end if;
 if p_action='buy' then
  select * into species_row from zoo_catalog where id=p_species;
  if not found or (species_row.starts_at is not null and not(species_row.starts_at<=now() and now()<species_row.ends_at)) then raise exception 'Not available'; end if;
  -- The account row is already locked above: concurrent purchases serialize.
  -- Compare animal kinds, including seasonal catalog aliases and shelter pets.
  if exists(select 1 from zoo_pets p join zoo_catalog c on c.id=p.species
    where p.user_id=uid and c.art=species_row.art) then
   raise exception 'Animal already owned';
  end if;
  cost:=species_row.price;
  if balance_value<cost then raise exception 'Insufficient points'; end if;
  insert into zoo_pets(user_id,species,name) values(uid,p_species,trim(p_name)) returning id into result_id;
 else
  perform sync_zoo_food(p_pet);
  select * into pet from zoo_pets where id=p_pet and user_id=uid for update;
  if not found then raise exception 'Pet not found'; end if;
  result_id:=pet.id;
  if p_action='rename' then update zoo_pets set name=trim(p_name) where id=pet.id;
  elsif p_action='feed' then
   if now()>=zoo_shelter_deadline(pet.id) then raise exception 'Pet is in shelter'; end if;
   if now()<pet.last_fed_at+interval '3 days' then raise exception 'Already fed'; end if;
   if pet.food_stock>0 then
    update zoo_pets set food_stock=food_stock-1 where id=pet.id;
   else cost:=5; end if;
   update zoo_pets set last_fed_at=now() where id=pet.id;
  else
   if now()<zoo_shelter_deadline(pet.id) then raise exception 'Pet is not in shelter'; end if;
   cost:=10;
   update zoo_pets set last_fed_at=now() where id=pet.id;
  end if;
 end if;
 if balance_value<cost then raise exception 'Insufficient points'; end if;
 if cost>0 then
  update reward_accounts set balance=balance-cost where user_id=uid;
  insert into reward_events(user_id,event_key,kind,points) values(uid,'zoo:'||p_request::text,'purchase',-cost);
 end if;
 insert into zoo_commands(user_id,request_id,payload,pet_id) values(uid,p_request,payload_value,result_id);
 return result_id;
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
 perform sync_zoo_food(p_pet);
 perform 1 from zoo_pets where id=p_pet and user_id=uid for update;
 if not found then raise exception 'Pet not found'; end if;
 if not exists(select 1 from zoo_furnishings where pet_id=p_pet and item=p_item) then
  if now()>=zoo_shelter_deadline(p_pet) then raise exception 'Pet is in shelter'; end if;
  cost:=case p_item when 'house' then 40 when 'feeder' then 25 else 15 end;
  if funds<cost then raise exception 'Insufficient points'; end if;
  insert into zoo_furnishings(pet_id,item) values(p_pet,p_item);
  if p_item='feeder' then
   -- Activate previously stored food today, never retroactively.
   update zoo_pets set food_stock=food_stock-1,last_fed_at=now()
   where id=p_pet and food_stock>0 and now()>=last_fed_at+interval '3 days';
  end if;
  update reward_accounts set balance=balance-cost where user_id=uid;
  insert into reward_events(user_id,event_key,kind,points) values(uid,'zoo:'||p_request::text,'purchase',-cost);
 end if;
 insert into zoo_commands(user_id,request_id,payload,pet_id) values(uid,p_request,payload_value,p_pet);
 return p_pet;
end $$;
revoke all on function public.sync_zoo_food(uuid),public.zoo_shelter_deadline(uuid) from public,anon,authenticated;
revoke all on function public.buy_zoo_food(uuid,uuid,integer),public.get_zoo(),public.zoo_action(uuid,text,uuid,text,text),public.buy_zoo_furnishing(uuid,uuid,text) from public,anon;
grant execute on function public.buy_zoo_food(uuid,uuid,integer),public.get_zoo(),public.zoo_action(uuid,text,uuid,text,text),public.buy_zoo_furnishing(uuid,uuid,text) to authenticated;
commit;
