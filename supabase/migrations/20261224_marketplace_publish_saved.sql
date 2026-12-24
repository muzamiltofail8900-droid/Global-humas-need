-- WORLDHUB marketplace publishing and saved-listing support
create unique index if not exists saved_items_user_listing_uidx
  on public.saved_items(user_id, listing_id);

drop policy if exists "Users can publish own draft listings" on public.listings;
create policy "Users can publish own draft listings"
  on public.listings for update to authenticated
  using (owner_id = auth.uid() and status = 'draft')
  with check (owner_id = auth.uid() and status = 'active');

create index if not exists listings_public_created_idx
  on public.listings(status, created_at desc);
create index if not exists listings_owner_created_idx
  on public.listings(owner_id, created_at desc);

-- Prevent duplicate saves while preserving per-user row-level security.

do $$ begin
  if not exists (select 1 from pg_constraint where conname='listings_owner_id_fkey' and conrelid='public.listings'::regclass) then
    alter table public.listings add constraint listings_owner_id_fkey foreign key (owner_id) references auth.users(id) on delete cascade;
  end if;
  if not exists (select 1 from pg_constraint where conname='saved_items_user_id_fkey' and conrelid='public.saved_items'::regclass) then
    alter table public.saved_items add constraint saved_items_user_id_fkey foreign key (user_id) references auth.users(id) on delete cascade;
  end if;
  if not exists (select 1 from pg_constraint where conname='saved_items_listing_id_fkey' and conrelid='public.saved_items'::regclass) then
    alter table public.saved_items add constraint saved_items_listing_id_fkey foreign key (listing_id) references public.listings(id) on delete cascade;
  end if;
  if not exists (select 1 from pg_constraint where conname='reports_reporter_id_fkey' and conrelid='public.reports'::regclass) then
    alter table public.reports add constraint reports_reporter_id_fkey foreign key (reporter_id) references auth.users(id) on delete cascade;
  end if;
  if not exists (select 1 from pg_constraint where conname='reports_listing_id_fkey' and conrelid='public.reports'::regclass) then
    alter table public.reports add constraint reports_listing_id_fkey foreign key (listing_id) references public.listings(id) on delete cascade;
  end if;
  if not exists (select 1 from pg_constraint where conname='profiles_id_fkey' and conrelid='public.profiles'::regclass) then
    alter table public.profiles add constraint profiles_id_fkey foreign key (id) references auth.users(id) on delete cascade;
  end if;
end $$;