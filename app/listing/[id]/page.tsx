// app/listing/[id]/page.tsx

import { notFound } from 'next/navigation';
import { getSupabaseServer } from '@/lib/supabaseServer';
import FavoriteButton from '@/components/FavoriteButton';
import MessageButton from '@/components/MessageButton';
import Carousel from '@/components/Carousel';
import AiNegotiator from '@/components/AiNegotiator';
import LocalTime from '@/components/LocalTime';

// Very lightweight UUID test: 8-4-4-4-12 hex
function looksLikeUuid(v: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    v
  );
}

type PageParams = {
  id: string;
};

export default async function ListingDetail({
  params,
}: {
  params: Promise<PageParams>;
}) {
  const { id } = await params;

  // -------- DEMO LISTINGS --------
  const isDemo = id.startsWith('demo-');

  if (isDemo) {
    const demo = getDemoListing(id);
    if (!demo) notFound();
    const images = demo.images.map((url: string) => ({ url }));

    return (
      <div className="w-full">
        <section className="w-full">
          <Carousel images={images} alt={demo.title} />
        </section>

        <div className="max-w-6xl mx-auto px-4 mt-4 flex items-center justify-between gap-3">
          <h1 className="text-2xl md:text-4xl font-semibold">
            {demo.title}
          </h1>

          <div className="hidden md:block">
            <FavoriteButton listingId={demo.id} />
          </div>
        </div>

        <section className="max-w-6xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="space-y-2">
              <h2 className="text-lg font-semibold">Description</h2>

              <p className="whitespace-pre-wrap text-slate-300">
                {demo.description}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div className="rounded-xl border p-3">
                <div className="text-slate-500">Category</div>
                <div className="font-medium">{demo.category}</div>
              </div>

              <div className="rounded-xl border p-3">
                <div className="text-slate-500">Condition</div>
                <div className="font-medium">{demo.condition}</div>
              </div>

              <div className="rounded-xl border p-3">
                <div className="text-slate-500">Posted</div>
                <div className="font-medium">
                  <LocalTime iso={demo.created_at} />
                </div>
              </div>

              <div className="rounded-xl border p-3">
                <div className="text-slate-500">Location</div>
                <div className="font-medium">
                  {demo.city}
                  {demo.state ? `, ${demo.state}` : ''}
                </div>
              </div>
            </div>

            <div className="rounded-xl border p-4 bg-amber-50">
              <div className="font-semibold mb-1 text-slate-900">
                Safety tips
              </div>

              <ul className="list-disc pl-5 text-sm text-slate-800 space-y-1">
                <li>Meet in a public place and bring a friend.</li>
                <li>Inspect the item carefully before paying.</li>
                <li>
                  Use in-app chat; avoid sharing contact info early.
                </li>
              </ul>
            </div>
          </div>

          <aside className="lg:col-span-1">
            <div className="rounded-2xl border p-4 space-y-4 sticky top-24">
              <div className="flex items-center justify-between">
                <div className="text-3xl font-semibold">
                  {demo.price == null ? '—' : `$${demo.price}`}
                </div>

                <div className="md:hidden">
                  <FavoriteButton listingId={demo.id} />
                </div>
              </div>

              <div className="text-sm text-slate-400">
                {demo.city}
                {demo.state ? `, ${demo.state}` : ''} •{' '}
                <LocalTime iso={demo.created_at} dateOnly />
              </div>

              <AiNegotiator
                title={demo.title}
                price={demo.price}
                sellerName="Demo Seller"
              />

              <div className="rounded-lg border p-3 text-sm bg-slate-50 text-slate-900">
                <div className="font-medium mb-1">
                  Contact Seller (demo)
                </div>

                <p className="text-slate-700">
                  This is a sample listing, so messages here are not
                  delivered to anyone.
                </p>
              </div>

              {typeof demo.latitude === 'number' &&
                typeof demo.longitude === 'number' && (
                  <div className="text-xs text-slate-500">
                    Approx. coords: {demo.latitude}, {demo.longitude}
                  </div>
                )}
            </div>
          </aside>
        </section>
      </div>
    );
  }

  // -------- REAL LISTINGS --------
  if (!looksLikeUuid(id)) notFound();

  const supabase = await getSupabaseServer();

  const { data: listing, error: listingErr } = await supabase
    .from('listings')
    .select(
      'id,user_id,title,description,price,city,state,condition,latitude,longitude,category_id,created_at'
    )
    .eq('id', id)
    .maybeSingle();

  if (listingErr) {
    console.error('[Listing] Failed to load:', listingErr.message);
    throw new Error('Failed to load listing');
  }

  if (!listing) notFound();

  const { data: media } = await supabase
    .from('listing_media')
    .select('url,position,created_at')
    .eq('listing_id', listing.id)
    .order('position', { ascending: true });

  const images = (media as { url: string }[]) ?? [];

  let catName = '—';

  if (listing.category_id != null) {
    const { data: cat } = await supabase
      .from('categories')
      .select('name')
      .eq('id', listing.category_id)
      .maybeSingle();

    if (cat?.name) {
      catName = cat.name as string;
    }
  }

  return (
    <div className="w-full">
      <section className="w-full">
        <Carousel images={images} alt={listing.title} />
      </section>

      <div className="max-w-6xl mx-auto px-4 mt-4 flex items-center justify-between gap-3">
        <h1 className="text-2xl md:text-4xl font-semibold">
          {listing.title}
        </h1>

        <div className="hidden md:block">
          <FavoriteButton listingId={listing.id} />
        </div>
      </div>

      <section className="max-w-6xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="space-y-2">
            <h2 className="text-lg font-semibold">
              Description
            </h2>

            <p className="whitespace-pre-wrap text-slate-300 leading-relaxed">
              {listing.description || '—'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <div className="rounded-xl border p-3">
              <div className="text-slate-500">Category</div>
              <div className="font-medium">{catName}</div>
            </div>

            <div className="rounded-xl border p-3">
              <div className="text-slate-500">Condition</div>
              <div className="font-medium">
                {listing.condition || '—'}
              </div>
            </div>

            <div className="rounded-xl border p-3">
              <div className="text-slate-500">Posted</div>

              <div className="font-medium">
                <LocalTime iso={listing.created_at} />
              </div>
            </div>

            <div className="rounded-xl border p-3">
              <div className="text-slate-500">Location</div>

              <div className="font-medium">
                {listing.city || '—'}
                {listing.state ? `, ${listing.state}` : ''}
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-amber-200 p-4 bg-amber-50">
            <div className="font-semibold mb-1 text-slate-900">
              Safety tips
            </div>

            <ul className="list-disc pl-5 text-sm text-slate-800 space-y-1">
              <li>Meet in a public place and bring a friend.</li>
              <li>
                Don&apos;t pay in advance; verify the item in person.
              </li>
              <li>
                Use the in-app chat; avoid sharing phone/email early.
              </li>
            </ul>
          </div>
        </div>

        <aside className="lg:col-span-1">
          <div className="rounded-2xl border p-4 space-y-4 sticky top-24">
            <div className="flex items-center justify-between">
              <div className="text-3xl font-semibold">
                {listing.price == null ? '—' : `$${listing.price}`}
              </div>

              <div className="md:hidden">
                <FavoriteButton listingId={listing.id} />
              </div>
            </div>

            <div className="text-sm text-slate-400">
              {listing.city || 'Chicagoland'}
              {listing.state ? `, ${listing.state}` : ''} •{' '}
              <LocalTime iso={listing.created_at} dateOnly />
            </div>

            <MessageButton
              listingId={listing.id}
              sellerId={listing.user_id}
            />

            {typeof listing.latitude === 'number' &&
              typeof listing.longitude === 'number' && (
                <div className="text-xs text-slate-500">
                  Approx. coords: {listing.latitude},{' '}
                  {listing.longitude}
                </div>
              )}
          </div>
        </aside>
      </section>
    </div>
  );
}

// Simple factory for legacy demo listings.
function getDemoListing(id: string) {
  const catalog: Record<string, any> = {
    'demo-1': {
      id: 'demo-1',
      title: 'Modern Sofa - Excellent Condition',
      description:
        'Three-seater modern sofa, smoke/pet-free home. Cushions recently steam-cleaned. Selling because we’re moving.',
      price: 450,
      city: 'Chicago',
      state: 'IL',
      condition: 'Like New',
      created_at: new Date().toISOString(),
      category: 'Furniture',
      images: [
        'https://picsum.photos/id/1060/1200/800',
        'https://picsum.photos/id/1067/1200/800',
      ],
      latitude: 41.8781,
      longitude: -87.6298,
    },
  };

  return catalog[id] ?? null;
}
