import type { Metadata } from 'next';
import React from 'react';
import { MansouraOfferClient } from '@/components/offers/mansoura-offer-client';
import { buildOgMetadata } from '@/lib/seo';

const PAGE_TITLE = 'عرض خاص — المنصورة فقط | Mohamed Gamal Pro';
const PAGE_DESCRIPTION =
  'عرض بداية لـ 5 أماكن فقط في المنصورة: 3 فيديوهات Reels بالأفكار، والتصوير السينمائي، والإضاءة، والمونتاج بـ 1,000 جنيه فقط.';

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
    path: '/mansoura',
    imageUrl: '/images/hero-portrait.webp',
    alt: 'Mohamed Gamal Pro — عرض خاص المنصورة',
    siteName: 'Mohamed Gamal Pro',
  }),
};

export default function MansouraOfferPage() {
  return <MansouraOfferClient />;
}
