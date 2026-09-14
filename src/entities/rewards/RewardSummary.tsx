import { useEffect,useState } from 'react';
import { Link } from 'react-router';
import { useAppLanguage } from '@/app/providers/LanguageProvider';
import { getRewardsCopy } from '@/shared/i18n/rewards';
import { getRewards } from './api';
export function RewardSummary(){
 const {language}=useAppLanguage();const copy=getRewardsCopy(language);const [balance,setBalance]=useState<number|null>(null);
 useEffect(()=>{let active=true;getRewards().then(data=>{if(active)setBalance(data.balance);}).catch(()=>{});return()=>{active=false;};},[]);
 return <Link to="/app/rewards" className="mt-3 flex min-h-11 items-center justify-center gap-2 rounded-lg border border-brand/25 px-3 text-sm font-semibold text-brand">★ {copy.title}{balance!==null&&` · ${balance} ${copy.points}`}</Link>;
}
