import { supabase } from '@/lib/supabase';
import type { Furnishing, Zoo, ZooAction } from '../../shared/sanctuary/model';
export type { AnimalArt, Furnishing, Pet, Zoo, ZooAction } from '../../shared/sanctuary/model';
export async function getZoo():Promise<Zoo>{const {data,error}=await supabase.rpc('get_zoo');if(error)throw error;return data;}
export async function zooAction(request:string,action:ZooAction){const {data,error}=await supabase.rpc('zoo_action',{p_request:request,...action});if(error)throw error;return data as string;}

export async function buyFurnishing(request:string,pet:string,item:Furnishing){const {error}=await supabase.rpc('buy_zoo_furnishing',{p_request:request,p_pet:pet,p_item:item});if(error)throw error;}

export async function buyFood(request:string,pet:string,quantity:number){const {error}=await supabase.rpc('buy_zoo_food',{p_request:request,p_pet:pet,p_quantity:quantity});if(error)throw error;}
