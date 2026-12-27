'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Luggage } from 'lucide-react';
import QRCodeLib from 'qrcode';
import { AdSlot } from '@/components/AdSlot';

const FIELDS = [
  { key: 'ownerName', label: 'Owner name', ph: 'Alex Morgan', kind: 'text' },
  { key: 'phone', label: 'Contact phone', ph: '+1 555 123 4567', kind: 'text' },
  { key: 'flight', label: 'Flight', ph: 'AB 1234', kind: 'text' },
  { key: 'destination', label: 'Destination', ph: 'Lisbon', kind: 'text' },
  { key: 'email', label: 'Contact email (optional)', ph: 'alex@example.com', kind: 'text' },
];

const DEFAULTS = { ownerName: '', phone: '', flight: '', destination: '', email: '' };

export default function Page() {
  const [form, setForm] = useState<Record<string, string>>(DEFAULTS);
  const [qrUrl, setQrUrl] = useState('');
  const [qrSize, setQrSize] = useState(220);
  const [copied, setCopied] = useState(false);
  const set = (k: string, v: string) => setForm((p) => ({ ...p, [k]: v }));

  const error = useMemo(() => {
    const f = form;
    if (!(f.ownerName || '').trim()) return 'Enter the owner name.';
    if (!(f.phone || '').trim() && !(f.email || '').trim())
      return 'Enter a contact phone or email so a finder can reach you.';
    return '';
  }, [form]);

  const payload = useMemo(() => {
    const f = form;
    if (error) return '';
    try {
      const lines = ['LUGGAGE TAG', 'Owner: ' + (f.ownerName || '').trim()];
      if ((f.phone || '').trim()) lines.push('Phone: ' + (f.phone || '').trim());
      if ((f.email || '').trim()) lines.push('Email: ' + (f.email || '').trim());
      if ((f.flight || '').trim()) lines.push('Flight: ' + (f.flight || '').trim());
      if ((f.destination || '').trim()) lines.push('Destination: ' + (f.destination || '').trim());
      return lines.join('\n');
    } catch {
      return '';
    }
  }, [form, error]);

  useEffect(() => {
    let live = true;
    if (!payload) return;
    QRCodeLib.toDataURL(payload, { width: 512, margin: 2, errorCorrectionLevel: 'M' })
      .then((u) => {
        if (live) setQrUrl(u);
      })
      .catch(() => {
        if (live) setQrUrl('');
      });
    return () => {
      live = false;
    };
  }, [payload]);

  const downloadPng = () => {
    if (!payload || !qrUrl) return;
    const a = document.createElement('a');
    a.href = qrUrl;
    a.download = 'luggage-tag-qr-generator.png';
    a.click();
  };
  const downloadSvg = async () => {
    if (!payload) return;
    const svg = await QRCodeLib.toString(payload, {
      type: 'svg',
      margin: 2,
      errorCorrectionLevel: 'M',
    });
    const blob = new Blob([svg], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'luggage-tag-qr-generator.svg';
    a.click();
    URL.revokeObjectURL(url);
  };
  const copyPayload = async () => {
    if (!payload) return;
    await navigator.clipboard.writeText(payload);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const faqs = [
    {
      question: "What happens when someone scans a luggage tag QR code?",
      answer:
        "The phone shows the tag details as plain text: owner name, phone or email, and flight and destination if you added them. No app and no website are involved, so it works in a baggage hall with poor signal. The finder then calls or emails you.",
    },
    {
      question: "Should I put my home address on the tag?",
      answer:
        "No. A phone number or email is enough for a finder to reach you. Your home address tells a stranger where you live and, while you are travelling, that the house may be empty. Leave it off the code and off the printed tag.",
    },
    {
      question: "Does a QR luggage tag replace the airline tag?",
      answer:
        "No. The airline tag routes the bag through the airport system. Your QR tag is a backup for when the airline tag tears off or becomes unreadable. Keep both, and put a second copy of your details inside the bag.",
    },
    {
      question: "Can I update the details after printing?",
      answer:
        "No. The text is fixed in the printed pattern, because there is no website behind the code. If your number changes, generate and print a new tag. That is also why long-lived contact details belong on the tag, not trip-specific ones alone.",
    },
    {
      question: "How big should the QR code be on a luggage tag?",
      answer:
        "At least 2 cm wide, larger if the tag has room. Keep the blank quiet zone around it clear, print dark on light, and avoid folds and curved edges. Scan the finished tag at arm's length before you travel.",
    },
    {
      question: "What is the best material for a printed luggage tag?",
      answer:
        "Laminated card or a card inside a clear holder survives rain and handling better than bare paper. Rigid plastic lasts longer still. Whatever you choose, test the scan under bright light, because glossy and shiny surfaces can reflect into the camera.",
    },
    {
      question: "Should the tag show my flight and destination?",
      answer:
        "It can help airline staff match a found bag to a route, and both fields are optional here. Update or replace the tag when the trip changes. An old destination on a tag can send a helpful finder in the wrong direction.",
    },
  ];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Luggage Tag QR Generator',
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
          { label: 'Luggage Tag QR Generator', href: '/luggage-tag-qr-generator' },
        ]}
      />
      <header className="mb-8">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary mb-3">
          <Luggage className="w-3.5 h-3.5" />
          <span>Travel QR Tool</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
          Luggage Tag QR Generator
        </h1>
        <p className="text-muted-foreground text-sm sm:text-base max-w-3xl mt-2 leading-relaxed">
          Create a QR code for a luggage tag with the owner and itinerary on it, plus a printable
          tag preview. A finder who scans it sees how to reach you.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-6">
          <Card className="p-6 border-border/80 shadow-xs space-y-5">
            <h2 className="text-lg font-bold">Enter the details</h2>
            {FIELDS.map(
              (fd: {
                key: string;
                label: string;
                ph: string;
                kind: string;
                options?: string[];
              }) => (
                <div key={fd.key} className="space-y-2">
                  <Label htmlFor={fd.key}>{fd.label}</Label>
                  {fd.kind === 'textarea' ? (
                    <textarea
                      id={fd.key}
                      value={form[fd.key] || ''}
                      onChange={(e) => set(fd.key, e.target.value)}
                      placeholder={fd.ph}
                      rows={3}
                      className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    />
                  ) : fd.kind === 'select' ? (
                    <select
                      id={fd.key}
                      value={form[fd.key] || ''}
                      onChange={(e) => set(fd.key, e.target.value)}
                      className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    >
                      {(fd.options || []).map((o) => (
                        <option key={o} value={o}>
                          {o}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <Input
                      id={fd.key}
                      type={
                        fd.kind === 'number'
                          ? 'number'
                          : fd.kind === 'datetime-local' || fd.kind === 'date'
                            ? fd.kind
                            : 'text'
                      }
                      value={form[fd.key] || ''}
                      onChange={(e) => set(fd.key, e.target.value)}
                      placeholder={fd.ph}
                    />
                  )}
                </div>
              )
            )}
            <div className="space-y-2">
              <Label>QR preview size: {qrSize}px</Label>
              <Slider
                value={[qrSize]}
                min={140}
                max={320}
                step={10}
                onValueChange={([v]) => setQrSize(v)}
              />
            </div>
            {error && (
              <p className="text-sm text-red-600 dark:text-red-400" role="alert">
                {error}
              </p>
            )}
          </Card>

          <Card className="p-6 border-border/80 shadow-xs space-y-3">
            <h2 className="text-lg font-bold">Encoded payload</h2>
            <p className="text-xs text-muted-foreground">
              This is exactly what the QR code contains. Check it before printing.
            </p>
            <pre className="whitespace-pre-wrap break-all rounded-md bg-muted p-3 text-xs font-mono">
              {payload || 'Fill in the fields above to generate the payload.'}
            </pre>
            <p className="text-xs text-muted-foreground">
              Encoded as plain text with the tag details. Any QR scanner can read it — no special
              app is needed.
            </p>
            <Button variant="outline" size="sm" onClick={copyPayload} disabled={!payload}>
              {copied ? 'Copied!' : 'Copy payload'}
            </Button>
          </Card>
        </div>

        <div className="lg:col-span-5 lg:sticky lg:top-20 space-y-4">
          <Card className="p-6 border-primary/30 bg-card shadow-md space-y-5">
            <h2 className="text-lg font-bold">Luggage Tag</h2>
            <p className="text-sm text-muted-foreground">Scan to see the owner details</p>
            <div className="rounded-xl bg-white p-4 text-center border">
              {payload && qrUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={qrUrl}
                  alt="Generated QR code"
                  style={{ width: qrSize, height: qrSize }}
                  className="mx-auto"
                />
              ) : (
                <div
                  className="flex items-center justify-center text-sm text-muted-foreground"
                  style={{ height: qrSize }}
                >
                  Enter valid details to generate your QR code.
                </div>
              )}
              <div className="mt-3 text-left space-y-1 border-t border-dashed border-slate-300 pt-2">
                <p className="text-sm font-bold text-slate-900">{form.ownerName}</p>
                {form.flight.trim() && (
                  <p className="text-xs text-slate-700">
                    <span className="font-semibold">Flight: </span>
                    {form.flight}
                  </p>
                )}
                {form.destination.trim() && (
                  <p className="text-xs text-slate-700">
                    <span className="font-semibold">Destination: </span>
                    {form.destination}
                  </p>
                )}
                {form.phone.trim() && (
                  <p className="text-xs text-slate-700">
                    <span className="font-semibold">Phone: </span>
                    {form.phone}
                  </p>
                )}
                {form.email.trim() && (
                  <p className="text-xs text-slate-700">
                    <span className="font-semibold">Email: </span>
                    {form.email}
                  </p>
                )}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Button onClick={downloadPng} disabled={!payload || !qrUrl} className="text-xs">
                Download PNG
              </Button>
              <Button
                variant="outline"
                onClick={downloadSvg}
                disabled={!payload}
                className="text-xs"
              >
                Download SVG
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              PNG is best for everyday printing. SVG stays sharp at poster and banner sizes.
            </p>
          </Card>
        </div>
      </div>

      <AdSlot id="luggage-tag-qr-generator-after-tool" format="horizontal-banner" />
      <article className="mt-12 prose dark:prose-invert max-w-none text-slate-700 dark:text-slate-300 space-y-6">
        <h2 className="text-2xl font-bold text-foreground">How to use the Luggage Tag QR Generator</h2>
        <p className="text-base leading-relaxed">A luggage tag QR code stores your contact details as plain text inside the code itself. When someone finds your bag and scans the tag with a phone camera, they see your name and how to reach you. There is no website behind it and no account to sign into. This generator builds that text from the fields you enter: owner name, phone, email, flight and destination.</p>
        <h3 className="text-xl font-semibold text-foreground">How do you make a luggage tag QR code?</h3>
        <ol className="list-decimal pl-6 space-y-2 text-base leading-relaxed">
          <li>Enter your name and at least one contact method, a phone number or an email address. The tool will not generate a code without one, because a tag nobody can act on is decoration.</li>
          <li>Add your flight and destination if you want them on the tag. Both are optional, and both go into the encoded text.</li>
          <li>Read the encoded payload box. It shows the exact lines a finder will see, in order. Fix typos there, not after printing.</li>
          <li>Download the PNG for a home printer, or the SVG if a print shop is making the tag.</li>
          <li>Print it, attach it to the bag, and scan it yourself. Then scan it again after the tag has been handled a bit.</li>
        </ol>
        <p className="text-base leading-relaxed">Use a phone number in international format, with the country code, if you travel abroad. A finder in another country cannot dial a local-format number, and they are unlikely to guess the missing digits while standing in a baggage hall.</p>
        <h3 className="text-xl font-semibold text-foreground">What goes inside the code?</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr>
                <th className="border border-border px-3 py-2 text-left">Field</th>
                <th className="border border-border px-3 py-2 text-left">Required</th>
                <th className="border border-border px-3 py-2 text-left">What a finder sees</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="border border-border px-3 py-2">Owner name</td>
                <td className="border border-border px-3 py-2">Yes</td>
                <td className="border border-border px-3 py-2">Owner: your name</td>
              </tr>
              <tr>
                <td className="border border-border px-3 py-2">Contact phone</td>
                <td className="border border-border px-3 py-2">Phone or email required</td>
                <td className="border border-border px-3 py-2">Phone: the number as entered</td>
              </tr>
              <tr>
                <td className="border border-border px-3 py-2">Contact email</td>
                <td className="border border-border px-3 py-2">Phone or email required</td>
                <td className="border border-border px-3 py-2">Email: the address as entered</td>
              </tr>
              <tr>
                <td className="border border-border px-3 py-2">Flight</td>
                <td className="border border-border px-3 py-2">No</td>
                <td className="border border-border px-3 py-2">Flight: for example AB 1234</td>
              </tr>
              <tr>
                <td className="border border-border px-3 py-2">Destination</td>
                <td className="border border-border px-3 py-2">No</td>
                <td className="border border-border px-3 py-2">Destination: the city you entered</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="text-base leading-relaxed">Because the details live in the code as text, the tag works with no mobile signal, no Wi-Fi and no login. That is the advantage over a code that links to a web page. The trade-off is that the text is fixed once printed. If you change your number, you print a new tag. For most people that is a fair swap, and it is why the details should be ones that stay true for years, not just for one trip.</p>
        <h3 className="text-xl font-semibold text-foreground">What should you leave off the tag?</h3>
        <p className="text-base leading-relaxed">Your home address. A finder needs a way to reach you, not a map to your empty house. The same goes for your full itinerary, hotel name and dates, and anything else that tells a stranger where you will be and when. Name, phone, email and destination city are enough for an honest person to help, and they give a dishonest one very little.</p>
        <p className="text-base leading-relaxed">Think about the email address too. If you would rather not put your main inbox on a bag that passes through many hands, use a secondary address you actually check while travelling. A tag that reaches an inbox you open once a month helps nobody.</p>
        <h3 className="text-xl font-semibold text-foreground">Does this replace the airline bag tag?</h3>
        <p className="text-base leading-relaxed">No. The airline tag is what routes your bag through the airport system, and check-in staff will attach their own regardless of what you have on the handle. Your QR tag is the backup. Airline tags tear off, get wet and end up on the belt. When that happens, your tag is the thing that connects the bag to a person who can be called.</p>
        <p className="text-base leading-relaxed">Put a tag on the outside and a second copy inside the bag, on top of your clothes. If the outside tag is ripped off, whoever opens the bag to identify it finds the inside one. Print your name and phone number as readable text next to the code as well. Some finders will not scan anything, and a code can get scratched past reading while plain text survives.</p>
        <h3 className="text-xl font-semibold text-foreground">How big should the code be, and what should you print it on?</h3>
        <p className="text-base leading-relaxed">At least 2 cm wide, and bigger if the tag allows it. A finder will scan at arm&rsquo;s length, possibly in poor light, possibly with a bag that will not sit still. Keep the quiet zone, the blank margin around the code, clear of stitching, borders and text. Dark modules on a light background scan best. Avoid printing the code across a fold or a curved edge, because bending the grid makes the camera work harder.</p>
        <p className="text-base leading-relaxed">Paper tags die young. Laminate them, or print on card and slip it into a clear tag holder. Tags get rained on, dragged and crushed under other bags. If you travel often, a rigid plastic or metal tag with the code printed or engraved lasts longer, but test the scan before you pay for engraving. Shiny surfaces reflect, and a code that looks sharp to your eye can still refuse to scan under airport lighting. The <a href="/qr-size-calculator" className="underline">QR size calculator</a> helps if you are choosing between tag sizes.</p>
        <h3 className="text-xl font-semibold text-foreground">What if the finder does not scan codes?</h3>
        <p className="text-base leading-relaxed">Some people will not, and some phones are too old or too damaged. That is why the readable text on the tag matters as much as the code. Print your name and phone number in plain letters next to the QR code, large enough to read without glasses in bad light. The code is the fast route. The text is the route that always works.</p>
        <p className="text-base leading-relaxed">The same thinking applies inside the bag. A card with your name, phone and email, sitting on top of your clothes, costs nothing and survives the outside tag being torn off entirely. Airlines open unidentified bags to look for exactly this kind of clue. Make it easy to find, and make the phone number on it the one you will actually answer while travelling, not a landline at home.</p>
        <p className="text-base leading-relaxed">Children&rsquo;s bags, sports kit and instrument cases benefit from the same tag, with a parent&rsquo;s or owner&rsquo;s number on it. School bags get left on trains. Kit bags all look alike in a changing room. A name and a reachable number, in text and in a code, turn a lost bag into a phone call instead of a trip to a lost property office.</p>
        <h3 className="text-xl font-semibold text-foreground">When should you update the tag?</h3>
        <ul className="list-disc pl-6 space-y-2 text-base leading-relaxed">
          <li>When your phone number or email changes. The old tag points at a stranger, or at nobody.</li>
          <li>When the flight and destination on the tag are from a finished trip. Stale details confuse the finder and can send your bag to the wrong city.</li>
          <li>When the printed code is scratched, faded or peeling. Scan it before each trip. It takes five seconds.</li>
          <li>When you lend the bag to someone else. Their bag, their tag, or no tag at all.</li>
        </ul>
        <p className="text-base leading-relaxed">If you would rather the scan saved your details straight into a phone&rsquo;s contacts, a <a href="/vcard-qr-code-generator" className="underline">vCard QR code</a> does that, at the cost of a denser code. For a pet that travels, or a pet that simply wanders, the <a href="/pet-tag-qr" className="underline">pet tag QR</a> page covers the same idea at collar size. Before printing a batch of tags for the whole family, check the proof with the <a href="/printed-qr-tester" className="underline">printed QR tester</a>.</p>
        <AdSlot id="luggage-tag-qr-generator-in-content" format="in-article" />
      </article>

      <AdSlot id="luggage-tag-qr-generator-pre-related" format="horizontal-banner" />
      <section className="mt-12 pt-8 border-t border-border/60">
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight mb-6">
          Frequently Asked Questions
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

      <AdSlot id="luggage-tag-qr-generator-bottom" format="horizontal-banner" />
    </div>
  );
}
