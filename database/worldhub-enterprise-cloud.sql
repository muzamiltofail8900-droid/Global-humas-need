-- WORLDHUB Enterprise OS cloud backup schema
-- Run against the existing WORLDHUB Supabase project.
create table if not exists public.worldhub_enterprise_backups (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  record_key text not null default 'enterprise-v1' check (record_key = 'enterprise-v1'),
  payload jsonb not null default '{}'::jsonb check (jsonb_typeof(payload) = 'object'),
  updated_at timestamptz not null default now(),
  constraint worldhub_enterprise_backups_user_record_key unique (user_id, record_key)
);
alter table public.worldhub_enterprise_backups enable row level security;
grant select, insert, update, delete on public.worldhub_enterprise_backups to authenticated;
drop policy if exists "Users read own Enterprise OS backup" on public.worldhub_enterprise_backups;
create policy "Users read own Enterprise OS backup" on public.worldhub_enterprise_backups for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Users create own Enterprise OS backup" on public.worldhub_enterprise_backups;
create policy "Users create own Enterprise OS backup" on public.worldhub_enterprise_backups for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "Users update own Enterprise OS backup" on public.worldhub_enterprise_backups;
create policy "Users update own Enterprise OS backup" on public.worldhub_enterprise_backups for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists "Users delete own Enterprise OS backup" on public.worldhub_enterprise_backups;
create policy "Users delete own Enterprise OS backup" on public.worldhub_enterprise_backups for delete to authenticated using ((select auth.uid()) = user_id);
do $$
begin
  if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='worldhub_enterprise_backups') then
    alter publication supabase_realtime add table public.worldhub_enterprise_backups;
  end if;
end $$;
