-- Remove the redundant index; listings_public_created_idx already covers
-- (status, created_at DESC) and is retained as the canonical index.
drop index if exists public.listings_public_catalog_idx;
