// app/sitemap.ts
import type { MetadataRoute } from 'next';
import { getSupabaseServer } from '@/lib/supabaseServer';
import { siteUrl } from '@/utils/siteUrl';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // ✅ await the client
  const supabase = await getSupabaseServer();

  // Pull latest 100 active listings
  const { data, error } = await supabase
    .from('listings')
    .select('id, created_at')
    .eq('status', 'active')
    .order('created_at', { ascending: false })
    .limit(100);

  // Always return at least core routes
  const baseEntries: MetadataRoute.Sitemap = [
    { url: `${siteUrl}/`, lastModified: new Date(), changeFrequency: 'weekly', priority: 1 },
    { url: `${siteUrl}/search`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.8 },
  ];

  if (error) console.error('[Sitemap] Failed to load listings:', error.message);
  if (error || !data) return baseEntries;

  const listingEntries: MetadataRoute.Sitemap = data.map((row) => ({
    url: `${siteUrl}/listing/${row.id}`,
    lastModified: new Date(row.created_at ?? Date.now()),
    changeFrequency: 'daily',
    priority: 0.6,
  }));

  return [...baseEntries, ...listingEntries];
}
