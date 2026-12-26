-- Cache the admin JWT claim once per statement for commerce inquiry RLS checks.
alter policy "Only platform admins can read commerce inquiries"
on public.commerce_inquiries
using (((select auth.jwt() as jwt) -> 'app_metadata'::text ->> 'role'::text) = 'admin'::text);

alter policy "Only platform admins can update commerce inquiry status"
on public.commerce_inquiries
using (((select auth.jwt() as jwt) -> 'app_metadata'::text ->> 'role'::text) = 'admin'::text)
with check (((select auth.jwt() as jwt) -> 'app_metadata'::text ->> 'role'::text) = 'admin'::text);
