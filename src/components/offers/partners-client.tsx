'use client';

import {
  Camera,
  Check,
  Clapperboard,
  ExternalLink,
  Layers,
  MessageCircle,
  Mic,
  MonitorPlay,
  Play,
  Sun,
  Zap,
} from 'lucide-react';
import Image from 'next/image';
import React, { useState } from 'react';
import { trackAnalyticsEvent } from '@/components/meta-pixel';
import { buildWhatsAppUrl } from '@/config/offers';
import { cn, getYouTubeThumbUrl } from '@/lib/utils';

const B2B_WHATSAPP_MESSAGE =
  'السلام عليكم أستاذ محمد جمال، أنا Media Buyer وشفت صفحة الشراكة وحابب ننسق للتعاون في تصوير وإنتاج Ad Creatives لعملاء في المنصورة والدلتا.';

const SHOWREEL_HIGHLIGHTS = [
  'تصوير ميداني كامل',
  'توجيه العميل أمام الكاميرا بسلاسة كاملة',
  'صياغة Hook قوي يناسب الـ Ads ويجذب العميل المستهدف',
  'تسليم سريع بما يتناسب مع المشروع',
];

const GEAR_STANDARDS = [
  {
    category: 'الكاميرا والعدسة',
    spec: 'Sony Full-Frame Mirrorless مع عدسة احترافية',
    isLtr: false,
    icon: Camera,
    accent: 'text-tealAccent border-tealAccent/35 bg-tealAccent/15',
  },
  {
    category: 'الإضاءة السينمائية',
    spec: 'Nanlite COB + Parabolic Softbox and more lighting tools',
    isLtr: true,
    icon: Sun,
    accent: 'text-amberAccent border-amberAccent/35 bg-amberAccent/15',
  },
  {
    category: 'الصوت الاحترافي',
    spec: 'Wireless Microphone System',
    isLtr: true,
    icon: Mic,
    accent: 'text-violetAccent border-violetAccent/35 bg-violetAccent/15',
  },
  {
    category: 'المونتاج وتصحيح الألوان',
    spec: 'Premiere Pro, DaVinci Resolve & After Effects',
    isLtr: true,
    icon: MonitorPlay,
    accent: 'text-tealAccent border-tealAccent/35 bg-tealAccent/15',
  },
];

