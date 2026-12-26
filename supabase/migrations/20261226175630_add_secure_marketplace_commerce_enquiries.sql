-- Secure quote-request workflow for the WORLDHUB marketplace.
-- Buyers can create requests only for active listings. Only the buyer and seller
-- can read a request; only the seller can update its status.
drop table if exists public.listing_inquiries;
create table if not exists public.commerce_enquiries (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings(id) on delete cascade,
  buyer_id uuid not null references auth.users(id) on delete cascade,
  seller_id uuid not null references auth.users(id) on delete cascade,
  message text not null check (char_length(btrim(message)) between 5 and 1500),
  status text not null default 'new' check (status in ('new','responded','closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint commerce_enquiries_distinct_parties check (buyer_id <> seller_id)
);
create index if not exists commerce_enquiries_seller_status_created_idx
  on public.commerce_enquiries (seller_id, status, created_at desc);
create index if not exists commerce_enquiries_buyer_created_idx
  on public.commerce_enquiries (buyer_id, created_at desc);
alter table public.commerce_enquiries enable row level security;
revoke all on public.commerce_enquiries from anon, authenticated;
grant select, insert on public.commerce_enquiries to authenticated;
grant update (status, updated_at) on public.commerce_enquiries to authenticated;
drop policy if exists "Participants can read commerce enquiries" on public.commerce_enquiries;
create policy "Participants can read commerce enquiries"
  on public.commerce_enquiries for select to authenticated
  using (buyer_id = (select auth.uid()) or seller_id = (select auth.uid()));
drop policy if exists "Buyers can request active listings" on public.commerce_enquiries;
create policy "Buyers can request active listings"
  on public.commerce_enquiries for insert to authenticated
  with check (
    buyer_id = (select auth.uid())
    and exists (
      select 1 from public.listings l
      where l.id = listing_id
        and l.owner_id = seller_id
        and l.status = 'active'
    )
  );
drop policy if exists "Sellers can update commerce enquiry status" on public.commerce_enquiries;
create policy "Sellers can update commerce enquiry status"
  on public.commerce_enquiries for update to authenticated
  using (seller_id = (select auth.uid()))
  with check (seller_id = (select auth.uid()));
