'use client';

import Image from 'next/image';
import { useEffect, useMemo, useState } from 'react';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Scissors, Download, QrCode, CheckCircle2, HelpCircle, AlertTriangle } from 'lucide-react';
import QRCodeLib from 'qrcode';
import { AdSlot } from '@/components/AdSlot';

type Preset = {
  id: string;
  name: string;
  hint: string;
  fields: Array<{ key: string; label: string }>;
  template: string;
};

const PRESETS: Preset[] = [
  {
    id: 'booking',
    name: 'Booking QR',
    hint: 'Link to the booking page so clients can book without calling.',
    fields: [{ key: 'url', label: 'Booking page URL' }],
    template: '{url}',
  },
  {
    id: 'prices',
    name: 'Price-List QR',
    hint: 'Link to the current price list so clients can check prices before booking.',
    fields: [{ key: 'url', label: 'Price-list URL' }],
    template: '{url}',
  },
  {
    id: 'stylist',
    name: 'Stylist-Profile QR',
    hint: "Link to a stylist's profile with specialties, photos of work, and a booking button.",
    fields: [
      { key: 'url', label: 'Stylist profile URL' },
      { key: 'name', label: 'Stylist name' },
    ],
    template: '{url}?stylist={name}',
  },
  {
    id: 'review',
    name: 'Review QR',
    hint: 'Link to the review page. Place it at the till and on the aftercare card.',
    fields: [{ key: 'url', label: 'Review page URL' }],
    template: '{url}',
  },
];
const faqs = [
  {
    question: 'Should a salon publish its price list via QR code?',
    answer:
      'Usually yes. Clients who book after seeing the price will not dispute it at the till, and transparency builds trust. Keep the code pointing to a page you control so price changes need no reprint.',
  },
  {
    question: 'Where should the booking QR go?',
    answer:
      'On the window, on receipts, on business cards, and on social profiles. Anywhere a potential client might decide to book.',
  },
  {
    question: 'What should a stylist-profile page include?',
    answer:
      "Specialties, photos of real work, and a booking button. A profile without a next step wastes the client's interest.",
  },
  {
    question: 'When should clients be asked to review?',
    answer:
      'Right after the appointment, at the till and on the aftercare card, while the result is fresh. A review code only at the entrance is seen before the client has anything to review.',
  },
];

function buildPayload(preset: Preset, values: Record<string, string>): string {
  const rawMode = preset.template.startsWith('BEGIN:VCARD') || preset.template.startsWith('WIFI:');
  let out = preset.template;
  preset.fields.forEach((f) => {
    const v = values[f.key] || '';
    const sub =
      rawMode || f.key === 'url' || f.key === 'ssid' || f.key === 'password'
        ? v
        : encodeURIComponent(v);
    out = out.split(`{${f.key}}`).join(sub);
  });
  out = out.replace(/([?&])[a-z]+=(?=&|$)/g, '$1').replace(/[?&]$/, '');
  return out;
}

