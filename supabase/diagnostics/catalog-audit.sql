-- Read-only diagnostics. Run the whole file in Supabase SQL Editor as project owner.
-- No word text, names, emails, tokens or SQL query text is included in the output.
-- Approximate rows/counters depend on PostgreSQL statistics; zeros are not proof of no use.
begin read only;
set local statement_timeout='15s';
select jsonb_pretty(jsonb_build_object(
 'captured_at',now(),
 'database_bytes',pg_database_size(current_database()),
 'database_size',pg_size_pretty(pg_database_size(current_database())),
 'catalog_tables',coalesce((
  select jsonb_agg(jsonb_build_object(
   'table',s.relname,'estimated_rows',s.n_live_tup,'estimated_dead_rows',s.n_dead_tup,
   'total_bytes',pg_total_relation_size(s.relid),'indexes_bytes',pg_indexes_size(s.relid),
   'sequential_scans',s.seq_scan,'index_scans',s.idx_scan,
   'last_analyze',s.last_analyze,'last_autoanalyze',s.last_autoanalyze,
   'last_autovacuum',s.last_autovacuum
  ) order by s.relname)
  from pg_stat_user_tables s where s.schemaname='public' and s.relname like 'catalog\_%' escape '\'
 ),'[]'::jsonb),
 'largest_tables',coalesce((
  select jsonb_agg(to_jsonb(x)) from (
   select s.relname as table_name,s.n_live_tup as estimated_rows,
    pg_total_relation_size(s.relid) as total_bytes,pg_indexes_size(s.relid) as indexes_bytes
   from pg_stat_user_tables s where s.schemaname='public'
   order by pg_total_relation_size(s.relid) desc limit 10
  ) x
 ),'[]'::jsonb),
 'catalog_indexes',coalesce((
  select jsonb_agg(jsonb_build_object('table',s.relname,'index',s.indexrelname,
   'bytes',pg_relation_size(s.indexrelid),'scans',s.idx_scan,'valid',i.indisvalid
  ) order by s.relname,s.indexrelname)
  from pg_stat_user_indexes s join pg_index i on i.indexrelid=s.indexrelid
  where s.schemaname='public' and s.relname like 'catalog\_%' escape '\'
 ),'[]'::jsonb),
 'function_stats',coalesce((
  select jsonb_agg(jsonb_build_object('function',funcname,'calls',calls,'total_ms',total_time,'self_ms',self_time))
  from pg_stat_user_functions where schemaname='public' and funcname in
   ('search_catalog_words','list_catalog_translation_languages','list_catalog_packs','get_catalog_pack','import_catalog_pack','create_catalog_word')
 ),'[]'::jsonb),
 'track_functions',current_setting('track_functions'),
 'connections',coalesce((
  select jsonb_agg(to_jsonb(x)) from (
   select coalesce(state,'unknown') as state,count(*) as count
   from pg_stat_activity where datname=current_database() group by state
  ) x
 ),'[]'::jsonb),
 'stats_reset_at',(select stats_reset from pg_stat_database where datname=current_database())
)) as catalog_audit;
commit;
