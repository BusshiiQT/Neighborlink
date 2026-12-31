-- 1. Every account needs a profile: listings, favorites, threads and saved
--    searches all reference it, and nothing was creating it.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id) values (new.id) on conflict (id) do nothing;
  return new;
end;
$$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

insert into public.profiles (id)
select id from auth.users
on conflict (id) do nothing;

-- 2. Users may edit only harmless profile fields, not role, plan, credits,
--    rating or verification flags.
revoke insert, update on public.profiles from anon, authenticated;
grant insert (id, display_name, city, state) on public.profiles to authenticated;
grant update (display_name, city, state) on public.profiles to authenticated;
revoke execute on function public.set_plan(text, integer) from public, anon, authenticated;

-- 3. Messages, reports and verifications must be sent as yourself.
alter policy "Thread members insert messages" on public.messages
  with check (
    sender_id = auth.uid()
    and exists (
      select 1 from public.threads t
      where t.id = messages.thread_id
        and auth.uid() in (t.buyer_id, t.seller_id)
    )
  );
alter policy "Anyone can insert report" on public.reports
  with check (reporter_id = auth.uid() and status = 'open');
alter policy "User can insert own verification" on public.verifications
  with check (user_id = auth.uid() and status = 'pending');

-- 4. A conversation must be with the listing's real seller.
alter policy "Buyer can create thread" on public.threads
  with check (
    buyer_id = auth.uid()
    and seller_id <> auth.uid()
    and exists (
      select 1 from public.listings l
      where l.id = threads.listing_id and l.user_id = threads.seller_id
    )
  );

-- 5. Uploads: images only, 10 MB each, into the uploader's own folder.
update storage.buckets
set file_size_limit = 10485760,
    allowed_mime_types = array['image/jpeg','image/png','image/webp','image/avif','image/gif','image/heic','image/heif']
where id = 'listing-images';
alter policy "Auth upload to listing-images" on storage.objects
  with check (
    bucket_id = 'listing-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- 6. Live chat updates: the page subscribes, but the table was not published.
alter publication supabase_realtime add table public.messages;
