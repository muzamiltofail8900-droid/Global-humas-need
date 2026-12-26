-- WORLDHUB global commerce catalogue metadata.
-- Existing listings remain valid and receive safe defaults.
alter table public.listings
  add column if not exists listing_type text not null default 'product',
  add column if not exists country text not null default '',
  add column if not exists price_amount numeric(12,2),
  add column if not exists currency text not null default 'USD',
  add column if not exists website_url text;

alter table public.listings
  add constraint listings_listing_type_check
    check (listing_type in ('product','service','business')),
  add constraint listings_country_length_check
    check (char_length(country) <= 80),
  add constraint listings_price_nonnegative_check
    check (price_amount is null or price_amount >= 0),
  add constraint listings_currency_format_check
    check (currency ~ '^[A-Z]{3}$'),
  add constraint listings_website_https_check
    check (website_url is null or website_url ~* '^https://');

create index if not exists listings_public_catalog_idx
  on public.listings (status, created_at desc);
create index if not exists listings_category_idx
  on public.listings (category);
