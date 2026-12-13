'use client';

import Image from 'next/image';
import { useEffect, useMemo, useState } from 'react';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Church, Download, QrCode, CheckCircle2, HelpCircle, AlertTriangle } from 'lucide-react';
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
    id: 'service',
    name: 'Service-Sheet QR',
    hint: "Link to the order of service, hymns, and readings for this week's service.",
    fields: [{ key: 'url', label: 'Service sheet URL' }],
    template: '{url}',
  },
  {
    id: 'donation',
    name: 'Donation QR',
    hint: 'Link to the giving page so members can give from their seats.',
    fields: [{ key: 'url', label: 'Donation page URL' }],
    template: '{url}',
  },
  {
    id: 'event',
    name: 'Event QR',
    hint: 'Link to a church event page with date, time, location, and signup.',
    fields: [{ key: 'url', label: 'Event page URL' }],
    template: '{url}',
  },
  {
    id: 'prayer',
    name: 'Prayer-Request QR',
    hint: 'Link to a prayer request form that members can complete privately from their phones.',
    fields: [{ key: 'url', label: 'Prayer request form URL' }],
    template: '{url}',
  },
];
const faqs = [
  {
    question: 'Should QR codes replace printed service sheets?',
    answer:
      'No. Keep printed sheets for everyone who prefers them. QR codes are an additional path, not a replacement, so nobody is left out.',
  },
  {
    question: 'Are prayer requests submitted by QR code private?',
    answer:
      'They must be. The form should state clearly who will see the request and how it will be used, and requests should be stored securely and deleted when no longer needed.',
  },
  {
    question: 'What should a church donation page explain?',
    answer:
      "Where gifts go, how to choose an amount, and how giving is handled. A code alone does not persuade anyone to give; the page must answer the donor's questions.",
  },
  {
    question: 'How often should the service-sheet link be updated?',
    answer:
      "Every week, before the service. A code that opens last week's sheet teaches the congregation to ignore it.",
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

export default function ChurchQrSuitePage() {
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
    a.download = `church-qr-suite-${active.id}.png`;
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
    a.download = `church-qr-suite-${active.id}.svg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Church QR Suite',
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
          { label: 'Church QR Suite', href: '/church-qr-suite' },
        ]}
      />

      <header className="mb-8">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary mb-3">
          <Church className="w-3.5 h-3.5" />
          <span>Industry Suite</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
          Church QR Suite
        </h1>
        <p className="text-muted-foreground text-sm sm:text-base max-w-3xl mt-2 leading-relaxed">
          A church toolkit in one place: service-sheet QR, donation QR, event QR, and prayer-request
          QR presets, each generating a real working QR code.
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

      <AdSlot id="church-qr-suite-after-tool" format="horizontal-banner" />
      <article className="mt-12 prose dark:prose-invert max-w-none text-slate-700 dark:text-slate-300 space-y-6">
        <h2 className="text-2xl font-bold text-foreground">How to Use the Church QR Suite</h2>
        <p className="text-base leading-relaxed">
          Churches bring together people of all ages and comfort levels with technology, so QR codes
          must be welcoming, optional, and clearly explained. A service-sheet code lets congregants
          follow the service on their phones, a donation code lets members give from their seats, an
          event code carries the details of the next gathering, and a prayer-request code offers a
          private way to ask for prayer. None of these should replace the printed sheet, the
          collection, or the conversation; they are an additional path for those who prefer it.
        </p>
        <p className="text-base leading-relaxed">
          Service-sheet codes should point to the current week&apos;s sheet, with hymns, readings,
          and notices, and the page should be readable on a small screen in a dim room. Donation
          codes should land on a giving page that explains where gifts go and lets the donor choose
          an amount, because a code alone does not persuade anyone to give. Event codes should carry
          the full details on one page: date, time, location, cost, and signup. Prayer-request codes
          should open a form that is private by default, with a clear statement of who will see the
          request and how it will be used, because prayer requests are deeply personal.
        </p>

        <AdSlot id="church-qr-suite-in-content" format="in-article" />
        <p className="text-base leading-relaxed">
          The trade-off is between convenience and inclusion. QR codes help members who are
          comfortable with phones, but a service that depends on them excludes those who are not.
          Keep printed service sheets, keep the collection, and keep paper prayer-request cards, so
          nobody is left out. Never encode personal or sensitive information in a QR code, and treat
          prayer requests as confidential: collect only what the pastoral team needs, store it
          securely, and delete it when it is no longer needed.
        </p>
        <p className="text-base leading-relaxed">
          Test every code in the building, in the actual lighting, with the phones congregants
          really use, including older models. Print codes at a size that scans from a seated
          position, place the service-sheet code on the notice sheet and on screen, and put the
          donation and prayer-request codes where people can scan them privately rather than in
          front of a crowd. Update the service-sheet link every week, because a code that opens last
          week&apos;s sheet teaches the congregation to ignore it.
        </p>
        <p className="text-base leading-relaxed">
          A habit that keeps church codes welcoming is the weekly service-sheet check. Before each
          service, scan the service-sheet code and confirm it opens this week&apos;s sheet, with the
          right hymns, readings, and notices. A code that opens last week&apos;s sheet teaches the
          congregation to ignore it, and a newcomer who scans it will conclude the church does not
          pay attention to detail. Also confirm the donation page still explains where gifts go, the
          event page shows the next gathering, and the prayer-request form still states clearly who
          will see each request. Codes that are maintained show the same care as the service itself.
        </p>
      </article>

      <AdSlot id="church-qr-suite-pre-related" format="horizontal-banner" />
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

      <AdSlot id="church-qr-suite-bottom" format="horizontal-banner" />
    </div>
  );
}
