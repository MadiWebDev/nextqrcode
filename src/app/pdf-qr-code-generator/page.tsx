'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { FileText } from 'lucide-react';
import QRCodeLib from 'qrcode';
import { AdSlot } from '@/components/AdSlot';

type FieldDef = { key: string; label: string; ph: string; kind: string; options?: string[] };

const FIELDS: FieldDef[] = [
  { key: 'docTitle', label: 'Document title', ph: 'Product catalogue 2027', kind: 'text' },
  { key: 'pdfUrl', label: 'PDF URL', ph: 'https://example.com/catalogue.pdf', kind: 'text' },
  {
    key: 'note',
    label: 'Print note for readers',
    ph: 'Scan to view or download the full PDF.',
    kind: 'text',
  },
];

const DEFAULTS: Record<string, string> = { docTitle: '', pdfUrl: '', note: '' };

export default function Page() {
  const [form, setForm] = useState<Record<string, string>>(DEFAULTS);
  const [qrUrl, setQrUrl] = useState('');
  const [qrSize, setQrSize] = useState(220);
  const [copied, setCopied] = useState(false);
  const set = (k: string, v: string) => setForm((p) => ({ ...p, [k]: v }));

  const error = useMemo(() => {
    const f = form;
    if (!(f.pdfUrl || '').startsWith('http')) return 'Enter a full PDF URL starting with https://.';
    return '';
  }, [form]);

  const payload = useMemo(() => {
    const f = form;
    if (error) return '';
    try {
      return (f.pdfUrl || '').trim();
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
    a.download = 'pdf-qr-code-generator.png';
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
    a.download = 'pdf-qr-code-generator.svg';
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
      question: "Can a QR code contain the PDF file itself?",
      answer:
        "No. QR codes hold text, and a PDF is far too large to fit. A PDF QR code always contains a link to a PDF hosted online. If that file moves or is deleted, the printed code stops working, so host it somewhere stable that you control.",
    },
    {
      question: "Does this generator upload or host my PDF?",
      answer:
        "No. You enter the URL of a PDF that is already online, and the generator makes a code pointing at it. Hosting, file size limits and how long the link stays live depend on where you put the file, not on this page.",
    },
    {
      question: "Why does my PDF QR code open a login page?",
      answer:
        "The file is probably behind a sign-in or a private sharing setting. It opened for you because you were logged in. Test the link in a private browser window, or on a phone that has never signed into the account, before printing.",
    },
    {
      question: "How do I update the PDF after printing the code?",
      answer:
        "Replace the file at the same URL, keeping the address identical, and the printed code opens the new version. If the address must change, use a redirect on a domain you control and point it at the new file. The code itself cannot be edited.",
    },
    {
      question: "What size should a PDF QR code be in print?",
      answer:
        "About 2 to 3 cm wide for menus, flyers and other hand-held print, and larger for posters read from a distance. Keep the blank quiet zone around the code clear, print dark on light, and scan a printed proof before the full run.",
    },
    {
      question: "PNG or SVG for a PDF QR code?",
      answer:
        "PNG suits everyday printing at normal sizes. SVG is a vector file that stays sharp on posters, banners and packaging. Both contain the same link. What matters more is testing the printed proof on a real phone.",
    },
    {
      question: "Why is the PDF slow to open after scanning?",
      answer:
        "Usually the file is large, the reader is on mobile data, or both. Compress the PDF, remove pages readers do not need, and make sure the text is selectable rather than scanned images. Test with Wi-Fi off to see what readers see.",
    },
  ];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'PDF QR Code Generator',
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
          { label: 'PDF QR Code Generator', href: '/pdf-qr-code-generator' },
        ]}
      />
      <header className="mb-8">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary mb-3">
          <FileText className="w-3.5 h-3.5" />
          <span>Document QR Tool</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
          PDF QR Code Generator
        </h1>
        <p className="text-muted-foreground text-sm sm:text-base max-w-3xl mt-2 leading-relaxed">
          Create a QR code that opens a hosted PDF — a brochure, menu, manual or report — so readers
          can view or download it on their phone.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-6">
          <Card className="p-6 border-border/80 shadow-xs space-y-5">
            <h2 className="text-lg font-bold">Enter the details</h2>
            {FIELDS.map((fd) => (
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
                    type={fd.kind === 'datetime-local' || fd.kind === 'date' ? fd.kind : 'text'}
                    value={form[fd.key] || ''}
                    onChange={(e) => set(fd.key, e.target.value)}
                    placeholder={fd.ph}
                  />
                )}
              </div>
            ))}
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
              Encoded as a link to the hosted PDF. The PDF must be publicly reachable; a QR code
              cannot carry the file itself.
            </p>
            <Button variant="outline" size="sm" onClick={copyPayload} disabled={!payload}>
              {copied ? 'Copied!' : 'Copy payload'}
            </Button>
          </Card>
        </div>

        <div className="lg:col-span-5 lg:sticky lg:top-20 space-y-4">
          <Card className="p-6 border-primary/30 bg-card shadow-md space-y-5">
            <h2 className="text-lg font-bold">PDF document</h2>
            <p className="text-sm text-muted-foreground">Scan to view or download</p>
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
              <div className="mt-3 text-left space-y-1">
                {FIELDS.filter((fd) => (form[fd.key] || '').trim()).map((fd) => (
                  <p key={fd.key} className="text-xs text-slate-700">
                    <span className="font-semibold">{fd.label}: </span>
                    {form[fd.key]}
                  </p>
                ))}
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

      <AdSlot id="pdf-qr-code-generator-after-tool" format="horizontal-banner" />

      <article className="mt-12 prose dark:prose-invert max-w-none text-slate-700 dark:text-slate-300 space-y-6">
        <h2 className="text-2xl font-bold text-foreground">How to use the PDF QR Code Generator</h2>
        <p className="text-base leading-relaxed">A PDF QR code is a QR code that opens a PDF file when scanned. The code itself holds a link, not the document. You host the PDF somewhere public, paste its URL into this generator, and the code you download points at that address. Readers scan the printed code and the PDF opens on their phone, ready to read or save.</p>
        <h3 className="text-xl font-semibold text-foreground">How do you make a QR code for a PDF?</h3>
        <ol className="list-decimal pl-6 space-y-2 text-base leading-relaxed">
          <li>Put the PDF online at a public address you control, such as your own website. Open the link in a private browser window to confirm it loads without a login.</li>
          <li>Enter a document title and the full PDF URL, starting with https://. Add a print note if you want wording for the page, such as what the reader gets after scanning.</li>
          <li>Check the encoded payload box. It shows the exact URL inside the code. One wrong character sends readers to the wrong place, or nowhere.</li>
          <li>Download the PNG for normal print sizes, or the SVG for posters and banners.</li>
          <li>Print one proof, scan it with a phone on mobile data, and read the PDF the way a stranger would.</li>
        </ol>
        <p className="text-base leading-relaxed">This page does not upload or host your PDF. It turns a link you already have into a code. Where the file lives, how long it stays there and who can open it are down to the hosting you choose, so pick somewhere stable before you print anything with the code on it.</p>
        <h3 className="text-xl font-semibold text-foreground">Why can the PDF not live inside the code?</h3>
        <p className="text-base leading-relaxed">QR codes hold text. Even a dense code holds only a few thousand characters, and a real PDF is far bigger than that. So every PDF QR code is a link, whether the tool that made it says so or not. That has one practical consequence: if the file moves, is renamed or is deleted, every printed code pointing at it stops working. There is no copy hidden in the pattern to fall back on.</p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr>
                <th className="border border-border px-3 py-2 text-left">Choice</th>
                <th className="border border-border px-3 py-2 text-left">What the reader gets</th>
                <th className="border border-border px-3 py-2 text-left">What can go wrong</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="border border-border px-3 py-2">PDF on your own website</td>
                <td className="border border-border px-3 py-2">A stable address you control</td>
                <td className="border border-border px-3 py-2">Breaks if you redesign the site and drop the file</td>
              </tr>
              <tr>
                <td className="border border-border px-3 py-2">PDF on a file-sharing service</td>
                <td className="border border-border px-3 py-2">A quick link, no website needed</td>
                <td className="border border-border px-3 py-2">Sharing links can expire or demand a login</td>
              </tr>
              <tr>
                <td className="border border-border px-3 py-2">Short redirect on your domain</td>
                <td className="border border-border px-3 py-2">A short code, and you can retarget it</td>
                <td className="border border-border px-3 py-2">One more thing to maintain, but the printed code survives a file move</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="text-base leading-relaxed">The redirect row is worth a second look if the code will be printed on something long-lived, like packaging, a manual or a sign. Print the redirect address in the code, point the redirect at today&rsquo;s PDF, and when the document is revised you update the redirect instead of reprinting. For a one-off flyer, a direct link is fine.</p>
        <h3 className="text-xl font-semibold text-foreground">What makes a PDF work well after a scan?</h3>
        <p className="text-base leading-relaxed">The reader is on a phone, often on mobile data, often standing up. A 40-page catalogue that takes a minute to load will be abandoned, however good it looks on your monitor. Compress the file before you host it. Check that the text is real, selectable text rather than a scanned image of text, so readers can search it and zoom without it turning to mush. If only two pages matter, host those two pages as their own PDF instead of making everyone download the whole report.</p>
        <ul className="list-disc pl-6 space-y-2 text-base leading-relaxed">
          <li>Name the file something human. Readers see the filename when they save it, and catalogue-2027.pdf beats final-v3-USE-THIS.pdf.</li>
          <li>Put the document title and date on the first page. People save PDFs and open them weeks later with no memory of where they came from.</li>
          <li>Keep links inside the PDF working. A scanned reader who taps your email address or booking link should land somewhere real.</li>
          <li>Test on a phone with Wi-Fi off. That is the connection your readers actually have.</li>
        </ul>
        <h3 className="text-xl font-semibold text-foreground">Where do PDF QR codes earn their place?</h3>
        <p className="text-base leading-relaxed">Menus, product manuals, price lists, brochures, reports, instruction sheets and event programmes are the usual cases. The pattern is the same each time: paper that is cheap to print, pointing at a document that is too long, too changeable or too expensive to print in full. A restaurant can reprint a table card in minutes when the menu PDF changes. A manufacturer can put one code on the box and update the manual online when a step changes.</p>
        <p className="text-base leading-relaxed">Say what the scan gives, in words next to the code. &ldquo;Scan for the full menu&rdquo; or &ldquo;Scan to download the manual (PDF)&rdquo; tells the reader what is coming, including that a file will open. A bare code with no explanation gets ignored, and fairly so. People have learned that unknown codes can lead anywhere.</p>
        <h3 className="text-xl font-semibold text-foreground">How big should the code be, and how do you test it?</h3>
        <p className="text-base leading-relaxed">For hand-held print, a menu or flyer, about 2 to 3 cm wide scans comfortably. Posters and signs read from further away need more. The <a href="/qr-size-calculator" className="underline">QR size calculator</a> gives a size for a given scanning distance. Keep the quiet zone clear, print dark on light, and keep the code off folds, curves and glossy patches that throw reflections into the camera.</p>
        <p className="text-base leading-relaxed">Then test the whole journey, not just the beep. Scan the printed proof with an iPhone and an Android phone if you can. Time how long the PDF takes to appear. Read the first page at phone size. If any step annoys you, it will annoy your readers more, because they did not make the thing and owe it no patience.</p>
        <h3 className="text-xl font-semibold text-foreground">Should the link go straight to the PDF, or to a landing page?</h3>
        <p className="text-base leading-relaxed">Straight to the PDF is what most readers expect, and it is one tap fewer. It suits menus, manuals and price lists, where the document is the whole point. A landing page earns its extra tap when the reader needs a choice first: several languages, several models, or a short summary before a long report. It also gives you somewhere to put a phone number and a readable link for people who cannot scan.</p>
        <p className="text-base leading-relaxed">What does not work is the surprise. If the words next to the code promise a menu and the scan opens a newsletter signup, or a file download with no explanation, people back out and remember the trick. Name the document, name the format, and deliver exactly that. Trust is the whole reason a stranger points a camera at your printed square in the first place.</p>
        <h3 className="text-xl font-semibold text-foreground">Common mistakes with PDF QR codes</h3>
        <ul className="list-disc pl-6 space-y-2 text-base leading-relaxed">
          <li>Linking to a file that needs a login, or a sharing link set to private. It works for you because you are signed in. It fails for everyone else.</li>
          <li>Printing the code, then replacing the PDF at a new address during a website tidy-up.</li>
          <li>Hosting a huge, uncompressed file and blaming readers for not waiting.</li>
          <li>Forgetting the words around the code, so nobody knows a PDF is on the other side.</li>
          <li>Using a link shortener you do not control, which can expire, change its terms or show an advert first.</li>
        </ul>
        <p className="text-base leading-relaxed">If the destination is a web page rather than a document, the <a href="/url-qr-code-generator" className="underline">URL QR code generator</a> is the plainer tool. If readers should save your contact details instead of opening a file, use a <a href="/vcard-qr-code-generator" className="underline">vCard QR code</a>. And if you are unsure whether a printed code is safe to scan, the <a href="/qr-safety-checker" className="underline">QR safety checker</a> explains what to look at.</p>
        <AdSlot id="pdf-qr-code-generator-in-content" format="in-article" />
      </article>

      <AdSlot id="pdf-qr-code-generator-pre-related" format="horizontal-banner" />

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

      <AdSlot id="pdf-qr-code-generator-bottom" format="horizontal-banner" />
    </div>
  );
}
