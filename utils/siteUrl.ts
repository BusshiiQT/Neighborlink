// Canonical origin for the sitemap, robots.txt and metadata.
const fallback =
  process.env.NODE_ENV === 'production'
    ? 'https://neighborlink-gules.vercel.app'
    : 'http://localhost:3000';

export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || fallback).replace(/\/+$/, '');
