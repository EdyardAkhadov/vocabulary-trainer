begin;
-- Existing duplicate pets are deliberately preserved.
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
  select * into pet from zoo_pets where id=p_pet and user_id=uid for update;
  if not found then raise exception 'Pet not found'; end if;
  result_id:=pet.id;
  if p_action='rename' then update zoo_pets set name=trim(p_name) where id=pet.id;
  elsif p_action='feed' then
   if now()>=pet.last_fed_at+interval '14 days' then raise exception 'Pet is in shelter'; end if;
   if now()<pet.last_fed_at+interval '3 days' then raise exception 'Already fed'; end if;
   cost:=5;
   update zoo_pets set last_fed_at=now() where id=pet.id;
  else
   if now()<pet.last_fed_at+interval '14 days' then raise exception 'Pet is not in shelter'; end if;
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
revoke all on function public.zoo_action(uuid,text,uuid,text,text) from public,anon;
grant execute on function public.zoo_action(uuid,text,uuid,text,text) to authenticated;
commit;
