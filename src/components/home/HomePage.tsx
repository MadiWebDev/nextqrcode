/**
 * Shared home page content (Phase 8).
 *
 * Renders the full home page body for both `/` (English, via `src/app/page.tsx`)
 * and `/[locale]` (via `src/app/[locale]/page.tsx`). Copy lives in
 * `src/i18n/messages/*.json` under the `home` namespace; icons, links and
 * layout stay in code.
 */
import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { HomeGenerator } from '@/components/HomeGenerator';
import { AdSlot } from '@/components/AdSlot';
import {
  Calculator,
  ShieldCheck,
  Camera,
  Wrench,
  Layers,
  Radio,
  HeartPulse,
  Wifi,
  CreditCard,
  Grid,
  Heart,
  Users,
  TrendingUp,
  Compass,
  Barcode,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Sparkles,
  Zap,
  Lock,
  Globe2,
  FileCheck,
  Tag,
  Smartphone,
  Building2,
  Ruler,
  Library,
  GitCompare,
  LayoutTemplate,
  HelpCircle,
  type LucideIcon,
} from 'lucide-react';
import { getAllArticleMeta } from '@/lib/articles';
import { isRemoved } from '@/lib/seo/indexing-policy';
import { getAllCountries } from '@/data/countries';
import { getAllPaymentSchemes } from '@/data/payments';
import { getAllLabelSheets } from '@/data/labels';
import { JsonLd } from '@/lib/seo/jsonld';
import { suiteTools } from '@/config/site';

interface ToolMeta {
  href: string;
  icon: LucideIcon;
  accent: string;
}

const FEATURED_TOOL_META: ToolMeta[] = [
  {
    href: '/qr-size-calculator',
    icon: Calculator,
    accent: 'from-blue-500/10 to-indigo-500/10 text-blue-600 dark:text-blue-400',
  },
  {
    href: '/qr-safety-checker',
    icon: ShieldCheck,
    accent: 'from-emerald-500/10 to-teal-500/10 text-emerald-600 dark:text-emerald-400',
  },
  {
    href: '/printed-qr-tester',
    icon: Camera,
    accent: 'from-purple-500/10 to-pink-500/10 text-purple-600 dark:text-purple-400',
  },
  {
    href: '/error-correction-simulator',
    icon: Wrench,
    accent: 'from-amber-500/10 to-orange-500/10 text-amber-600 dark:text-amber-400',
  },
  {
    href: '/qr-splitter-scanner',
    icon: Layers,
    accent: 'from-cyan-500/10 to-blue-500/10 text-cyan-600 dark:text-cyan-400',
  },
  {
    href: '/animated-qr-transfer',
    icon: Radio,
    accent: 'from-rose-500/10 to-red-500/10 text-rose-600 dark:text-rose-400',
  },
  {
    href: '/medical-id-qr',
    icon: HeartPulse,
    accent: 'from-red-500/10 to-rose-500/10 text-red-600 dark:text-red-400',
  },
  {
    href: '/wifi-sign-generator',
    icon: Wifi,
    accent: 'from-sky-500/10 to-indigo-500/10 text-sky-600 dark:text-sky-400',
  },
  {
    href: '/pakistan-payment-qr',
    icon: CreditCard,
    accent: 'from-emerald-500/10 to-green-500/10 text-emerald-600 dark:text-emerald-400',
  },
  {
    href: '/qr-sticker-sheet-printer',
    icon: Grid,
    accent: 'from-violet-500/10 to-purple-500/10 text-violet-600 dark:text-violet-400',
  },
  {
    href: '/pet-tag-qr',
    icon: Heart,
    accent: 'from-pink-500/10 to-rose-500/10 text-pink-600 dark:text-pink-400',
  },
  {
    href: '/bulk-vcard-qr',
    icon: Users,
    accent: 'from-blue-500/10 to-sky-500/10 text-blue-600 dark:text-blue-400',
  },
  {
    href: '/utm-builder',
    icon: TrendingUp,
    accent: 'from-amber-500/10 to-yellow-500/10 text-amber-600 dark:text-amber-400',
  },
  {
    href: '/qr-placement-guide',
    icon: Compass,
    accent: 'from-teal-500/10 to-emerald-500/10 text-teal-600 dark:text-teal-400',
  },
  {
    href: '/barcode-generator',
    icon: Barcode,
    accent: 'from-slate-500/10 to-zinc-500/10 text-slate-600 dark:text-slate-400',
  },
];

