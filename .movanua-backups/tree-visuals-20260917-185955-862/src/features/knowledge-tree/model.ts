export type TreeWord={id:string;topic_id:string;source_text:string;target_text:string;meaning:string|null;part_of_speech:string|null;created_at:string};
export type TreeTopic={id:string;name:string;color:string};
export type Leaf={key:string;word:string;meaning:string;entries:TreeWord[];topics:TreeTopic[];learned:boolean;x:number;y:number};
export const palette=['#3b82f6','#8b5cf6','#f43f5e','#f59e0b','#10b981','#06b6d4','#f97316','#d946ef'];
export const stages=[0,1,10,50,100,500,2000];
export const stageIndex=(count:number)=>stages.reduce((stage,value,index)=>count>=value?index:stage,0);
export function hash(value:string){let h=2166136261;for(const char of value){h^=char.codePointAt(0)!;h=Math.imul(h,16777619);}return h>>>0;}
const norm=(s:string)=>s.normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase();
// Keep homonyms distinct. Equal meaning + spelling + part of speech may share a leaf.
// When no definition exists, translation is the conservative fallback.
export function leafKey(word:TreeWord){return JSON.stringify([norm(word.source_text),norm(word.part_of_speech??''),norm(word.meaning||word.target_text)]);}
export function position(key:string){const angle=hash(key)/4294967296*Math.PI*2;const radius=Math.sqrt(hash('radius:'+key)/4294967296);return{x:500+Math.cos(angle)*radius*360,y:380+Math.sin(angle)*radius*270};}
export function makeLeaves(words:TreeWord[],topics:TreeTopic[],learned:Set<string>):Leaf[]{
 const lookup=new Map(topics.map(t=>[t.id,t]));const groups=new Map<string,Leaf>();
 for(const word of words){const topic=lookup.get(word.topic_id);if(!topic)continue;const key=leafKey(word);let leaf=groups.get(key);if(!leaf){leaf={key,word:word.source_text,meaning:word.meaning??'',entries:[],topics:[],learned:false,...position(key)};groups.set(key,leaf);}leaf.entries.push(word);if(!leaf.topics.some(t=>t.id===topic.id))leaf.topics.push(topic);}
 return [...groups.values()].map(leaf=>({...leaf,entries:leaf.entries.sort((a,b)=>a.id.localeCompare(b.id)),topics:leaf.topics.sort((a,b)=>a.id.localeCompare(b.id)),learned:leaf.entries.every(w=>learned.has(w.id))})).sort((a,b)=>a.key.localeCompare(b.key));
}
export function indexLeaves(leaves:Leaf[]){const grid=new Map<string,Leaf[]>();for(const leaf of leaves){const key=`${Math.floor(leaf.x/60)},${Math.floor(leaf.y/60)}`;const list=grid.get(key)??[];list.push(leaf);grid.set(key,list);}return grid;}
export function visibleLeaves(grid:Map<string,Leaf[]>,left:number,top:number,right:number,bottom:number){const result:Leaf[]=[];for(let x=Math.max(0,Math.floor(left/60));x<=Math.min(16,Math.floor(right/60));x++)for(let y=Math.max(0,Math.floor(top/60));y<=Math.min(16,Math.floor(bottom/60));y++)for(const leaf of grid.get(`${x},${y}`)??[])if(leaf.x>=left&&leaf.x<=right&&leaf.y>=top&&leaf.y<=bottom)result.push(leaf);return result;}
