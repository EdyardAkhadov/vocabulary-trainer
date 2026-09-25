import {Select,SelectContent,SelectItem,SelectTrigger,SelectValue} from '@/components/ui/select';
import {useEffect,useMemo,useRef,useState} from 'react';
import {Link,useSearchParams} from 'react-router';
import {useAppLanguage} from '@/app/providers/LanguageProvider';
import {getLanguagePairs,type LanguagePair} from '@/entities/language-pair/api';
import {getLanguages,type Language} from '@/entities/language/api';
import {getPairLanguageName} from '@/entities/language-pair/display';
import {getLearningDictionaryKey} from '@/entities/dictionary/api';
import {getTreeCopy} from '@/shared/i18n/knowledge-tree';
import {loadTree} from '@/features/knowledge-tree/api';
import {stageIndex,stages,type Leaf} from '@/features/knowledge-tree/model';
import {TreeCanvas,type TreeHandle} from '@/features/knowledge-tree/TreeCanvas';
import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';
export function KnowledgeTreePage(){
 const {language,t}=useAppLanguage();const copy=getTreeCopy(language);const [params,setParams]=useSearchParams();const key=params.get('language');
 const [boot,setBoot]=useState<{pairs:LanguagePair[];languages:Language[]}|null>(null);const [data,setData]=useState<{key:string;value:Awaited<ReturnType<typeof loadTree>>}|null>(null);const [error,setError]=useState('');const [revision,setRevision]=useState(0);
 const [query,setQuery]=useState('');const [topic,setTopic]=useState('');const [selectedKey,setSelectedKey]=useState<string|null>(null);const [list,setList]=useState(false);const [page,setPage]=useState(0);const canvas=useRef<TreeHandle>(null);
 useEffect(()=>{let live=true;Promise.all([getLanguagePairs(),getLanguages()]).then(([pairs,languages])=>{if(live)setBoot({pairs,languages});}).catch(()=>{if(live)setError(t.errors.loadData);});return()=>{live=false;};},[revision,t.errors.loadData]);
 const families=useMemo(()=>{const result=new Map<string,LanguagePair[]>();for(const pair of boot?.pairs??[]){const k=getLearningDictionaryKey(pair);result.set(k,[...(result.get(k)??[]),pair]);}return result;},[boot]);
 const activeKey=key??families.keys().next().value??'';
 useEffect(()=>{if(!boot||!activeKey)return;const abort=new AbortController();loadTree(families.get(activeKey)??[],abort.signal).then(value=>{if(!abort.signal.aborted){setData({key:activeKey,value});setError('');}}).catch(()=>{if(!abort.signal.aborted)setError(t.errors.loadData);});return()=>abort.abort();},[boot,activeKey,families,t.errors.loadData]);
 const tree=data?.key===activeKey?data.value:null;
 const filtered=useMemo(()=>{const q=query.trim().toLocaleLowerCase();return (tree?.leaves??[]).filter(l=>(!topic||l.topics.some(t=>t.id===topic))&&(!q||[l.word,l.meaning,...l.entries.map(w=>w.target_text)].some(s=>s.toLocaleLowerCase().includes(q))));},[tree,query,topic]);
 const matches=useMemo(()=>new Set(filtered.map(l=>l.key)),[filtered]);const selected=tree?.leaves.find(l=>l.key===selectedKey);
 function pick(leaf:Leaf){setSelectedKey(leaf.key);canvas.current?.focus(leaf);setList(false);}
 const name=(pair:LanguagePair)=>getPairLanguageName(pair,'source',boot?.languages??[],language,t.languagePairs.language1);
 return <main className="mx-auto flex h-[calc(100dvh-8rem-env(safe-area-inset-top)-env(safe-area-inset-bottom))] min-h-96 w-full max-w-5xl flex-col gap-2 px-3 py-3 sm:h-[calc(100dvh-8.5rem-env(safe-area-inset-top)-env(safe-area-inset-bottom))] md:h-[calc(100dvh-4rem)] sm:px-6">
  <header className="flex items-center justify-between gap-2"><h1 className="text-lg font-bold">{copy.title}</h1><Link className="text-sm text-brand" to={`/app/dictionary${activeKey?'?language='+encodeURIComponent(activeKey):''}`}>{t.vocabulary.dictionary} →</Link></header>
  {error&&<div role="alert" className="text-sm text-destructive">{error}<Button variant="ghost" onClick={()=>{setError('');setRevision(v=>v+1);}}>{t.test.tryAgain}</Button></div>}
  {!boot&&!error&&<p>{t.common.loading}</p>}
  {boot&&families.size===0&&<Link to="/app/library" className="rounded-xl border p-4">{t.vocabulary.noDictionaries} →</Link>}
  {boot&&families.size>0&&<>
   <div className="grid grid-cols-2 gap-2">
    <Select items={[...families].map(([k,pairs])=>({value:k,label:name(pairs[0])}))} value={activeKey} onValueChange={value=>{if(!value)return;setParams({language:value});setSelectedKey(null);setTopic('');setQuery('');setPage(0);setList(false);}}><SelectTrigger aria-label={t.languagePairs.language1} className="min-h-11 w-full min-w-0"><SelectValue/></SelectTrigger><SelectContent>{[...families].map(([k,pairs])=><SelectItem key={k} value={k}>{name(pairs[0])}</SelectItem>)}</SelectContent></Select>
    <Select items={[{value:'all',label:copy.all},...(tree?.topics??[]).map(t=>({value:t.id,label:t.name}))]} value={topic||'all'} onValueChange={value=>{setTopic(value==='all'?'':value??'');setPage(0);setSelectedKey(null);}}><SelectTrigger aria-label={copy.all} className="min-h-11 w-full min-w-0"><SelectValue/></SelectTrigger><SelectContent><SelectItem value="all">{copy.all}</SelectItem>{tree?.topics.map(t=><SelectItem key={t.id} value={t.id}><span className="size-2 shrink-0 rounded-full" style={{background:t.color}}/>{t.name}</SelectItem>)}</SelectContent></Select>
   </div>
   <div className="flex gap-2"><Input aria-label={copy.search} placeholder={copy.search} value={query} onChange={e=>{setQuery(e.target.value);setPage(0);setList(true);setSelectedKey(null);}}/><Button variant="outline" onClick={()=>{setList(v=>!v);setSelectedKey(null);}}>{copy.words}</Button></div>
   {!tree&&!error&&<p aria-live="polite">{t.common.loading}</p>}
   {tree&&<>
    <div className="flex flex-wrap items-center justify-between gap-1 text-xs text-muted-foreground"><span>{copy.stages[stageIndex(tree.leaves.length)]} · {tree.leaves.length} {copy.words}</span><span>{filtered.length} / {tree.leaves.length}{stages[stageIndex(tree.leaves.length)+1]?` · ${tree.leaves.length} → ${stages[stageIndex(tree.leaves.length)+1]}`:''}</span></div>
    <div className="relative min-h-40 flex-1 overflow-hidden rounded-2xl border">
     <TreeCanvas key={activeKey} ref={canvas} leaves={tree.leaves} fresh={tree.fresh} matches={matches} selected={selectedKey} label={`${copy.title}. ${copy.hint}`} onSelect={pick}/>
     <div className="absolute left-2 top-2 flex gap-1"><Button variant="outline" className="min-h-11 bg-background" aria-label={copy.zoomIn} onClick={()=>canvas.current?.zoom(1.6)}>+</Button><Button variant="outline" className="min-h-11 bg-background" aria-label={copy.zoomOut} onClick={()=>canvas.current?.zoom(1/1.6)}>−</Button><Button variant="outline" className="min-h-11 bg-background" onClick={()=>{canvas.current?.reset();setSelectedKey(null);setList(false);}}>{copy.reset}</Button></div>
     {tree.leaves.length===0&&<p className="absolute inset-x-4 bottom-6 rounded-xl bg-background/90 p-3 text-center text-sm">{copy.empty}<Link to="/app/quick-add" className="mt-2 block text-brand">+ {t.vocabulary.quickAdd}</Link></p>}
     {list&&<section aria-label={copy.words} className="absolute inset-x-2 bottom-2 max-h-[55%] overflow-auto rounded-xl border bg-background p-3 shadow-lg">
      <div className="flex items-center justify-between"><span className="text-xs">{filtered.length} {copy.words}</span><Button variant="ghost" onClick={()=>setList(false)}>{t.common.cancel}</Button></div>
      {filtered.slice(page*8,page*8+8).map(l=><button key={l.key} className="flex min-h-11 w-full items-center gap-2 border-b py-2 text-start text-sm" onClick={()=>pick(l)}><span className="size-3 shrink-0 rounded-full" style={{background:l.topics[0].color}}/><span className="min-w-0 break-words">{l.word} — {l.entries[0].target_text}{l.learned?' ✓':''}</span></button>)}
      <div className="mt-2 flex justify-between"><Button variant="outline" disabled={page===0} onClick={()=>setPage(p=>p-1)}>{copy.previous}</Button><Button variant="outline" disabled={(page+1)*8>=filtered.length} onClick={()=>setPage(p=>p+1)}>{copy.next}</Button></div>
     </section>}
     {selected&&!list&&<section aria-live="polite" className="absolute inset-x-2 bottom-2 max-h-[45%] overflow-auto rounded-xl border bg-background p-3 shadow-lg">
      <div className="flex items-start justify-between gap-2"><h2 className="break-words text-lg font-bold">{selected.word}{selected.learned?' ✓':''}</h2><Button variant="ghost" onClick={()=>setSelectedKey(null)}>{t.common.cancel}</Button></div>
      {selected.entries.map(entry=><Link key={entry.id} className="flex min-h-11 flex-wrap items-center justify-between gap-2 border-b py-2 text-sm" to={`/app/word/${entry.id}`}><span className="break-words">{entry.target_text}</span><span className="text-brand">{copy.open} →</span></Link>)}
      <div className="mt-2 flex flex-wrap gap-2">{selected.topics.map(t=><span key={t.id} className="flex items-center gap-1 text-xs"><span className="size-2 rounded-full" style={{background:t.color}}/>{t.name}</span>)}</div>
      {selected.meaning&&<p className="mt-2 text-xs text-muted-foreground">{selected.meaning}</p>}
     </section>}
    </div><p className="text-[11px] text-muted-foreground">{copy.hint}</p>
   </>}
  </>}
 </main>;
}
