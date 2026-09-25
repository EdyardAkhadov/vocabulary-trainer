import {getCareCopy} from '@/shared/i18n/sanctuary-care';
import {useCallback,useEffect,useRef,useState} from 'react';
import {Link,useParams} from 'react-router';
import {Coins,Heart,Leaf,Home,Sparkles} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';
import {useAppLanguage} from '@/app/providers/LanguageProvider';
import {getZoo,zooAction,buyFurnishing,buyFood,type Furnishing,type Zoo,type ZooAction,type Pet} from '@/entities/zoo/api';
import {AnimalIllustration} from '@/entities/zoo/AnimalIllustration';
import {getHabitatCopy} from '@/shared/i18n/habitats';
import {getZooCopy} from '@/shared/i18n/zoo';
import {getRewardsCopy} from '@/shared/i18n/rewards';

export function ZooPage(){
 const {petId}=useParams();const {language,t}=useAppLanguage();const care=getCareCopy(language);const habitat=getHabitatCopy(language);const copy=getZooCopy(language);const rewards=getRewardsCopy(language);
 const [data,setData]=useState<Zoo|null>(null);const [busy,setBusy]=useState(false);const [error,setError]=useState('');
 const lock=useRef(false);const requestSequence=useRef(0);const pending=useRef<{key:string;id:string}|null>(null);
 const invalidateRequests=useCallback(()=>{requestSequence.current++;},[]);
 const refresh=useCallback(async()=>{const sequence=++requestSequence.current;const next=await getZoo();if(sequence===requestSequence.current)setData(next);},[]);
 useEffect(()=>{let active=true;const update=()=>{if(document.visibilityState==='hidden')return;void refresh().catch(()=>{if(active)setError(t.errors.loadData);});};update();const timer=window.setInterval(update,60000);window.addEventListener('focus',update);document.addEventListener('visibilitychange',update);return()=>{active=false;invalidateRequests();clearInterval(timer);window.removeEventListener('focus',update);document.removeEventListener('visibilitychange',update);};},[refresh,invalidateRequests,t.errors.loadData]);
 async function act(action:ZooAction|{p_action:'furnishing';p_pet:string;p_item:Furnishing}|{p_action:'food';p_pet:string;p_quantity:number}){
  if(lock.current)return false;lock.current=true;setBusy(true);setError('');
  const key=JSON.stringify(action);
  if(pending.current?.key!==key)pending.current={key,id:crypto.randomUUID()};
  try{if(action.p_action==='furnishing')await buyFurnishing(pending.current.id,action.p_pet,action.p_item);else if(action.p_action==='food')await buyFood(pending.current.id,action.p_pet,action.p_quantity);else await zooAction(pending.current.id,action);await refresh();pending.current=null;return true;}
  catch{setError(t.errors.saveProgress);return false;}
  finally{lock.current=false;setBusy(false);}
 }
 const date=(value:string)=>new Date(value).toLocaleString(language,{dateStyle:'medium',timeStyle:'short'});
 const selected=data?.pets.find(pet=>pet.id===petId);
 if(petId)return <main className="mx-auto w-full max-w-3xl space-y-4 px-4 py-5">
  <header className="flex items-center justify-between gap-3"><Link to="/app/zoo" className="min-h-11 content-center text-sm text-brand">← {copy.title}</Link><Link to="/app/rewards" className="flex items-center gap-2 rounded-full bg-amber-100/50 px-4 py-3 font-semibold"><Coins className="size-4"/>{data?.balance??'—'}</Link></header>
  {error&&<div role="alert" className="rounded-xl border border-destructive/30 p-3"><p>{error}</p><Button variant="ghost" onClick={()=>{setError('');void refresh().catch(()=>setError(t.errors.loadData));}}>{t.test.tryAgain}</Button></div>}
  {!data&&!error&&<p>{t.common.loading}</p>}
  {data&&!selected&&<p>{habitat.missing}</p>}
  {selected&&data&&<>
   <div><p className="text-xs text-muted-foreground">{care.corner}</p><h1 className="text-xl font-bold">{habitat.habitats[selected.art]}</h1></div>
   <PetCard key={selected.id} pet={selected} balance={data.balance} busy={busy} act={act} now={data.server_time} detail/>
   <section className="space-y-3 rounded-2xl border border-green-600/20 bg-green-500/5 p-4">
    <div className="flex items-center justify-between gap-3"><h2 className="font-semibold">{care.stock}</h2><span className="text-sm tabular-nums">{selected.food_stock} / 100 · {care.portions}</span></div>
    {selected.status==='shelter'?<p className="text-sm text-muted-foreground">{care.shelterFirst}</p>:selected.furnishings?.includes('feeder')?<p className="text-sm text-muted-foreground">{selected.food_stock>0?`${care.foodUntil} ${date(selected.food_until)}`:care.feederEmpty}</p>:null}
    <div className="grid grid-cols-3 gap-2">{[1,3,10].map(quantity=><Button key={quantity} variant="outline" className="h-auto min-h-14 flex-col gap-1 px-1 py-2" disabled={busy||selected.status==='shelter'||selected.food_stock+quantity>100||data.balance<quantity*5} onClick={()=>void act({p_action:'food',p_pet:selected.id,p_quantity:quantity})}><span>+{quantity}</span><span className="text-xs text-muted-foreground">{new Intl.NumberFormat(language,{style:'unit',unit:'day',unitDisplay:'long'}).format(quantity*3)}</span><span className="flex items-center gap-1 text-xs"><Coins className="size-3"/>{quantity*5}</span></Button>)}</div>
   </section>
   <section className="space-y-3"><h2 className="text-lg font-semibold">{habitat.shop}</h2>
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">{(['house','feeder','toy'] as const).map(item=>{const cost={house:40,feeder:25,toy:15}[item];const owned=selected.furnishings?.includes(item);return <div key={item} className="flex items-center justify-between gap-3 rounded-xl border bg-card p-3 sm:flex-col sm:items-stretch"><div><span className="font-medium">{habitat[item]}</span>{item!=='toy'&&<p className="mt-1 text-xs leading-5 text-muted-foreground">{item==='house'?care.houseEffect:care.feederEffect}</p>}</div><Button variant="outline" className="min-h-11" disabled={busy||owned||selected.status==='shelter'||data.balance<cost} onClick={()=>void act({p_action:'furnishing',p_pet:selected.id,p_item:item})}>{owned?'✓ '+habitat.owned:rewards.buy+' · '+cost}</Button></div>;})}</div>
   </section><p className="text-xs leading-5 text-muted-foreground">{copy.rules}</p>
  </>}
 </main>;
 return <main className="mx-auto w-full max-w-4xl space-y-6 px-4 py-5 sm:px-6">
  <header className="flex items-center justify-between gap-3"><Link to="/app/rewards" className="text-sm text-brand">← {rewards.title}</Link><Link to="/app/rewards" className="flex min-h-11 items-center gap-2 rounded-full border border-amber-400/40 bg-amber-100/40 px-4 font-semibold"><Coins className="size-4 text-amber-700"/>{data?.balance??'—'}</Link></header>
  <div><p className="mb-1 flex items-center gap-2 text-sm font-medium text-green-700"><Leaf className="size-4"/>MovaNua</p><h1 className="text-3xl font-bold tracking-tight">{copy.title}</h1></div>
  {error&&<div role="alert" className="rounded-xl border border-destructive/30 p-3 text-sm"><p>{error}</p><Button variant="ghost" onClick={()=>{setError('');void refresh().catch(()=>setError(t.errors.loadData));}}>{t.test.tryAgain}</Button></div>}
  {!data&&!error&&<p>{t.common.loading}</p>}
  {data&&<>
   <section><h2 className="mb-3 text-lg font-semibold">{copy.collection} · {data.pets.length}</h2>{data.pets.length===0?<div className="rounded-2xl border border-dashed border-green-500/30 bg-green-500/5 p-6 text-center"><p>{copy.empty}</p></div>:<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{data.pets.map(pet=><PetCard key={pet.id} pet={pet} balance={data.balance} busy={busy} act={act} now={data.server_time}/>)}</div>}</section>
   <section><h2 className="mb-3 text-lg font-semibold">{copy.market}</h2><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{data.catalog.map(item=><section key={item.id} className={`overflow-hidden rounded-2xl border bg-card ${item.ends_at?'border-violet-400/50':'border-border'}`}>
    <AnimalIllustration art={item.art}/><div className="space-y-3 p-4"><div className="flex items-center justify-between gap-2"><h3 className="text-lg font-semibold">{copy.animals[item.art]}</h3><span className="flex items-center gap-1 text-sm font-semibold"><Coins className="size-4"/>{item.price}</span></div>
    {item.ends_at&&<p className="text-xs leading-5 text-violet-700 dark:text-violet-300"><Sparkles className="mr-1 inline size-3"/>{copy.month}<br/>{copy.until} {date(item.ends_at)}</p>}
    {data.pets.some(pet=>pet.art===item.art)?<div className="space-y-2"><p className="text-sm font-medium text-green-700 dark:text-green-300">✓ {copy.owned}</p><Link className="flex min-h-11 items-center justify-center rounded-xl border border-brand/20 text-sm font-medium text-brand" to={`/app/zoo/${data.pets.find(pet=>pet.art===item.art)!.id}`}>{habitat.visit} →</Link></div>:<Purchase species={item.id} cost={item.price} balance={data.balance} busy={busy} act={act}/>}
   </div></section>)}</div></section>
   <aside className="rounded-xl bg-muted/50 p-4 text-xs leading-5 text-muted-foreground">{copy.rules}</aside>
  </>}
 </main>;
}
type ActionProps={busy:boolean;balance:number;act:(action:ZooAction)=>Promise<boolean>};
function Purchase({species,cost,balance,busy,act}:ActionProps&{species:string;cost:number}){
 const {language}=useAppLanguage();const copy=getZooCopy(language);const [name,setName]=useState('');
 return <form className="space-y-2" onSubmit={event=>{event.preventDefault();void act({p_action:'buy',p_species:species,p_name:name.trim()}).then(ok=>{if(ok)setName('');});}}><label className="block text-xs text-muted-foreground">{copy.name}<Input value={name} maxLength={32} required disabled={busy} onChange={event=>setName(event.target.value)} className="mt-1"/></label><Button type="submit" className="min-h-11 w-full" disabled={busy||balance<cost||!name.trim()}>{getRewardsCopy(language).buy} · {cost}</Button></form>;
}
function PetCard({pet,balance,busy,act,now,detail=false}:ActionProps&{pet:Pet;now:string;detail?:boolean}){
 const {language,t}=useAppLanguage();const copy=getZooCopy(language);const [editing,setEditing]=useState(false);const [name,setName]=useState(pet.name);
 const care=getCareCopy(language);const shelter=pet.status==='shelter';const hungry=pet.status==='hungry';
 const hours=Math.max(1,Math.ceil((new Date(hungry?pet.shelter_at:pet.fed_until).getTime()-new Date(now).getTime())/3600000));
 const remaining=new Intl.NumberFormat(language,{style:'unit',unit:hours>=24?'day':'hour',unitDisplay:'long'}).format(hours>=24?Math.ceil(hours/24):hours);
 return <article className="overflow-hidden rounded-2xl border bg-card">
  {detail?<AnimalIllustration art={pet.art} status={pet.status} furnishings={pet.furnishings}/>:<Link to={`/app/zoo/${pet.id}`} aria-label={`${getHabitatCopy(language).visit}: ${pet.name}`} className="block transition hover:brightness-105 focus-visible:outline-2 focus-visible:outline-blue-500"><AnimalIllustration art={pet.art} status={pet.status} furnishings={pet.furnishings}/></Link>}<div className="space-y-3 p-4">
   <div><h3 className="break-words text-xl font-bold">{detail?pet.name:<Link to={`/app/zoo/${pet.id}`}>{pet.name}</Link>}</h3><p className="text-xs text-muted-foreground">{copy.animals[pet.art]}</p></div>
   {!detail&&<Link to={`/app/zoo/${pet.id}`} className="block min-h-11 content-center text-sm font-medium text-brand">{getHabitatCopy(language).visit} →</Link>}
   <p className={`flex items-center gap-2 text-sm ${shelter?'text-muted-foreground':hungry?'text-amber-700 dark:text-amber-300':'text-green-700 dark:text-green-300'}`}>{shelter?<Home className="size-4"/>:<Heart className="size-4"/>}{copy[pet.status]}</p>
   {!shelter&&<p className="text-xs text-muted-foreground">{hungry?copy.shelter:copy.happy} · {remaining} · {copy.until} {new Date(hungry?pet.shelter_at:pet.fed_until).toLocaleString(language,{dateStyle:'medium',timeStyle:'short'})}</p>}
   <Button type="button" variant="outline" className="min-h-11 w-full border-green-600/20 bg-green-500/5" disabled={busy||(!shelter&&!hungry)||balance<(shelter?10:pet.food_stock>0?0:5)} onClick={()=>void act({p_action:shelter?'rescue':'feed',p_pet:pet.id})}>{shelter?`${copy.rescue} · 10`:pet.food_stock>0?care.fromStock:`${copy.feed} · 5`}</Button>
   {editing?<form className="space-y-2" onSubmit={event=>{event.preventDefault();void act({p_action:'rename',p_pet:pet.id,p_name:name.trim()}).then(ok=>{if(ok)setEditing(false);});}}><Input aria-label={copy.name} value={name} onChange={event=>setName(event.target.value)} maxLength={32} required disabled={busy}/><div className="flex gap-2"><Button disabled={busy||!name.trim()} type="submit">{getRewardsCopy(language).save}</Button><Button type="button" variant="ghost" disabled={busy} onClick={()=>setEditing(false)}>{t.common.cancel}</Button></div></form>:<Button type="button" variant="ghost" className="w-full text-xs" disabled={busy} onClick={()=>{setName(pet.name);setEditing(true);}}>{copy.rename}</Button>}
  </div>
 </article>;
}
