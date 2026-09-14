import { supabase } from '@/lib/supabase';
export type AnimalArt = 'panda'|'tiger'|'elephant'|'red-panda'|'fox'|'penguin';
export type Furnishing = 'house'|'feeder'|'toy';
export type Pet = { id:string;species:string;art:AnimalArt;furnishings?:Furnishing[];name:string;created_at:string;last_fed_at:string;fed_until:string;shelter_at:string;status:'happy'|'hungry'|'shelter' };
export type Zoo = {balance:number;pets:Pet[];catalog:{id:string;art:AnimalArt;price:number;ends_at:string|null}[];server_time:string};
export type ZooAction = {p_action:'buy'|'feed'|'rescue'|'rename';p_pet?:string;p_species?:string;p_name?:string};
export async function getZoo():Promise<Zoo>{const {data,error}=await supabase.rpc('get_zoo');if(error)throw error;return data;}
export async function zooAction(request:string,action:ZooAction){const {data,error}=await supabase.rpc('zoo_action',{p_request:request,...action});if(error)throw error;return data as string;}

export async function buyFurnishing(request:string,pet:string,item:Furnishing){const {error}=await supabase.rpc('buy_zoo_furnishing',{p_request:request,p_pet:pet,p_item:item});if(error)throw error;}