interface HubMeta {
  href: string;
  icon: LucideIcon;
  accent: string;
  /** Key into `home.hubs.counts`, or null when no live count is shown. */
  countKey: 'labelSheets' | 'countries' | 'paymentSchemes' | null;
}

/** Programmatic content hub cards shown below tools */
const CONTENT_HUB_META: HubMeta[] = [
  {
    href: '/qr-labels',
    icon: Tag,
    accent: 'bg-violet-500/10 text-violet-600 dark:text-violet-400',
    countKey: 'labelSheets',
  },
  {
    href: '/whatsapp-qr',
    icon: Globe2,
    accent: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    countKey: 'countries',
  },
  {
    href: '/payment-qr',
    icon: CreditCard,
    accent: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
    countKey: 'paymentSchemes',
  },
  {
    href: '/scan-guide',
    icon: Smartphone,
    accent: 'bg-sky-500/10 text-sky-600 dark:text-sky-400',
    countKey: null,
  },
  {
    href: '/industries',
    icon: Building2,
    accent: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
    countKey: null,
  },
  {
    href: '/qr-size-guide',
    icon: Ruler,
    accent: 'bg-teal-500/10 text-teal-600 dark:text-teal-400',
    countKey: null,
  },
  {
    href: '/glossary',
    icon: Library,
    accent: 'bg-rose-500/10 text-rose-600 dark:text-rose-400',
    countKey: null,
  },
  {
    href: '/compare',
    icon: GitCompare,
    accent: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400',
    countKey: null,
  },
  {
    // Step 5 (2026-11-17): the templates hub was the only content hub
    // missing here, which left it at click-depth 2 and every template
    // page at depth 3 (seo-agent E-038). Appended last so the existing
    // index-zip with locale copy cards (home.hubs.cards) is unchanged
    // for indices 0–7; locales without a 9th card skip it via the
    // `if (!copy) return null` guard until translated (R-013).
    href: '/templates',
    icon: LayoutTemplate,
    accent: 'bg-fuchsia-500/10 text-fuchsia-600 dark:text-fuchsia-400',
    countKey: null,
  },
];

const VALUE_PROP_ICONS: { icon: LucideIcon; iconClass: string }[] = [
  {
    icon: Lock,
    iconClass: 'bg-primary/10 text-primary',
  },
  {
    icon: Zap,
    iconClass: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  },
  {
    icon: FileCheck,
    iconClass: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
  },
  {
    icon: Globe2,
    iconClass: 'bg-purple-500/10 text-purple-600 dark:text-purple-400',
  },
];

interface CopyCard {
  title: string;
  desc: string;
  category?: string;
}

interface FaqItem {
  q: string;
  a: string;
}

