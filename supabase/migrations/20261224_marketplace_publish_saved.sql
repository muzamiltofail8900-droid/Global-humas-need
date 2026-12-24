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