export default function SalonQrSuitePage() {
  const [activeId, setActiveId] = useState(PRESETS[0].id);
  const [values, setValues] = useState<Record<string, string>>({});
  const [qrUrl, setQrUrl] = useState('');
  const [qrError, setQrError] = useState('');

  const active = PRESETS.find((p) => p.id === activeId) || PRESETS[0];
  const payload = useMemo(() => buildPayload(active, values), [active, values]);
  const missing = active.fields.filter((f) => !(values[f.key] || '').trim());

  useEffect(() => {
    let cancelled = false;
    if (!payload || missing.length > 0) return;
    QRCodeLib.toDataURL(payload, { width: 512, margin: 2, errorCorrectionLevel: 'M' })
      .then((url) => {
        if (!cancelled) {
          setQrUrl(url);
          setQrError('');
        }
      })
      .catch(() => {
        if (!cancelled) {
          setQrUrl('');
          setQrError(
            'Could not generate a QR code from these values. Check for unsupported characters.'
          );
        }
      });
    return () => {
      cancelled = true;
    };
  }, [payload, missing.length]);

  function selectPreset(id: string) {
    setActiveId(id);
    setValues({});
  }

  function downloadPng() {
    if (!payload || missing.length > 0 || !qrUrl) return;
    const a = document.createElement('a');
    a.href = qrUrl;
    a.download = `salon-qr-suite-${active.id}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  async function downloadSvg() {
    if (!payload || missing.length > 0) return;
    const svg = await QRCodeLib.toString(payload, {
      type: 'svg',
      margin: 2,
      errorCorrectionLevel: 'M',
    });
    const blob = new Blob([svg], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `salon-qr-suite-${active.id}.svg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Salon QR Suite',
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'All',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  };

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <Breadcrumbs
        items={[
          { label: 'Tools', href: '/#tools' },
          { label: 'Salon QR Suite', href: '/salon-qr-suite' },
        ]}
      />

      <header className="mb-8">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary mb-3">
          <Scissors className="w-3.5 h-3.5" />
          <span>Industry Suite</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
          Salon QR Suite
        </h1>
        <p className="text-muted-foreground text-sm sm:text-base max-w-3xl mt-2 leading-relaxed">
          A salon toolkit in one place: booking QR, price-list QR, stylist-profile QR, and review QR
          presets, each generating a real working QR code.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-6">
          <Card className="p-6 border-border/80 shadow-xs space-y-4">
            <h2 className="text-lg font-bold">1. Choose a preset</h2>
            <div className="grid grid-cols-2 gap-2">
              {PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => selectPreset(p.id)}
                  className={`p-3 text-left rounded-xl border text-xs transition-all ${activeId === p.id ? 'border-primary bg-primary/5 text-primary font-semibold' : 'border-border hover:border-border/80 text-muted-foreground'}`}
                >
                  <div className="text-foreground font-semibold">{p.name}</div>
                  <div className="text-[11px] text-muted-foreground mt-0.5 leading-relaxed">
                    {p.hint}
                  </div>
                </button>
              ))}
            </div>
          </Card>

          <Card className="p-6 border-border/80 shadow-xs space-y-5">
            <h2 className="text-lg font-bold">2. Fill in the details for {active.name}</h2>
            {active.fields.map((f) => (
              <div key={f.key} className="space-y-2">
                <Label htmlFor={`field-${f.key}`}>{f.label}</Label>
                <Input
                  id={`field-${f.key}`}
                  value={values[f.key] || ''}
                  onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.value }))}
                />
              </div>
            ))}
            <p className="text-xs text-muted-foreground">
              Every preset generates a real QR code from exactly what you type. Nothing is uploaded;
              the code is generated in your browser.
            </p>
          </Card>
        </div>

        <div className="lg:col-span-5 lg:sticky lg:top-20 space-y-4">
          <Card className="p-6 border-primary/30 bg-card shadow-md space-y-5">
            <div className="flex items-center justify-between border-b border-border/60 pb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Live Preview
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-2 py-0.5 rounded-md">
                <CheckCircle2 className="w-3 h-3" /> {active.name}
              </span>
            </div>
            {payload && missing.length === 0 && qrUrl ? (
              <div className="rounded-xl bg-white p-4 text-center">
                <Image
                  src={qrUrl}
                  alt={`QR code for ${active.name}`}
                  className="w-full max-w-[320px] h-auto mx-auto"
                  width={500}
                  height={500}
                />
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
                <QrCode className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
                Fill in {missing.length > 0
                  ? missing.map((m) => m.label).join(', ')
                  : 'the fields'}{' '}
                to see your QR code.
              </div>
            )}
            {qrError && (
              <div className="rounded-lg bg-amber-500/10 border border-amber-500/30 p-3 text-xs text-amber-800 dark:text-amber-300 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{qrError}</span>
              </div>
            )}
            {payload && missing.length === 0 && (
              <div className="rounded-lg bg-muted/60 p-3">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                  Encoded payload
                </p>
                <p className="text-xs font-mono break-all text-foreground whitespace-pre-wrap">
                  {payload}
                </p>
              </div>
            )}
            <div className="grid grid-cols-2 gap-2">
              <Button
                onClick={downloadPng}
                disabled={!payload || missing.length > 0 || !qrUrl}
                className="gap-1.5 text-xs"
              >
                <Download className="w-3.5 h-3.5" /> Download PNG
              </Button>
              <Button
                onClick={downloadSvg}
                disabled={!payload || missing.length > 0 || !qrUrl}
                variant="outline"
                className="gap-1.5 text-xs"
              >
                <Download className="w-3.5 h-3.5" /> Download SVG
              </Button>
            </div>
          </Card>
        </div>
      </div>
      <AdSlot id="salon-qr-suite-after-tool" format="horizontal-banner" />

      <article className="mt-12 prose dark:prose-invert max-w-none text-slate-700 dark:text-slate-300 space-y-6">
        <h2 className="text-2xl font-bold text-foreground">How to Use the Salon QR Suite</h2>
        <p className="text-base leading-relaxed">
          Salon clients decide to book in moments: while looking at a friend&apos;s haircut, while
          walking past the window, or while sitting in the chair thinking about their next
          appointment. QR codes catch those moments. A booking code on the window and on receipts
          turns interest into a booking, a price-list code answers the most common question before
          it is asked, a stylist-profile code helps a new client choose the right person, and a
          review code captures the appointment while the client is still happy with it.
        </p>
        <p className="text-base leading-relaxed">
          Booking codes should open a flow that shows real availability and confirms instantly,
          because a booking page that asks the client to call anyway has solved nothing. Price-list
          codes should point to a current list with the services clients actually ask about, since
          an out-of-date price list creates an awkward conversation at the till. Stylist-profile
          codes should lead to a page with specialties, photos of real work, and a booking button,
          because a profile without a next step wastes the client&apos;s interest. Review codes
          belong at the till and on the aftercare card, where the appointment is complete and the
          client can judge it.
        </p>
        <AdSlot id="salon-qr-suite-in-content" format="in-article" />
        <p className="text-base leading-relaxed">
          The trade-off with price lists is between transparency and flexibility. Publishing prices
          builds trust and filters out clients who cannot afford the service, but it also means
          competitors can see your pricing and clients may anchor on the cheapest option. Most
          salons benefit from publishing prices, because the clients who book after seeing the price
          are the clients who will not dispute it at the till. Keep the printed code pointing to a
          price page you control, so a price change means editing the page, not reprinting every
          card.
        </p>
        <p className="text-base leading-relaxed">
          Test the booking journey on a phone before you print: scan the code, pick a service, and
          complete a test booking. Print window codes large enough to scan from the pavement, keep
          reception codes at a size that scans from the till, and check that the price page matches
          the prices on the till system. Review the pages the codes point to as often as you review
          the salon floor, because a broken booking page turns a helpful code into a lost client.
        </p>
        <p className="text-base leading-relaxed">
          A habit that keeps salon codes working is the monthly price check. Once a month, scan the
          price-list code, compare the page against the till system, and confirm every service and
          price matches. Prices change, new services appear, and old ones retire, and a client who
          books from an out-of-date price list will face an awkward conversation at the till. While
          you check, scan the booking code and complete a test booking, confirm the stylist profiles
          show the current team, and replace any cards that are stained or bent. A salon sells care
          and attention, and its codes should show the same.
        </p>
      </article>

      <AdSlot id="salon-qr-suite-pre-related" format="horizontal-banner" />
      <section className="mt-12 pt-8 border-t border-border/60">
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight mb-6 flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-primary" /> Frequently Asked Questions
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {faqs.map((faq, i) => (
            <div key={i} className="rounded-xl border border-border/70 bg-card p-5 shadow-xs">
              <h3 className="font-semibold text-sm sm:text-base text-foreground mb-2">
                {faq.question}
              </h3>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                {faq.answer}
              </p>
            </div>
          ))}
        </div>
      </section>
      <AdSlot id="salon-qr-suite-bottom" format="horizontal-banner" />
    </div>
  );
}
