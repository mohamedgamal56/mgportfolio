'use client';

import {
  Calendar,
  CheckCircle2,
  Clapperboard,
  Clock,
  ExternalLink,
  MapPin,
  MessageCircle,
  Play,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import Image from 'next/image';
import React, { useEffect, useState } from 'react';
import { trackAnalyticsEvent } from '@/components/meta-pixel';
import {
  OFFER_YOUTUBE_ID,
  REMAINING_SPOTS,
  TOTAL_SPOTS,
  buildWhatsAppUrl,
} from '@/config/offers';
import { cn, getYouTubeThumbUrl } from '@/lib/utils';

const SPECIALTY_OPTIONS = [
  'دكتور / عيادة',
  'محامي / مكتب محاماة',
  'صاحب مكتب / شركة',
  'أخرى',
] as const;

const TIME_SLOTS = [
  'صباحاً (11 ص - 3 م)',
  'مساءً (4 م - 9 م)',
] as const;

const OFFER_TERMS = [
  {
    title: 'جلسة تصوير واحدة',
    description: 'مدة الجلسة ساعتين كحد أقصى.',
    icon: Clock,
    accent: 'teal' as const,
  },
  {
    title: 'لوكيشن واحد',
    description: 'التصوير داخل عيادتك أو مكتبك بالمنصورة.',
    icon: MapPin,
    accent: 'teal' as const,
  },
  {
    title: '3 فيديوهات Reels',
    description: 'مدة الفيديو الواحد من 30 إلى 60 ثانية (المدة الأفضل للتفاعل والمنصات).',
    icon: Clapperboard,
    accent: 'violet' as const,
  },
  {
    title: 'المونتاج والتعديلات',
    description: 'مونتاج وتصحيح ألوان احترافي + تعديل واحد مجاني في المونتاج.',
    icon: SlidersHorizontal,
    accent: 'violet' as const,
  },
  {
    title: 'تأكيد الميعاد والتنقلات',
    description:
      'يتم تحويل 300 جنيه (مواصلات وتنقلات) قبل موعد التصوير، وتُخصم من إجمالي العرض (الباقي 700 جنيه عند التسليم).',
    icon: ShieldCheck,
    accent: 'amber' as const,
    fullWidth: true,
  },
];

function getLocalTodayIso(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatDateForMessage(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function MansouraOfferClient() {
  const [videoPlaying, setVideoPlaying] = useState(false);
  const offerVideoThumb = getYouTubeThumbUrl(OFFER_YOUTUBE_ID);

  const [fullName, setFullName] = useState('');
  const [specialty, setSpecialty] = useState<string>(SPECIALTY_OPTIONS[0]);
  const [todayIso, setTodayIso] = useState('');
  const [shootDate, setShootDate] = useState('');
  const [timeSlot, setTimeSlot] = useState<string>(TIME_SLOTS[0]);
  const [errors, setErrors] = useState<{ fullName?: string; shootDate?: string }>({});
  const [generatedWaUrl, setGeneratedWaUrl] = useState<string | null>(null);

  useEffect(() => {
    setTodayIso(getLocalTodayIso());
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = fullName.trim();
    const minDate = todayIso || getLocalTodayIso();
    const nextErrors: { fullName?: string; shootDate?: string } = {};

    if (trimmedName.length < 2) {
      nextErrors.fullName = 'يرجى إدخال الاسم الكامل بشكل صحيح.';
    }

    if (!shootDate) {
      nextErrors.shootDate = 'يرجى اختيار اليوم المناسب للتصوير.';
    } else if (shootDate < minDate) {
      nextErrors.shootDate = 'يرجى اختيار تاريخ من اليوم أو الأيام القادمة.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    const formattedDate = formatDateForMessage(shootDate);
    const whatsappMessage = [
      'السلام عليكم أستاذ محمد جمال،',
      'حابب أحجز في عرض الـ 3 ريلز بالمنصورة.',
      `- الاسم: ${trimmedName}`,
      `- المجال: ${specialty}`,
      `- الميعاد المناسب: ${formattedDate} — ${timeSlot}`,
      'وموافق على تفاصيل وشروط العرض.',
    ].join('\n');

    const waUrl = buildWhatsAppUrl(whatsappMessage);
    setGeneratedWaUrl(waUrl);

    trackAnalyticsEvent('Lead', {
      funnel: 'mansoura_offer',
      specialty,
    });

    const opened = window.open(waUrl, '_blank', 'noopener,noreferrer');
    if (!opened) {
      window.location.href = waUrl;
    }
  };

  const fallbackInquiryUrl = buildWhatsAppUrl(
    'السلام عليكم أستاذ محمد جمال، عندي استفسار بخصوص عرض المنصورة.'
  );

  return (
    <div dir="rtl" lang="ar" className="font-arabic min-h-screen flex flex-col text-[#f5fbf9]">
      {/* Minimal Conversion-Focused Header */}
      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#040908]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2.5 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-tealAccent/40 bg-tealAccent/10 font-latin text-sm font-black tracking-wider text-tealAccent">
              MG
            </div>
            <div>
              <span className="block font-latin text-sm font-bold text-white leading-tight">
                Mohamed Gamal Pro
              </span>
              <span className="block text-[10px] text-slate-400">
                إنتاج فيديو احترافي
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-full border border-tealAccent/30 bg-tealAccent/10 px-3 py-1 text-[11px] font-bold text-tealAccent">
              عرض خاص — المنصورة فقط
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amberAccent/40 bg-amberAccent/15 px-3 py-1 text-[11px] font-bold text-amberAccent">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-amberAccent animate-pulse" />
              <span>
                متبقي {REMAINING_SPOTS} أماكن فقط من أصل {TOTAL_SPOTS}
              </span>
            </span>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero + 9:16 Video Showcase */}
        <section className="relative overflow-hidden border-b border-white/10">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-[radial-gradient(ellipse_at_top,rgba(32,216,189,0.16),transparent_68%)]" />

          <div className="relative z-10 mx-auto max-w-4xl px-4 pt-8 pb-12 text-center sm:px-6 sm:pt-12 sm:pb-16">
            <h1 className="mx-auto max-w-3xl text-3xl font-black leading-[1.25] text-white sm:text-5xl">
              محتوى فيديو احترافي يليق بمكانتك — من جوه عيادتك أو مكتبك
            </h1>

            <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-lg">
              عرض بداية لـ {TOTAL_SPOTS} أماكن فقط في المنصورة: 3 فيديوهات Reels بالأفكار،
              والتصوير السينمائي، والإضاءة، والمونتاج بـ{' '}
              <span className="font-extrabold text-tealAccent">1,000 جنيه فقط</span>{' '}
              عشان تشوف النتيجة بعينك قبل أي باقة شهرية.
            </p>

            {/* Centered 9:16 YouTube Facade Video Container */}
            <div
              className="glass-panel mx-auto mt-8 rounded-[28px] border-tealAccent/35 p-2.5 shadow-[0_0_50px_-12px_rgba(32,216,189,0.28)]"
              style={{ width: 'min(100%, 340px, calc(72vh * 9 / 16))' }}
            >
              <div className="relative aspect-[9/16] w-full overflow-hidden rounded-[20px] bg-black">
                {videoPlaying ? (
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${OFFER_YOUTUBE_ID}?autoplay=1&rel=0&playsinline=1`}
                    title="عرض المنصورة — Mohamed Gamal Pro"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    className="absolute inset-0 h-full w-full border-0"
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => setVideoPlaying(true)}
                    aria-label="تشغيل الفيديو التعريفي للعرض"
                    className="group relative block h-full w-full text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tealAccent"
                  >
                    <Image
                      src={offerVideoThumb}
                      alt="فيديو شرح عرض المنصورة — Mohamed Gamal Pro"
                      fill
                      sizes="340px"
                      className="object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/35" />

                    <div className="absolute inset-x-3 top-3 flex items-center justify-between">
                      <span className="rounded-full border border-white/15 bg-black/60 px-2.5 py-0.5 font-latin text-[10px] font-bold uppercase tracking-wider text-slate-200 backdrop-blur-md">
                        9:16 REEL
                      </span>
                    </div>

                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="flex h-16 w-16 items-center justify-center rounded-full border border-tealAccent/60 bg-[#040908]/75 text-tealAccent shadow-[0_0_28px_rgba(32,216,189,0.4)] backdrop-blur-md transition duration-300 group-hover:scale-110 group-hover:bg-tealAccent group-hover:text-obsidian">
                        <Play className="h-7 w-7 fill-current ms-0.5" />
                      </span>
                      <span className="mt-3 rounded-full border border-white/15 bg-black/60 px-3 py-1 text-[11px] font-bold text-slate-200 backdrop-blur-md">
                        اضغط لمشاهدة تفاصيل العرض
                      </span>
                    </div>
                  </button>
                )}
              </div>
            </div>

            <div className="mt-7 flex justify-center">
              <a
                href="#book-offer"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-tealAccent px-7 py-3.5 text-sm font-extrabold text-obsidian shadow-[0_0_28px_rgba(32,216,189,0.35)] transition hover:scale-[1.02] hover:brightness-110"
              >
                <Calendar className="h-4 w-4" />
                <span>احجز مكانك الآن</span>
              </a>
            </div>
          </div>
        </section>

        {/* Clear Terms & Agreement Section */}
        <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
          <div className="mb-8 text-center">
            <span className="text-[11px] font-bold text-tealAccent">
              اتفاق واضح قبل الحجز
            </span>
            <h2 className="mt-1.5 text-2xl font-black text-white sm:text-3xl">
              شروط وتفاصيل العرض بوضوح
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {OFFER_TERMS.map((term) => {
              const Icon = term.icon;
              const cardAccent =
                term.accent === 'amber'
                  ? 'glass-card-amber'
                  : term.accent === 'violet'
                    ? 'glass-card-violet'
                    : 'glass-card-teal';
              const iconBoxAccent =
                term.accent === 'amber'
                  ? 'border-amberAccent/35 bg-amberAccent/15 text-amberAccent'
                  : term.accent === 'violet'
                    ? 'border-violetAccent/35 bg-violetAccent/15 text-violetAccent'
                    : 'border-tealAccent/35 bg-tealAccent/15 text-tealAccent';

              return (
                <article
                  key={term.title}
                  className={cn(
                    'glass-panel rounded-2xl p-5 transition duration-300',
                    cardAccent,
                    term.fullWidth && 'sm:col-span-2'
                  )}
                >
                  <div className="flex items-start gap-3.5">
                    <div
                      className={cn(
                        'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border',
                        iconBoxAccent
                      )}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-extrabold text-white">
                        {term.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                        {term.description}
                      </p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Smart Interactive Booking Form */}
        <section id="book-offer" className="mx-auto max-w-4xl px-4 pb-16 sm:px-6 sm:pb-20">
          <div className="glass-panel mx-auto max-w-2xl rounded-3xl border-tealAccent/30 p-6 sm:p-8">
            <div className="mb-6 text-center">
              <span className="inline-flex items-center rounded-full border border-tealAccent/30 bg-tealAccent/10 px-3 py-1 text-[11px] font-bold text-tealAccent">
                الحجز والتأكيد عبر واتساب
              </span>
              <h2 className="mt-2.5 text-2xl font-black text-white sm:text-3xl">
                احجز مكانك الآن
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300 sm:text-sm">
                املأ البيانات التالية لتجهيز رسالة الحجز وإرسالها مباشرة على واتساب.
              </p>
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              {/* Full Name */}
              <div>
                <label
                  htmlFor="mansoura-full-name"
                  className="mb-1.5 block text-xs font-bold text-slate-200"
                >
                  الاسم الكامل *
                </label>
                <input
                  id="mansoura-full-name"
                  name="fullName"
                  type="text"
                  required
                  autoComplete="name"
                  maxLength={120}
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    if (errors.fullName) {
                      setErrors((prev) => ({ ...prev, fullName: undefined }));
                    }
                  }}
                  placeholder="مثال: د. أحمد محمود / أ. كريم علي"
                  className={cn(
                    'w-full rounded-xl border bg-black/45 px-4 py-3 text-base text-white placeholder:text-slate-500 focus:outline-none sm:text-sm',
                    errors.fullName
                      ? 'border-red-400/70 focus:border-red-400'
                      : 'border-white/15 focus:border-tealAccent'
                  )}
                />
                {errors.fullName && (
                  <p className="mt-1.5 text-xs font-semibold text-red-300">
                    {errors.fullName}
                  </p>
                )}
              </div>

              {/* Specialty / Field Pill Radio Buttons */}
              <div>
                <span
                  id="mansoura-specialty-label"
                  className="mb-2 block text-xs font-bold text-slate-200"
                >
                  التخصص / المجال *
                </span>
                <div
                  role="radiogroup"
                  aria-labelledby="mansoura-specialty-label"
                  className="grid grid-cols-2 gap-2.5"
                >
                  {SPECIALTY_OPTIONS.map((option) => {
                    const isSelected = specialty === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        onClick={() => setSpecialty(option)}
                        className={cn(
                          'rounded-xl border px-3.5 py-2.5 text-center text-xs font-bold transition sm:text-sm',
                          isSelected
                            ? 'border-tealAccent bg-tealAccent/15 text-tealAccent shadow-[0_0_18px_rgba(32,216,189,0.2)]'
                            : 'border-white/15 bg-black/35 text-slate-300 hover:border-white/30 hover:text-white'
                        )}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Preferred Date */}
              <div>
                <label
                  htmlFor="mansoura-shoot-date"
                  className="mb-1.5 block text-xs font-bold text-slate-200"
                >
                  اليوم المناسب للتصوير *
                </label>
                <input
                  id="mansoura-shoot-date"
                  name="shootDate"
                  type="date"
                  required
                  min={todayIso || undefined}
                  value={shootDate}
                  onChange={(e) => {
                    setShootDate(e.target.value);
                    if (errors.shootDate) {
                      setErrors((prev) => ({ ...prev, shootDate: undefined }));
                    }
                  }}
                  className={cn(
                    'w-full rounded-xl border bg-black/45 px-4 py-3 text-base text-white [color-scheme:dark] focus:outline-none sm:text-sm',
                    errors.shootDate
                      ? 'border-red-400/70 focus:border-red-400'
                      : 'border-white/15 focus:border-tealAccent'
                  )}
                />
                {errors.shootDate && (
                  <p className="mt-1.5 text-xs font-semibold text-red-300">
                    {errors.shootDate}
                  </p>
                )}
              </div>

              {/* Preferred Time Period */}
              <div>
                <span
                  id="mansoura-timeslot-label"
                  className="mb-2 block text-xs font-bold text-slate-200"
                >
                  الفترة المناسبة *
                </span>
                <div
                  role="radiogroup"
                  aria-labelledby="mansoura-timeslot-label"
                  className="grid grid-cols-1 gap-2.5 sm:grid-cols-2"
                >
                  {TIME_SLOTS.map((slot) => {
                    const isSelected = timeSlot === slot;
                    return (
                      <button
                        key={slot}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        onClick={() => setTimeSlot(slot)}
                        className={cn(
                          'rounded-xl border px-3.5 py-2.5 text-center text-xs font-bold transition sm:text-sm',
                          isSelected
                            ? 'border-tealAccent bg-tealAccent/15 text-tealAccent shadow-[0_0_18px_rgba(32,216,189,0.2)]'
                            : 'border-white/15 bg-black/35 text-slate-300 hover:border-white/30 hover:text-white'
                        )}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Primary CTA Button */}
              <button
                type="submit"
                className="mt-2 inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-tealAccent px-6 py-4 text-base font-extrabold text-obsidian shadow-[0_0_30px_rgba(32,216,189,0.35)] transition hover:brightness-110 active:scale-[0.99]"
              >
                <MessageCircle className="h-5 w-5" />
                <span>احجز الآن عبر واتساب</span>
              </button>
            </form>

            {generatedWaUrl && (
              <div className="mt-5 rounded-2xl border border-tealAccent/35 bg-tealAccent/10 p-4 text-center">
                <div className="flex items-center justify-center gap-2 text-sm font-extrabold text-tealAccent">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>تم تجهيز رسالة الحجز بنجاح</span>
                </div>
                <p className="mt-1 text-xs text-slate-300">
                  إذا لم يفتح تطبيق واتساب تلقائياً من داخل المتصفح، اضغط على الزر التالي:
                </p>
                <a
                  href={generatedWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center justify-center gap-2 rounded-full border border-tealAccent/50 bg-[#040908]/80 px-5 py-2.5 text-xs font-bold text-tealAccent transition hover:bg-tealAccent hover:text-obsidian"
                >
                  <span>فتح محادثة واتساب الآن</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Minimal Isolated Footer */}
      <footer className="border-t border-white/10 bg-[#030706]/90 py-8">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <p className="text-xs leading-relaxed text-slate-300 sm:text-sm">
            تتوفر باقات محتوى شهرية بأسعار مخصصة بعد تجربة العرض لتغطية احتياج عيادتك أو
            مكتبك بشكل مستمر.
          </p>
          <div className="mt-4">
            <a
              href={fallbackInquiryUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackAnalyticsEvent('Contact', {
                  funnel: 'mansoura_offer',
                  placement: 'footer_fallback',
                })
              }
              className="inline-flex items-center gap-2 rounded-full border border-tealAccent/40 bg-tealAccent/10 px-4 py-2 text-xs font-bold text-tealAccent transition hover:bg-tealAccent hover:text-obsidian"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span>تواصل مباشر عبر واتساب</span>
            </a>
          </div>
          <p className="mt-5 font-latin text-[11px] text-slate-500">
            © {new Date().getFullYear()} Mohamed Gamal Pro
          </p>
        </div>
      </footer>
    </div>
  );
}
