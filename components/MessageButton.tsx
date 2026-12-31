'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { useRouter } from 'next/navigation';
import { deleteListing } from '@/utils/deleteListing';

export default function MessageButton({
  listingId,
  sellerId,
}: {
  listingId: string;
  sellerId: string;
}) {
  const [loading, setLoading] = useState(false);
  const [isOwner, setIsOwner] = useState(false);
  const [failed, setFailed] = useState(false);
  const router = useRouter();

  useEffect(() => {
    let active = true;
    void supabase.auth.getUser().then(({ data }) => {
      if (active) setIsOwner(data.user?.id === sellerId);
    });
    return () => { active = false; };
  }, [sellerId]);

  async function startThread() {
    setLoading(true);
    setFailed(false);

    const { data: userData } = await supabase.auth.getUser();
    const me = userData.user;
    if (!me) {
      router.push('/login');
      return;
    }

    // Find existing thread
    const { data: existing } = await supabase
      .from('threads')
      .select('id')
      .eq('listing_id', listingId)
      .eq('buyer_id', me.id)
      .eq('seller_id', sellerId)
      .limit(1)
      .maybeSingle();

    let threadId = existing?.id;

    if (!threadId) {
      // Create new thread
      const { data, error } = await supabase
        .from('threads')
        .insert([
          { listing_id: listingId, buyer_id: me.id, seller_id: sellerId },
        ])
        .select('id')
        .single();

      if (error) {
        console.error(error);
        setFailed(true);
        setLoading(false);
        return;
      }
      threadId = data.id;
    }

    router.push(`/messages/${threadId}`);
  }

  async function remove() {
    if (!confirm('Delete this listing and its photos? This cannot be undone.')) return;
    setLoading(true);
    setFailed(false);
    if (await deleteListing(sellerId, listingId)) {
      window.location.replace('/my-listings');
      return;
    }
    setFailed(true);
    setLoading(false);
  }

  if (isOwner) {
    return (
      <div className="space-y-2">
        <a href="/my-listings" className="block w-full rounded-lg border border-slate-600 py-2 text-center hover:bg-slate-900">
          This is your listing
        </a>
        <button
          onClick={remove}
          disabled={loading}
          className="w-full rounded-lg border border-red-400/60 py-2 text-red-400 hover:bg-slate-900 disabled:opacity-50"
        >
          {loading ? 'Deleting…' : 'Delete listing'}
        </button>
        {failed && (
          <p role="alert" className="text-sm text-red-400">
            Could not delete this listing. Please try again.
          </p>
        )}
      </div>
    );
  }

  return (
    <>
    <button
      onClick={startThread}
      disabled={loading}
      className="w-full rounded-lg bg-white text-black font-medium py-2 hover:bg-slate-200 transition disabled:opacity-50"
    >
      {loading ? 'Opening…' : 'Message seller'}
    </button>
    {failed && (
      <p role="alert" className="mt-2 text-sm text-red-400">
        Could not open the conversation. Please try again.
      </p>
    )}
    </>
  );
}
