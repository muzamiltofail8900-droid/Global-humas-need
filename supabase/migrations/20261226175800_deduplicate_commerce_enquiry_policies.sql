-- Remove duplicate permissive policy copies; retain the canonical participant policies.
drop policy if exists "Participants can read commerce enquiries" on public.commerce_enquiries;
drop policy if exists "Buyers can request active listings" on public.commerce_enquiries;
drop policy if exists "Sellers can update commerce enquiry status" on public.commerce_enquiries;
