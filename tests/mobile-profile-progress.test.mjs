import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { localDayBounds } from '../src/shared/study/day-bounds.ts';

test('profile totals include later pages and count a word reviewed in both modes once today', async () => {
  const today = new Date().toISOString();
  const rows = Array.from({length:401}, (_,i)=>({id:String(i).padStart(4,'0'),word_entry_id:String(i),
    last_answered_at:i===400?today:null,times_seen:i===400?3:0,times_correct:i===400?2:0,is_learned:i===0}));
  const supabase = {
    from(table) {
      let cursor='';
      const query = {select(){return this},eq(){return this},gte(){return this},lt(){return this},order(){return this},limit(){return this},abortSignal(){return this},
        gt(_,id){cursor=id;return this},then(resolve){
          if(table==='word_entries')return resolve({count:402});
          return resolve({data:table==='study_progress'?rows.filter(r=>r.id>cursor).slice(0,400):[{id:'1',word_entry_id:'400'},{id:'2',word_entry_id:'401'}]});
        }};
      return query;
    },
    rpc(){return {abortSignal(){return {data:{today:today.slice(0,10),days:[]}}}}}
  };
  const source=readFileSync(new URL('../mobile/src/lib/profile-progress.ts',import.meta.url),'utf8');
  const code=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
  const api={};
  new Function('require','exports',code)(id=>id==='./supabase'?{supabase}:{localDayBounds},api);
  const result=await api.loadProfileProgress('owner',new AbortController().signal);
  assert.deepEqual([result.words,result.learned,result.studied,result.accuracy,result.today],[402,1,1,67,2]);
});
