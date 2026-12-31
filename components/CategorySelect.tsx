'use client';

import { useEffect, useMemo, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';

type Cat = { id: number; name: string; slug: string };

// Used until the live list loads. IDs must match the categories table.
const FALLBACK: Cat[] = [
  { id: 1, name: 'Housing & Rentals', slug: 'housing' },
  { id: 2, name: 'Jobs & Gigs', slug: 'jobs' },
  { id: 3, name: 'Cars & Trucks', slug: 'cars' },
  { id: 4, name: 'Electronics', slug: 'electronics' },
  { id: 5, name: 'Furniture & Appliances', slug: 'furniture' },
  { id: 6, name: 'Tickets & Events', slug: 'tickets' },
  { id: 7, name: 'Free & Giveaway', slug: 'free' },
  { id: 8, name: 'Pets', slug: 'pets' },
  { id: 9, name: 'Community', slug: 'community' },
  { id: 10, name: 'Services', slug: 'services' },
];

export default function CategorySelect({
  value,
  onChange,
}: {
  value: number | '';
  onChange: (v: number | '') => void;
}) {
  const [cats, setCats] = useState<Cat[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  const options = useMemo(() => {
    if (cats && cats.length) return cats;
    return FALLBACK;
  }, [cats]);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        setLoading(true);
        setErr(null);

        const { data, error } = await supabase
          .from('categories')
          .select('id,name,slug')
          .order('name', { ascending: true });

        if (error) throw error;

        if (!cancelled) {
          setCats((data ?? []) as Cat[]);
        }
      } catch (e: any) {
        if (!cancelled) {
          setErr(e?.message ?? 'Failed to load categories');
          setCats(null); // fallback list will be used
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="space-y-1">
      <select
        className="border rounded p-3 w-full bg-black text-white border-slate-700"
        value={value === '' ? '' : String(value)}
        onChange={(e) => {
          const v = e.target.value;
          onChange(v === '' ? '' : Number(v));
        }}
        // IMPORTANT: don’t disable the select, or you can’t recover
        disabled={false}
      >
        <option value="">
          {loading ? 'Loading…' : 'Choose a category'}
        </option>

        {options.map((c) => (
          <option key={c.id} value={String(c.id)}>
            {c.name}
          </option>
        ))}
      </select>

      {err && (
        <div className="text-xs text-amber-400">
          Could not refresh categories. Showing the standard list.
        </div>
      )}
    </div>
  );
}