export function PartnersClient({
  showreelYoutubeId,
}: {
  showreelYoutubeId: string;
}) {
  const [showreelPlaying, setShowreelPlaying] = useState(false);
  const b2bWhatsAppUrl = buildWhatsAppUrl(B2B_WHATSAPP_MESSAGE);
  const showreelThumb = getYouTubeThumbUrl(showreelYoutubeId);

  return (
    <div dir="rtl" lang="ar" className="font-arabic min-h-screen flex flex-col text-[#f5fbf9]">
      {/* Minimal Top Bar */}
      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#040908]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2.5 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-tealAccent/40 bg-tealAccent/10 font-latin text-sm font-black tracking-wider text-tealAccent">
              MG
            </div>
            <div>
              <span className="block font-latin text-sm font-bold text-white leading-tight">
                Mohamed Gamal Pro
              </span>
              <span className="block text-[10px] text-slate-400">
                Commercial Video Production
              </span>
            </div>
          </div>

          <span
            dir="ltr"
            className="inline-flex items-center gap-2 rounded-full border border-violetAccent/35 bg-gradient-to-r from-tealAccent/15 to-violetAccent/15 px-3.5 py-1 font-latin text-[11px] font-bold text-slate-100"
          >
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-tealAccent" />
            <span>B2B Production Partner — Mansoura &amp; Delta</span>
          </span>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden border-b border-white/10">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-96 bg-[radial-gradient(ellipse_at_top,rgba(32,216,189,0.16),transparent_65%)]" />

          <div className="relative z-10 mx-auto max-w-5xl px-4 py-12 text-center sm:px-6 sm:py-20">
            <span className="inline-flex items-center gap-2 rounded-full border border-tealAccent/30 bg-tealAccent/10 px-3.5 py-1 text-[11px] font-bold text-tealAccent backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full bg-tealAccent animate-pulse" />
              <span>شراكات إنتاج للوكالات والـ Media Buyers</span>
            </span>

            <h1 className="mx-auto mt-5 max-w-4xl text-3xl font-bold leading-[1.42] tracking-normal text-white sm:text-5xl sm:leading-[1.4] lg:text-6xl lg:leading-[1.35]">
              ذراعك الإنتاجي الكامل على الأرض في المنصورة والدلتا
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-sm leading-[1.85] tracking-normal text-slate-300 sm:text-lg sm:leading-[1.85]">
              أنت ركّز في الاستهداف والأرقام والـ Scaling، وسيبلي تحويل الـ Ad Angle
              بتاعتك لـ Ad Creatives سينمائية جاهزة للإطلاق — من أول توجيه العميل قدام
              الكاميرا لحد التسليم النهائي.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
              <a
                href={b2bWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackAnalyticsEvent('Contact', {
                    funnel: 'partners_b2b',
                    placement: 'hero',
                  })
                }
                className="inline-flex items-center justify-center gap-2.5 rounded-full bg-tealAccent px-7 py-3.5 text-sm font-extrabold text-obsidian shadow-[0_0_28px_rgba(32,216,189,0.35)] transition hover:scale-[1.02] hover:brightness-110"
              >
                <MessageCircle className="h-4 w-4" />
                <span>تواصل واتساب</span>
              </a>

              <a
                href="#showreel"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/15 bg-white/5 px-6 py-3.5 text-sm font-bold text-slate-200 backdrop-blur-md transition hover:border-tealAccent/60 hover:text-tealAccent"
              >
                <Play className="h-4 w-4 text-tealAccent" />
                <span>شاهد الـ Showreel</span>
              </a>
            </div>
          </div>
        </section>

        {/* Proof of Quality: Showreel Section */}
        <section id="showreel" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-18">
          <div className="glass-panel rounded-3xl p-5 sm:p-8 lg:p-10">
            <div className="grid items-center gap-8 lg:grid-cols-12">
              {/* 9:16 Showreel Facade / Inline Embed */}
              <div className="lg:col-span-5">
                <div className="relative mx-auto aspect-[9/16] w-full max-w-[320px] overflow-hidden rounded-2xl border border-tealAccent/35 bg-black shadow-[0_0_45px_-12px_rgba(32,216,189,0.3)]">
                  {showreelPlaying ? (
                    <iframe
                      src={`https://www.youtube-nocookie.com/embed/${showreelYoutubeId}?autoplay=1&rel=0&playsinline=1`}
                      title="Showreel — Mohamed Gamal Pro"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                      className="absolute inset-0 h-full w-full border-0"
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={() => setShowreelPlaying(true)}
                      aria-label="تشغيل الـ Showreel"
                      className="group relative block h-full w-full text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tealAccent"
                    >
                      <Image
                        src={showreelThumb}
                        alt="Showreel — Mohamed Gamal Pro"
                        fill
                        sizes="320px"
                        className="object-cover transition duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/35" />

                      <div className="absolute inset-x-3 top-3 flex items-center justify-between">
                        <span className="rounded-full border border-white/15 bg-black/60 px-2.5 py-0.5 font-latin text-[10px] font-bold uppercase tracking-wider text-slate-200 backdrop-blur-md">
                          9:16 SHOWREEL
                        </span>
                      </div>

                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="flex h-16 w-16 items-center justify-center rounded-full border border-tealAccent/60 bg-[#040908]/75 text-tealAccent shadow-[0_0_28px_rgba(32,216,189,0.4)] backdrop-blur-md transition duration-300 group-hover:scale-110 group-hover:bg-tealAccent group-hover:text-obsidian">
                          <Play className="h-7 w-7 fill-current ms-0.5" />
                        </span>
                      </div>

                      <div className="absolute inset-x-0 bottom-0 p-4">
                        <p className="font-latin text-xs font-bold text-tealAccent">
                          Mohamed Gamal Pro
                        </p>
                        <p className="mt-0.5 text-sm font-extrabold text-white">
                          شاهد الـ Showreel الكامل
                        </p>
                      </div>
                    </button>
                  )}
                </div>
              </div>

              {/* Authority Overview */}
              <div className="lg:col-span-7">
                <span className="font-latin text-[11px] font-bold uppercase tracking-[0.22em] text-tealAccent">
                  PROOF OF QUALITY
                </span>
                <h2 className="mt-2 text-2xl font-bold leading-[1.4] tracking-normal text-white sm:text-4xl sm:leading-[1.4]">
                  شاهد جودة التنفيذ على أرض الواقع
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
                  كواليتي صورة، إضاءة مضبوطة، وإيقاع مونتاج مبني على الـ Retention
                  والإقناع البيعي عشان الـ Ad Spend بتاعك يشتغل بأعلى كفاءة.
                </p>

                <ul className="mt-6 space-y-3">
                  {SHOWREEL_HIGHLIGHTS.map((point) => (
                    <li
                      key={point}
                      className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.02] px-4 py-3 text-sm font-semibold text-slate-100"
                    >
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-tealAccent/15 text-tealAccent">
                        <Check className="h-3.5 w-3.5" />
                      </span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* <!-- PHASE 2: AI Motion Graphics Showcase Video --> */}
          <div
            id="phase-2-ai-motion-showcase"
            data-phase="PHASE 2: AI Motion Graphics Showcase Video"
            className="hidden mt-6 glass-panel rounded-3xl p-6 sm:p-8"
            aria-hidden="true"
          >
            {/* Drop dedicated AI Motion Graphics explainer video player/embed here in Phase 2 */}
          </div>
        </section>

        {/* Why Media Buyers Partner With Me */}
        <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
          <div className="mb-8 text-center">
            <span className="font-latin text-[11px] font-bold uppercase tracking-[0.22em] text-tealAccent">
              PARTNERSHIP VALUE
            </span>
            <h2 className="mt-2 text-2xl font-bold leading-[1.4] tracking-normal text-white sm:text-4xl sm:leading-[1.4]">
              ليه تعتمد عليا كـ Media Buyer؟
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            <article className="glass-panel glass-card-teal rounded-2xl p-6 transition duration-300 hover:-translate-y-1">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-tealAccent/35 bg-tealAccent/15 text-tealAccent">
                <Clapperboard className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-lg font-bold leading-snug tracking-normal text-white">
                إنتاج تسليم مفتاح (Turnkey)
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                تنسيق مباشر مع العميل على الأرض، إدارة اللوكيشن، وتوجيهه خطوة بخطوة
                قدام الكاميرا عشان يطلع بثقة وطبيعية.
              </p>
            </article>

            <article className="glass-panel glass-card-violet rounded-2xl p-6 transition duration-300 hover:-translate-y-1">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-violetAccent/35 bg-violetAccent/15 text-violetAccent">
                <Layers className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-lg font-bold leading-snug tracking-normal text-white">
                جاهز للـ A/B Testing
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                تسليم كل إعلان أساسي مع{' '}
                <strong className="font-extrabold text-white">2 Hook Variations</strong>{' '}
                مختلفين لتقليل الـ Creative Fatigue وتحسين الـ CTR.
              </p>
            </article>

            <article className="glass-panel glass-card-amber rounded-2xl p-6 transition duration-300 hover:-translate-y-1">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-amberAccent/35 bg-amberAccent/15 text-amberAccent">
                <Zap className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-lg font-bold leading-snug tracking-normal text-white">
                سرعة تنفيذ وإنتاج بالذكاء الاصطناعي
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                تسليم سريع، مع إمكانية دمج الـ Motion Graphics والـ AI Visuals لرفع جودة
                الإعلان بأعلى كفاءة.
              </p>
            </article>
          </div>
        </section>

        {/* Production Gear & Standards */}
        <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
          <div className="mb-8 flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <span className="font-latin text-[11px] font-bold uppercase tracking-[0.22em] text-violetAccent">
                PRODUCTION STANDARDS
              </span>
              <h2 className="mt-1.5 text-2xl font-bold leading-[1.4] tracking-normal text-white sm:text-3xl sm:leading-[1.4]">
                المعدات المستخدمة (مع إمكانية إضافة معدات)
              </h2>
            </div>
            <p className="text-xs text-slate-400">
              تجهيز ثابت يضمن جودة سينمائية في كل موقع تصوير
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {GEAR_STANDARDS.map((gear) => {
              const Icon = gear.icon;
              return (
                <article
                  key={gear.category}
                  className="glass-panel rounded-2xl p-5 transition hover:border-tealAccent/40"
                >
                  <div className="flex items-start gap-4">
                    <div
                      className={cn(
                        'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border',
                        gear.accent
                      )}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold leading-snug tracking-normal text-white">
                        {gear.category}
                      </h3>
                      <p
                        dir={gear.isLtr ? 'ltr' : 'rtl'}
                        className={cn(
                          'mt-1.5 text-xs font-semibold leading-relaxed text-slate-300 sm:text-sm',
                          gear.isLtr ? 'font-latin text-start' : 'font-arabic'
                        )}
                      >
                        {gear.spec}
                      </p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Direct B2B CTA Card */}
        <section className="mx-auto max-w-5xl px-4 pt-6 pb-16 sm:px-6 sm:pb-20">
          <div className="glass-panel rounded-3xl border-tealAccent/35 bg-[radial-gradient(circle_at_top,rgba(32,216,189,0.14),transparent_65%)] p-8 text-center sm:p-12">
            <span className="inline-flex items-center rounded-full border border-tealAccent/35 bg-tealAccent/10 px-3.5 py-1 font-latin text-[11px] font-bold uppercase tracking-wider text-tealAccent">
              START A PARTNERSHIP
            </span>
            <h2 className="mx-auto mt-4 max-w-2xl text-2xl font-bold leading-[1.4] tracking-normal text-white sm:text-4xl sm:leading-[1.4]">
              جاهز نشيل عنك ملف الـ Creatives لعملائك في الدلتا؟
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-300">
              ابعتلي تفاصيل عملائك أو الـ Angles اللي شغال عليها ونظبط جدول تصوير
              وتسليم يناسب حملاتك.
            </p>
            <div className="mt-7 flex justify-center">
              <a
                href={b2bWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackAnalyticsEvent('Contact', {
                    funnel: 'partners_b2b',
                    placement: 'bottom_cta',
                  })
                }
                className="inline-flex items-center justify-center gap-2.5 rounded-full bg-tealAccent px-8 py-4 text-sm font-extrabold text-obsidian shadow-[0_0_30px_rgba(32,216,189,0.35)] transition hover:scale-[1.02] hover:brightness-110 sm:text-base"
              >
                <MessageCircle className="h-5 w-5" />
                <span>تواصل واتساب</span>
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* Minimal Isolated Footer */}
      <footer className="border-t border-white/10 bg-[#030706]/90 py-7">
        <div className="mx-auto max-w-6xl px-4 text-center sm:px-6">
          <p className="font-latin text-xs font-semibold text-slate-400">
            Mohamed Gamal Pro · B2B Production Partner — Mansoura &amp; Delta
          </p>
          <p className="mt-2 font-latin text-[11px] text-slate-500">
            © {new Date().getFullYear()} Mohamed Gamal Pro. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
