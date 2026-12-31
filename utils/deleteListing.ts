import { supabase } from '@/lib/supabaseClient';

/** Deletes one of the user's own listings and its uploaded photos. */
export async function deleteListing(userId: string, listingId: string): Promise<boolean> {
  const bucket = supabase.storage.from('listing-images');
  const folder = `${userId}/${listingId}`;

  // Photos go first: once the listing is gone, nothing points to them.
  const { data: files, error: listErr } = await bucket.list(folder, { limit: 100 });
  if (listErr) {
    console.error('Listing photos could not be read:', listErr);
    return false;
  }
  if (files.length) {
    const { error } = await bucket.remove(files.map((f) => `${folder}/${f.name}`));
    if (error) {
      console.error('Listing photos could not be deleted:', error);
      return false;
    }
  }

  // Database rules skip rows the user does not own, so check one was deleted.
  const { data, error } = await supabase
    .from('listings').delete().eq('id', listingId).eq('user_id', userId).select('id');
  if (error) console.error('Listing could not be deleted:', error);
  return !error && data.length === 1;
}
