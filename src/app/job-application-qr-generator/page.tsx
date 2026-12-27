'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Briefcase } from 'lucide-react';
import QRCodeLib from 'qrcode';
import { AdSlot } from '@/components/AdSlot';

const FIELDS: Array<{ key: string; label: string; ph: string; kind: string; options?: string[] }> =
  [
    { key: 'jobTitle', label: 'Job title', ph: 'Barista', kind: 'text' },
    { key: 'company', label: 'Company', ph: 'Riverside Coffee Co.', kind: 'text' },
    { key: 'location', label: 'Location', ph: 'Riverside, onsite', kind: 'text' },
    { key: 'jobRef', label: 'Job reference (optional)', ph: 'RC-2026-08', kind: 'text' },
    {
      key: 'applyUrl',
      label: 'Application form URL',
      ph: 'https://example.com/careers/apply',
      kind: 'text',
    },
  ];

const DEFAULTS = { jobTitle: '', company: '', location: '', jobRef: '', applyUrl: '' };

function isValidUrl(v: string) {
  try {
    const u = new URL(v);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

function inputTypeFor(kind: string) {
  if (kind === 'number' || kind === 'date' || kind === 'datetime-local') return kind;
  return 'text';
}

export default function Page() {
  const [form, setForm] = useState<Record<string, string>>(DEFAULTS);
  const [qrUrl, setQrUrl] = useState('');
  const [qrSize, setQrSize] = useState(220);
  const [copied, setCopied] = useState(false);

  const set = (k: string, v: string) => setForm((p) => ({ ...p, [k]: v }));

  const error = useMemo(() => {
    const f = form;
    if (!(f.jobTitle || '').trim()) return 'Enter the job title.';
    if (!(f.company || '').trim()) return 'Enter the company name.';
    if (!isValidUrl(f.applyUrl || ''))
      return 'Enter a valid application form URL starting with https://.';
    return '';
  }, [form]);

  const payload = useMemo(() => {
    const f = form;
    if (error) return '';
    return f.applyUrl;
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
    a.download = 'job-application-qr-generator.png';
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
    a.download = 'job-application-qr-generator.svg';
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
      question: "What does a job application QR code contain?",
      answer:
        "It contains the application form URL exactly as you entered it. The job title, company, location and reference are not encoded. They appear in the preview card so you can print them next to the code, where candidates can read them before deciding to scan.",
    },
    {
      question: "Can I change where the code points after printing?",
      answer:
        "Not inside the code itself. The URL is fixed in the printed pattern. If the URL is a redirect on a domain you control, you can change where that redirect sends people. That is the practical way to reuse a poster for a new vacancy.",
    },
    {
      question: "Does the candidate need an app to apply?",
      answer:
        "No. Modern iPhone and Android cameras read QR codes and open the link in the browser. The application form still has to work well on a phone. If it demands an app install or an account before showing the job, expect people to give up.",
    },
    {
      question: "What size should the code be on a shop window poster?",
      answer:
        "Bigger than a counter card, because people scan from further away. Around 6 cm wide or more is a sensible starting point for a window, with the quiet zone kept clear. Test it from the pavement, through the glass, in daylight and after dark.",
    },
    {
      question: "Should I print the job reference on the poster?",
      answer:
        "Yes, if you use references. Candidates can quote it in a message or on a paper form, and you can tell which poster an application came from if each location gets its own reference or its own form URL.",
    },
    {
      question: "PNG or SVG for a job poster?",
      answer:
        "PNG is fine for A4 and A5 printing at normal sizes. Choose SVG for large posters and banners, because it scales without going soft. Either way, scan a printed proof before the full run, not just the file on screen.",
    },
    {
      question: "What should I do when the vacancy closes?",
      answer:
        "Take the posters down and update the application page to say the role is closed. The code will keep opening the form until the paper is gone, so leaving posters up collects applications nobody will read and annoys the people who sent them.",
    },
  ];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Job Application QR Generator',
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
          { label: 'Job Application QR Generator', href: '/job-application-qr-generator' },
        ]}
      />
      <header className="mb-8">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary mb-3">
          <Briefcase className="w-3.5 h-3.5" />
          <span>Hiring QR Tool</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
          Job Application QR Generator
        </h1>
        <p className="text-muted-foreground text-sm sm:text-base max-w-3xl mt-2 leading-relaxed">
          Create a QR code on a job posting that opens the application form, plus a job card with
          the title, company, and location.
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
                    type={inputTypeFor(fd.kind)}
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
              The QR encodes the application form URL exactly as entered. The job title, company,
              and reference are shown in the preview here and belong on the posting itself.
            </p>
            <Button variant="outline" size="sm" onClick={copyPayload} disabled={!payload}>
              {copied ? 'Copied!' : 'Copy payload'}
            </Button>
          </Card>
        </div>

        <div className="lg:col-span-5 lg:sticky lg:top-20 space-y-4">
          <Card className="p-6 border-primary/30 bg-card shadow-md space-y-5">
            <h2 className="text-lg font-bold">Job Application QR</h2>
            <p className="text-sm text-muted-foreground">Scan to apply for this job</p>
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

          <Card className="p-6 border-border/80 shadow-xs space-y-4">
            <h2 className="text-lg font-bold">Job card</h2>
            <p className="text-sm text-muted-foreground">What candidates check before applying.</p>
            <div className="rounded-xl bg-white p-4 border text-slate-900">
              <p className="text-xl font-bold">{form.jobTitle || 'Job title'}</p>
              <p className="mt-1 text-sm text-slate-600">{form.company || 'Company'}</p>
              {form.location && (
                <p className="mt-1 text-sm text-slate-600">Location: {form.location}</p>
              )}
              {form.jobRef && (
                <p className="mt-1 text-sm text-slate-600">Reference: {form.jobRef}</p>
              )}
              <p className="mt-3 inline-block rounded-full bg-slate-900 px-3 py-1 text-xs font-bold uppercase tracking-wide text-white">
                Scan to apply
              </p>
            </div>
            <div className="space-y-1">
              {FIELDS.filter((fd) => (form[fd.key] || '').trim()).map((fd) => (
                <p key={fd.key} className="text-xs text-slate-700">
                  <span className="font-semibold">{fd.label}: </span>
                  {form[fd.key]}
                </p>
              ))}
            </div>
          </Card>
        </div>
      </div>

      <AdSlot id="job-application-qr-generator-after-tool" format="horizontal-banner" />
      <article className="mt-12 prose dark:prose-invert max-w-none text-slate-700 dark:text-slate-300 space-y-6">
        <h2 className="text-2xl font-bold text-foreground">How to use the Job Application QR Generator</h2>
        <p className="text-base leading-relaxed">A job application QR code is a printed code that opens your application form when a candidate scans it with a phone camera. This generator encodes the application form URL you enter, and nothing else. The job title, company, location and reference you type in appear in the on-screen job card preview, so you can copy that wording onto the poster next to the code.</p>
        <h3 className="text-xl font-semibold text-foreground">How do you make a job application QR code?</h3>
        <ol className="list-decimal pl-6 space-y-2 text-base leading-relaxed">
          <li>Enter the job title and company name. Both are required before the code is generated, because a poster without them tells the reader nothing.</li>
          <li>Add the location and a job reference if you use one. These are optional in the tool, and they show in the preview card.</li>
          <li>Paste the full application form URL, starting with https://. Check the encoded payload box under the form. It shows exactly what the code contains.</li>
          <li>Download the PNG for everyday printing, or the SVG if the poster will be printed large. SVG is a vector file, so it stays sharp at banner size.</li>
          <li>Scan the downloaded code with your own phone before you print a run. Confirm the form that opens is for the right role.</li>
        </ol>
        <p className="text-base leading-relaxed">That last step catches most of the damage. A code that opens last month&rsquo;s vacancy, or a form that asks for a login before it shows the job, will quietly lose you the people who bothered to scan.</p>
        <h3 className="text-xl font-semibold text-foreground">What does the code contain, and what stays on the poster?</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr>
                <th className="border border-border px-3 py-2 text-left">Item</th>
                <th className="border border-border px-3 py-2 text-left">Inside the QR code</th>
                <th className="border border-border px-3 py-2 text-left">Printed next to the code</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="border border-border px-3 py-2">Application form URL</td>
                <td className="border border-border px-3 py-2">Yes, exactly as entered</td>
                <td className="border border-border px-3 py-2">A short readable link helps people who cannot scan</td>
              </tr>
              <tr>
                <td className="border border-border px-3 py-2">Job title and company</td>
                <td className="border border-border px-3 py-2">No</td>
                <td className="border border-border px-3 py-2">Yes, in large type</td>
              </tr>
              <tr>
                <td className="border border-border px-3 py-2">Location and job reference</td>
                <td className="border border-border px-3 py-2">No</td>
                <td className="border border-border px-3 py-2">Yes, so candidates can quote the reference</td>
              </tr>
              <tr>
                <td className="border border-border px-3 py-2">Pay, hours and closing date</td>
                <td className="border border-border px-3 py-2">No</td>
                <td className="border border-border px-3 py-2">Yes, if you want the right people to apply</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="text-base leading-relaxed">Keeping the payload to one URL is deliberate. A short payload makes a simpler pattern of modules, and simpler patterns scan more reliably from a distance, at an angle, or through a shop window. If you cram the whole job description into the code, you get a dense grid that needs a steady hand and good light. The poster carries the words. The code carries the link.</p>
        <h3 className="text-xl font-semibold text-foreground">Where does a hiring QR code actually work?</h3>
        <p className="text-base leading-relaxed">It works where the reader is standing still with a phone in hand and no keyboard nearby. Shop windows, noticeboards, careers-fair tables, staff-room doors and the back of a delivery van all fit. It works less well in an email or on a web page, where the reader is already on a device and a plain link or button is faster than asking them to find another phone to scan their own screen.</p>
        <p className="text-base leading-relaxed">Think about who you are trying to reach. For local, hourly and walk-in roles, the person passing your window may be your best applicant, and they will not type a long careers URL from memory. For office roles advertised online, the code adds little. Put it where paper is already doing the work.</p>
        <h3 className="text-xl font-semibold text-foreground">What should the application form ask for?</h3>
        <p className="text-base leading-relaxed">Less than you think. Someone scanning a poster is standing up, possibly in a queue, possibly with one hand free. If the first screen asks for a full work history, two references and a cover letter, most people will close it and mean to come back later. Later rarely happens.</p>
        <ul className="list-disc pl-6 space-y-2 text-base leading-relaxed">
          <li>Ask for name, phone or email, and availability first. You can collect the rest once you know the person is real and interested.</li>
          <li>Make CV upload optional at this stage, or accept a photo of a CV. Many candidates do not keep a PDF on their phone.</li>
          <li>Show the pay, hours and location near the top of the form, not after ten questions. People scan to check whether the job fits their life.</li>
          <li>Test the form on a phone over mobile data, not just on office Wi-Fi. Slow pages and tiny tap targets kill more applications than bad wording does.</li>
        </ul>
        <p className="text-base leading-relaxed">If your applicant tracking system gives you a long, ugly URL, use it anyway, or put a short redirect on your own domain in front of it. What matters is that the address stays alive for as long as the poster is up. A redirect you control also lets you point the same printed code at a new vacancy later, without reprinting.</p>
        <h3 className="text-xl font-semibold text-foreground">How big should the code be on the poster?</h3>
        <p className="text-base leading-relaxed">Size follows scanning distance. A code on a counter card, read from arm&rsquo;s length, can be about 2 to 3 cm wide. A window poster read from the pavement needs to be bigger, often 6 cm or more, because the reader may be a metre or two away and unwilling to press their face to the glass. Keep the blank margin around the code, the quiet zone, clear of text and borders. Print dark modules on a light background. Our <a href="/qr-size-calculator" className="underline">QR size calculator</a> works through the distance maths if you want a number for a specific placement.</p>
        <p className="text-base leading-relaxed">Glossy lamination looks tidy and reflects ceiling lights straight into the camera. If the poster sits behind glass or plastic, test the scan through that layer, in the actual light, before you commit to a print run.</p>
        <h3 className="text-xl font-semibold text-foreground">What happens when the role is filled?</h3>
        <p className="text-base leading-relaxed">The printed code keeps working until somebody takes the poster down. That is the part people forget. Update the application page to say the role is closed, and pull the posters the same day. Applying for a job that closed weeks ago is a bad first impression of your company, and it wastes the candidate&rsquo;s time for nothing.</p>
        <p className="text-base leading-relaxed">If you hire for the same role often, keep one stable application address and reuse the poster. Change what the page says, not the code. If each vacancy gets its own form URL, print the closing date on the poster and treat removal as part of the hiring checklist, alongside telling the unsuccessful applicants.</p>
        <h3 className="text-xl font-semibold text-foreground">One poster per role, or one code for every vacancy?</h3>
        <p className="text-base leading-relaxed">One code per role is clearer for the candidate. They scan and land on the exact form, with the title they just read at the top of the page. It also tells you which poster produced which application, if each location or role uses its own form address. The cost is admin: more posters to print, date and remember to take down.</p>
        <p className="text-base leading-relaxed">A single code to a general vacancies page is easier to maintain and never points at a closed role, but it makes the candidate do the searching you could have done for them. A middle path works well for small employers: one stable application address per location, with the current roles listed on that page and the poster naming the role in large type. Whichever you choose, the rule is the same. What the poster promises is what the scan must deliver, first screen, no hunting.</p>
        <h3 className="text-xl font-semibold text-foreground">Common mistakes with job poster QR codes</h3>
        <ul className="list-disc pl-6 space-y-2 text-base leading-relaxed">
          <li>Linking to the company homepage instead of the application form. The candidate then has to hunt for the vacancy, and many will not.</li>
          <li>Printing the code too small, or cropping the quiet zone when the poster is trimmed.</li>
          <li>Forgetting the readable details. Someone without a smartphone, or with a cracked camera, should still be able to apply.</li>
          <li>Leaving the poster up after the closing date, with a form that still accepts applications nobody will read.</li>
          <li>Never scanning the final printed copy. The file on your screen is not what the public sees.</li>
        </ul>
        <p className="text-base leading-relaxed">If you also hand out business cards at hiring events, a <a href="/vcard-qr-code-generator" className="underline">vCard QR code</a> saves your contact details to a phone in one scan. For a general link with no job details attached, the <a href="/url-qr-code-generator" className="underline">URL QR code generator</a> does the same job with fewer fields. And before a big print run, run the poster past the <a href="/printed-qr-tester" className="underline">printed QR tester</a> checklist.</p>
        <AdSlot id="job-application-qr-generator-in-content" format="in-article" />
      </article>

      <AdSlot id="job-application-qr-generator-pre-related" format="horizontal-banner" />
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

      <AdSlot id="job-application-qr-generator-bottom" format="horizontal-banner" />
    </div>
  );
}
