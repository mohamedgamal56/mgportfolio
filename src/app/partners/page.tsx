import type { Metadata } from 'next';
import React from 'react';
import { PartnersClient } from '@/components/offers/partners-client';
import { SEED_SETTINGS } from '@/data/seed-data';
import { getPortfolioBundle } from '@/lib/portfolio-service';
import { buildOgMetadata } from '@/lib/seo';

export const revalidate = 300;

const PAGE_TITLE = 'B2B Production Partner — Mansoura & Delta | Mohamed Gamal Pro';
const PAGE_DESCRIPTION =
  'ذراعك الإنتاجي الكامل على الأرض في المنصورة والدلتا لتحويل الـ Ad Angles إلى Ad Creatives سينمائية جاهزة للإطلاق.';

export const metadata: Metadata = {
  title: {
    absolute: PAGE_TITLE,
  },
  description: PAGE_DESCRIPTION,
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
    },
  },
  ...buildOgMetadata({
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    path: '/partners',
    imageUrl: '/images/hero-portrait.webp',
    alt: 'Mohamed Gamal Pro — B2B Production Partner',
    siteName: 'Mohamed Gamal Pro',
  }),
};

export default async function PartnersPage() {
  const { settings } = await getPortfolioBundle();
  const showreelYoutubeId =
    settings.showreel_youtube_id || SEED_SETTINGS.showreel_youtube_id || 'u46_YdxD7vY';

  return <PartnersClient showreelYoutubeId={showreelYoutubeId} />;
}