export async function HomePageContent() {
  const t = await getTranslations('home');
  const heroT = await getTranslations('hero');
  // Step 5: never surface a policy-removed article as a homepage card,
  // and keep the "view all" count consistent with what /blog now lists.
  const visibleArticles = getAllArticleMeta().filter((a) => !isRemoved(`/blog/${a.slug}`));
  const articles = visibleArticles.slice(0, 6);
  const countries = getAllCountries();
  const payments = getAllPaymentSchemes();
  const labels = getAllLabelSheets();

  const valueProps = t.raw('valueProps') as { title: string; desc: string }[];
  const toolCards = t.raw('tools.cards') as CopyCard[];
  const hubCards = t.raw('hubs.cards') as CopyCard[];
  const faqItems = t.raw('faq.items') as FaqItem[];

  // Schema mirrors what is visible on this page (Phase 3 map: WebApplication
  // + FAQPage). No ratings/reviews are claimed — none are shown on the page.
  const softwareSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'Free QR Code Generator',
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Web',
    url: 'https://freeqrcode.tools',
    description:
      'Create free QR codes online with logo, colours and print-ready downloads. Static codes never expire.',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    featureList: [
      'QR Code Generator (40 types)',
      'QR Size & Distance Calculator',
      'QR Safety & Phishing Checker',
      'Scan-verified downloads (decoded and checked before delivery)',
      'Print proof sheet at physical sizes',
      'Print-Ready SVG & PDF Export',
      'Label Sheet Grid Layout',
      'WhatsApp Country-Specific QR',
      'Payment QR (UPI, Raast, Pix, SGQR)',
      'Offline Animated File Transfer',
      'Error Correction Damage Simulator',
    ],
  };

  return (
    <>
      <JsonLd data={softwareSchema} />

      {/* Hero headline — the page's single <h1>. Copy comes from the existing
          i18n `hero` namespace (previously unused by this component). The
          interactive generator below it is the hero tool, not a headline. */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-2 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary mb-4">
          <Sparkles className="w-3.5 h-3.5" />
          <span>{heroT('badge')}</span>
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-foreground">
          {heroT('title')}
        </h1>
        <p className="text-muted-foreground text-sm sm:text-base max-w-2xl mx-auto mt-3 leading-relaxed">
          {heroT('subtitle')}
        </p>
      </section>

      {/* Main Interactive Studio Hero */}
      <HomeGenerator />

      {/* Zero-CLS Top Ad Slot */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <AdSlot id="home-top" format="horizontal-banner" />
      </div>

      {/* Architectural Value Props */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {valueProps.map((prop, i) => {
            const meta = VALUE_PROP_ICONS[i % VALUE_PROP_ICONS.length];
            const Icon = meta.icon;
            return (
              <div
                key={prop.title}
                className="p-5 rounded-2xl border border-border/70 bg-card shadow-2xs"
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${meta.iconClass}`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <h4 className="font-bold text-sm text-foreground">{prop.title}</h4>
                <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{prop.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Honest limits: static vs dynamic, scan verification, print proof.
          Claims here are code-verified: this generator encodes the payload
          directly into the code (no redirect, no account), while dynamic
          account codes elsewhere on the site can carry an owner-set expiry.
          Plan/scan limits for dynamic codes are not stated — not verified. */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 border-t border-border/60">
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
          Static codes, honest limits
        </h2>
        <p className="text-muted-foreground text-sm mt-2 max-w-3xl leading-relaxed">
          Codes you create with the generator above are <strong>static</strong>: your link, WiFi
          details or text are encoded directly into the pattern itself. There is no redirect
          server and no account behind them, so they do not expire and cannot be switched off —
          but the trade-off is real: once printed, a static code cannot be edited and it does not
          report scans. If the destination changes, you print a new code.
        </p>
        <div className="grid gap-4 md:grid-cols-3 mt-6">
          <div className="p-5 rounded-2xl border border-border/70 bg-card">
            <h3 className="font-bold text-sm text-foreground">Checked before you download</h3>
            <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
              Every PNG, SVG, JPEG and PDF download is decoded again in your browser and compared
              to exactly what you entered. If the check fails — low contrast, an oversized logo —
              you are told before the file is saved, not after it is printed.
            </p>
          </div>
          <div className="p-5 rounded-2xl border border-border/70 bg-card">
            <h3 className="font-bold text-sm text-foreground">Print proof at real sizes</h3>
            <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
              The print proof sheet shows your exact code at 2, 3, 5 and 8 cm. Print it at 100%
              scale, scan each size with your phone, and pick the smallest size that scans
              reliably at the distance people will use — with a margin for print quality.
            </p>
          </div>
          <div className="p-5 rounded-2xl border border-border/70 bg-card">
            <h3 className="font-bold text-sm text-foreground">When you need dynamic instead</h3>
            <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
              Dynamic codes point at a redirect you can retarget later; account codes on this site
              can also carry an expiry date the owner sets. That flexibility depends on the
              redirect staying live. Read the{' '}
              <Link href="/blog/static-vs-dynamic-qr-codes" className="text-primary hover:underline">
                static vs dynamic guide
              </Link>{' '}
              before choosing, and see{' '}
              <Link href="/blog/how-qr-codes-work" className="text-primary hover:underline">
                how QR codes work
              </Link>{' '}
              or browse <Link href="/tools" className="text-primary hover:underline">all QR tools</Link>.
            </p>
          </div>
        </div>
      </section>

      {/* 15 Specialized Optical & QR Engineering Tools */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 border-t border-border/60">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{t('tools.badge')}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
              {t('tools.title')}
            </h2>
            <p className="text-muted-foreground text-xs sm:text-sm mt-1 max-w-2xl">
              {t('tools.subtitle')}
            </p>
          </div>
          <Link
            href="/sitemap-page"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline shrink-0"
          >
            <span>{t('tools.exploreSitemap')}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURED_TOOL_META.map((meta, i) => {
            const copy = toolCards[i];
            const Icon = meta.icon;
            if (!copy) return null;
            return (
              <Link
                key={meta.href}
                href={meta.href}
                className="group border border-border/70 hover:border-primary/50 rounded-2xl p-5 bg-card hover:shadow-lg transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div
                      className={`w-10 h-10 rounded-xl bg-gradient-to-br flex items-center justify-center transition-transform group-hover:scale-105 ${meta.accent}`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-muted text-muted-foreground">
                      {copy.category}
                    </span>
                  </div>
                  <h3 className="font-bold text-base text-foreground group-hover:text-primary transition-colors leading-snug">
                    {copy.title}
                  </h3>
                  <p className="text-xs text-muted-foreground mt-2 leading-relaxed">{copy.desc}</p>
                </div>
                <div className="pt-4 mt-3 border-t border-border/40 flex items-center gap-1 text-xs font-semibold text-primary">
                  <span>{t('tools.openTool')}</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* ── Mid-Page Compliant Ad Slot ── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2">
        <AdSlot id="home-mid" format="horizontal-banner" />
      </div>

      {/* ── Programmatic Content Hub Grid ── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 border-t border-border/60">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 mb-2">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{t('hubs.badge')}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
              {t('hubs.title')}
            </h2>
            <p className="text-muted-foreground text-xs sm:text-sm mt-1 max-w-2xl">
              {t('hubs.subtitle')}
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CONTENT_HUB_META.map((meta, i) => {
            const copy = hubCards[i];
            const Icon = meta.icon;
            if (!copy) return null;
            // Resolve live counts from data
            const count =
              meta.href === '/qr-labels'
                ? labels.length
                : meta.href === '/whatsapp-qr'
                  ? countries.length
                  : meta.href === '/payment-qr'
                    ? payments.length
                    : null;
            const countLabel = meta.countKey ? t(`hubs.counts.${meta.countKey}`) : null;

            return (
              <Link
                key={meta.href}
                href={meta.href}
                className="group border border-border/70 hover:border-primary/40 rounded-2xl p-5 bg-card hover:shadow-md transition-all"
              >
                <div
                  className={`w-10 h-10 rounded-xl ${meta.accent} flex items-center justify-center mb-3`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-sm text-foreground group-hover:text-primary transition-colors leading-snug mb-1">
                  {copy.title}
                </h3>
                {count !== null && countLabel && (
                  <p className="text-[10px] font-bold text-primary mb-1">
                    {count} {countLabel}
                  </p>
                )}
                <p className="text-xs text-muted-foreground leading-relaxed">{copy.desc}</p>
                <div className="mt-3 flex items-center gap-1 text-xs font-semibold text-primary">
                  <span>{t('hubs.explore')}</span>
                  <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* ── Featured Country Quick-Links ── */}
      {countries.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-border/60">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-6 gap-4">
            <div>
              <h2 className="text-xl font-extrabold tracking-tight text-foreground">
                {t('countries.title')}
              </h2>
              <p className="text-muted-foreground text-xs mt-1">{t('countries.subtitle')}</p>
            </div>
            <Link
              href="/whatsapp-qr"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline shrink-0"
            >
              {t('countries.all', { count: countries.length })} <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="flex flex-wrap gap-2">
            {countries.map((c) => (
              <Link
                key={c.slug}
                href={`/whatsapp-qr/${c.slug}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border/70 bg-card hover:border-primary/50 hover:bg-primary/5 transition-all text-xs font-medium text-foreground"
              >
                <span>{c.isoCode}</span>
                <span className="text-muted-foreground">{c.callingCode}</span>
                <span className="font-semibold">{c.name}</span>
              </Link>
            ))}
            <Link
              href="/whatsapp-qr"
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-dashed border-border/70 text-xs text-muted-foreground hover:text-primary hover:border-primary/40 transition-all"
            >
              {t('countries.all', { count: countries.length })} <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </section>
      )}

      {/* ── Payment QR Quick-Links ── */}
      {payments.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 border-t border-border/60">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-6 gap-4">
            <div>
              <h2 className="text-xl font-extrabold tracking-tight text-foreground">
                {t('payments.title')}
              </h2>
              <p className="text-muted-foreground text-xs mt-1">{t('payments.subtitle')}</p>
            </div>
            <Link
              href="/payment-qr"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline shrink-0"
            >
              {t('payments.all', { count: payments.length })} <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {payments.map((p) => (
              <Link
                key={p.slug}
                href={`/payment-qr/${p.slug}`}
                className="group border border-border/70 hover:border-primary/40 rounded-xl p-4 bg-card hover:shadow-sm transition-all"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-sm text-foreground group-hover:text-primary transition-colors leading-tight">
                    {p.name}
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                    {p.currency}
                  </span>
                </div>
                <p className="text-[11px] text-muted-foreground">
                  {p.governingBody} · {p.country}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Cornerstone Guides & Research */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-border/60">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary mb-2">
              <BookOpen className="w-3.5 h-3.5" />
              <span>{t('guides.badge')}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
              {t('guides.title')}
            </h2>
            <p className="text-muted-foreground text-xs sm:text-sm mt-1">{t('guides.subtitle')}</p>
          </div>
          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline shrink-0"
          >
            <span>{t('guides.viewAll', { count: visibleArticles.length })}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((art) => (
            <article
              key={art.slug}
              className="border border-border/70 rounded-2xl p-5 bg-card hover:shadow-md transition-shadow flex flex-col justify-between"
            >
              <div>
                <span className="text-[10px] font-bold text-primary uppercase tracking-wider block mb-2">
                  {art.category}
                </span>
                <h3 className="font-bold text-base text-foreground leading-snug hover:text-primary transition-colors">
                  <Link href={`/blog/${art.slug}`}>{art.title}</Link>
                </h3>
                <p className="text-xs text-muted-foreground mt-2 line-clamp-2 leading-relaxed">
                  {art.description}
                </p>
              </div>
              <div className="pt-4 mt-3 border-t border-border/40 flex items-center justify-between text-xs">
                <span className="text-muted-foreground text-[11px]">{art.readTime}</span>
                <Link
                  href={`/blog/${art.slug}`}
                  className="font-semibold text-primary hover:underline flex items-center gap-1"
                >
                  {t('guides.readGuide')} <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* FAQ Section — addresses common questions for SEO */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-border/60">
        <h2 className="text-xl font-extrabold tracking-tight text-foreground mb-6 flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-primary" />
          {t('faq.title')}
        </h2>
        <div className="space-y-4">
          {faqItems.map((item, i) => (
            <details key={i} className="border border-border/60 rounded-xl bg-card">
              <summary className="px-5 py-4 cursor-pointer text-sm font-semibold text-foreground hover:text-primary transition-colors list-none flex items-center justify-between">
                {item.q}
                <ArrowRight className="w-4 h-4 text-muted-foreground flex-shrink-0" />
              </summary>
              <div className="px-5 pb-4 text-sm text-muted-foreground leading-relaxed">
                {item.a}
              </div>
            </details>
          ))}
        </div>
        {/* FAQ Schema */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'FAQPage',
              mainEntity: faqItems.map((item) => ({
                '@type': 'Question',
                name: item.q,
                acceptedAnswer: { '@type': 'Answer', text: item.a },
              })),
            }),
          }}
        />
      </section>

      {/* Explore All Tools — internal link section for SEO crawl bridge */}
      {/* Links to underlinked tool pages that are not in the main nav or hero */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-border/60">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-6 gap-4">
          <div>
            <h2 className="text-xl font-extrabold tracking-tight text-foreground">More QR Tools</h2>
            <p className="text-muted-foreground text-xs mt-1">
              Our free tools suite, popular QR generators, and specialised tools for print,
              safety, design, analytics, and advanced engineering.
            </p>
          </div>
          <Link
            href="/tools"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline shrink-0"
          >
            See all tools <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid gap-2 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
          {[
            ...suiteTools,
            { href: '/url-qr-code-generator', label: 'URL QR Code Generator' },
            { href: '/wifi-qr-code-generator', label: 'WiFi QR Code Generator' },
            { href: '/vcard-qr-code-generator', label: 'vCard QR Code Generator' },
            { href: '/whatsapp-qr-code-generator', label: 'WhatsApp QR Code Generator' },
            { href: '/qr-contrast-checker', label: 'QR Contrast Checker' },
            { href: '/qr-print-cost-calculator', label: 'QR Print Cost Calculator' },
            { href: '/qr-billboard-size-calculator', label: 'Billboard Size Calculator' },
            { href: '/qr-payload-inspector', label: 'QR Payload Inspector' },
            { href: '/qr-expiry-checker', label: 'QR Expiry Checker' },
            { href: '/qr-offline-verifier', label: 'QR Offline Verifier' },
            { href: '/qr-payload-linter', label: 'QR Payload Linter' },
            { href: '/qr-url-anatomy-checker', label: 'URL Anatomy Checker' },
            { href: '/qr-payload-hash-verifier', label: 'Payload Hash Verifier' },
            { href: '/qr-blocklist-tester', label: 'QR Blocklist Tester' },
            { href: '/qr-a-b-test-planner', label: 'A/B Test Planner' },
            { href: '/qr-ab-test-significance-calculator', label: 'A/B Significance Calculator' },
            { href: '/qr-scan-log', label: 'QR Scan Log' },
            { href: '/qr-svg-png-pdf-exporter', label: 'SVG / PNG / PDF Exporter' },
            { href: '/qr-batch-renamer', label: 'QR Batch Renamer' },
            { href: '/qr-zip-packager', label: 'QR ZIP Packager' },
            { href: '/qr-embed-code-builder', label: 'Embed Code Builder' },
            { href: '/qr-redirect-chain-viewer', label: 'Redirect Chain Viewer' },
            { href: '/qr-destination-change-detector', label: 'Destination Change Detector' },
            { href: '/qr-phishing-pattern-trainer', label: 'Phishing Pattern Trainer' },
            { href: '/qr-frame-designer', label: 'QR Frame Designer' },
            { href: '/qr-image-enhancer', label: 'QR Image Enhancer' },
          ].map((tool) => (
            <Link
              key={tool.href}
              href={tool.href}
              className="rounded-lg border border-border/60 bg-card hover:border-primary/40 hover:bg-primary/5 transition-colors px-3 py-2.5 text-xs font-medium text-foreground hover:text-primary"
            >
              {tool.label}
            </Link>
          ))}
        </div>
      </section>

      {/* AdSlot before footer */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <AdSlot id="home-bottom" format="horizontal-banner" />
      </div>
    </>
  );
}
