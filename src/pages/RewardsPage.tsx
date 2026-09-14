import { getZooCopy } from '@/shared/i18n/zoo';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { useAppLanguage } from '@/app/providers/LanguageProvider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { buyBadge,getRewards,setRewardProfile,type Rewards } from '@/entities/rewards/api';
import { getRewardsCopy } from '@/shared/i18n/rewards';
export function RewardsPage(){
 const {language,t}=useAppLanguage();const copy=getRewardsCopy(language);
 const [data,setData]=useState<Rewards|null>(null);const [alias,setAlias]=useState('');const [listed,setListed]=useState(false);const [busy,setBusy]=useState(false);const [error,setError]=useState('');
 useEffect(()=>{let active=true;getRewards().then(result=>{if(active){setData(result);setAlias(result.alias);setListed(result.listed);}}).catch(()=>{if(active)setError(t.errors.loadData);});return()=>{active=false;};},[t.errors.loadData]);
 async function change(action:()=>Promise<void>){if(busy)return;setBusy(true);setError('');try{await action();setData(await getRewards());}catch{setError(t.errors.saveProgress);}finally{setBusy(false);}}
 return <main className="mx-auto w-full max-w-2xl space-y-5 px-4 py-5"><Link to="/app" className="text-sm text-brand">← {t.common.back}</Link><h1 className="text-2xl font-bold">{copy.title}</h1>{error&&<p role="alert" className="text-destructive">{error}</p>}{!data&&!error&&<p>{t.common.loading}</p>}{data&&<>
 <section className="rounded-2xl border border-brand/20 bg-brand/5 p-5"><p className="text-sm">{copy.points}</p><p className="text-4xl font-bold text-brand">{data.balance} <span className="text-2xl">{data.badge}</span></p><p className="mt-3 text-xs leading-5 text-muted-foreground">{copy.rules}</p></section>
 <Link to="/app/zoo" className="flex min-h-14 items-center justify-between rounded-2xl border border-green-600/20 bg-green-500/10 p-4 text-lg font-semibold text-green-800 dark:text-green-200">{getZooCopy(language).title}<span>→</span></Link>
 <section className="space-y-3"><h2 className="text-lg font-semibold">{copy.shop}</h2>{([['🌱',30],['⭐',60],['🏆',100]] as const).map(([badge,cost])=><div key={badge} className="flex items-center justify-between rounded-xl border p-3"><span className="text-3xl">{badge}</span><Button type="button" variant="outline" aria-pressed={data.badge===badge} disabled={busy||data.badge===badge||(!data.owned.includes(badge)&&data.balance<cost)} onClick={()=>void change(()=>buyBadge(badge))}>{data.owned.includes(badge)?copy.use:`${copy.buy} · ${cost}`}</Button></div>)}</section>
 <form className="space-y-3 rounded-xl border p-4" onSubmit={event=>{event.preventDefault();void change(()=>setRewardProfile(alias,listed));}}><label className="block text-sm">{copy.alias}<Input value={alias} maxLength={32} minLength={listed?3:undefined} required={listed} onChange={event=>setAlias(event.target.value)} disabled={busy}/></label><label className="flex min-h-11 items-center gap-3 text-sm"><input type="checkbox" checked={listed} onChange={event=>setListed(event.target.checked)} disabled={busy}/>{copy.join}</label><Button disabled={busy}>{copy.save}</Button></form>
 <section><h2 className="mb-3 text-lg font-semibold">{copy.ranking}</h2><ol className="space-y-2">{data.leaders.map((item,index)=><li key={index} className="flex items-center gap-3 rounded-xl border p-3"><span className="text-muted-foreground">{index+1}</span><span className="min-w-0 flex-1 break-words">{item.badge} {item.alias}</span><strong>{item.words}</strong></li>)}</ol></section>
 </>}</main>;
}
