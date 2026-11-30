-- Canonical AI suggestions are shared between accounts. Only the Edge Function
-- may read or populate this table; personal word_entries remain independent.
create table public.word_enrichment_cache (
  cache_key text primary key check (cache_key ~ '^[0-9a-f]{64}$'),
  source_text text not null,
  source_language text not null,
  target_language text not null,
  suggestion jsonb not null check (
    jsonb_typeof(suggestion) = 'object'
    and suggestion ?& array['learningText','translation','senses','availableParts']
    and jsonb_typeof(suggestion->'learningText') = 'string'
    and jsonb_typeof(suggestion->'translation') = 'string'
    and jsonb_typeof(suggestion->'senses') = 'array'
    and jsonb_typeof(suggestion->'availableParts') = 'array'
    and length(trim(suggestion->>'translation')) > 0
  ),
  created_at timestamptz not null default now()
);

alter table public.word_enrichment_cache enable row level security;
revoke all on public.word_enrichment_cache from public, anon, authenticated, service_role;
grant select, insert on public.word_enrichment_cache to service_role;
