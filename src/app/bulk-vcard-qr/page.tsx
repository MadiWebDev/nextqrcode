'use client';

import React, { useState, useRef } from 'react';
import QRCode from 'qrcode';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { AdSlot } from '@/components/AdSlot';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Users,
  Upload,
  Download,
  FileSpreadsheet,
  Printer,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';

import { JsonLd } from '@/lib/seo/jsonld';
interface VCardRow {
  firstName: string;
  lastName: string;
  org: string;
  title: string;
  phone: string;
  email: string;
  url: string;
  qrUrl?: string;
}

const SAMPLE_CSV = `FirstName,LastName,Organization,Title,Phone,Email,URL
Sarah,Connor,Cyberdyne Systems,Head of Security,+15551234567,sarah@example.com,https://example.com
Alexander,Hamilton,Treasury Inc,Director of Finance,+15559876543,alex@treasury.org,https://treasury.org
Elena,Rostova,Global Logistics,Supply Chain Architect,+15553334444,elena@global.com,https://global.com`;

export default function BulkVCardQRPage() {
  const [csvText, setCsvText] = useState(SAMPLE_CSV);
  const [parsedCards, setParsedCards] = useState<VCardRow[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const parseCsvAndGenerate = async () => {
    setIsProcessing(true);
    const lines = csvText.trim().split(/\r?\n/).filter(Boolean);
    if (lines.length < 2) {
      alert('Please provide at least one header row and one data row.');
      setIsProcessing(false);
      return;
    }

    const rows: VCardRow[] = [];
    // Skip header line 0
    for (let i = 1; i < lines.length; i++) {
      const cols = lines[i].split(',').map((c) => c.trim().replace(/^"|"$/g, ''));
      if (cols.length >= 2) {
        rows.push({
          firstName: cols[0] || '',
          lastName: cols[1] || '',
          org: cols[2] || '',
          title: cols[3] || '',
          phone: cols[4] || '',
          email: cols[5] || '',
          url: cols[6] || '',
        });
      }
    }

    // Generate vCard string & QR code for each row
    const withQrs = await Promise.all(
      rows.map(async (row) => {
        const vcard = `BEGIN:VCARD
VERSION:3.0
N:${row.lastName};${row.firstName};;;
FN:${row.firstName} ${row.lastName}
ORG:${row.org}
TITLE:${row.title}
TEL;TYPE=CELL:${row.phone}
EMAIL;TYPE=INTERNET:${row.email}
URL:${row.url}
END:VCARD`;

        const qrUrl = await QRCode.toDataURL(vcard, {
          errorCorrectionLevel: 'M',
          width: 200,
          margin: 1,
        });

        return { ...row, qrUrl };
      })
    );

    setParsedCards(withQrs);
    setIsProcessing(false);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setCsvText(content);
    };
    reader.readAsText(file);
  };

  const downloadSampleTemplate = () => {
    const blob = new Blob([SAMPLE_CSV], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.download = 'vcard-sample-template.csv';
    a.href = url;
    a.click();
    URL.revokeObjectURL(url);
  };

  const faqs = [
{
      question: 'How many vCard QR codes can I generate at once?',
      answer:
        'The tool processes rows in your browser and renders each code locally. For smooth performance and a printable layout, work in batches of up to about 100 contacts at a time, then download or print that batch before starting the next.',
    },
    {
      question: 'What CSV format does the bulk vCard generator expect?',
      answer:
        'A header row followed by one contact per row, in this order: FirstName, LastName, Organization, Title, Phone, Email, URL. Download the sample CSV from the tool to see the exact layout, and keep commas out of individual fields, because the parser splits each row on commas.',
    },
    {
      question: 'Will these codes import on iPhones and Android phones?',
      answer:
        'Each code contains a standard vCard 3.0 contact, so pointing a phone camera at it offers to save the name, organisation, title, phone, email and website. Test one printed card with both an iPhone and an Android phone before a full print run.',
    },
    {
      question: 'Is my employee directory uploaded to a server?',
      answer:
        'No. CSV parsing and QR rendering happen in your browser on your device. Your contact list is not uploaded, stored or tracked by this site, which is why the tool works without an account.',
    },
    {
      question: 'Can I update a contact after the cards are printed?',
      answer:
        'No. A vCard QR code contains the details directly, so it never expires but also cannot be edited. If a number or title changes, that card must be reprinted. For details that change often, consider a code linking to a profile page you control instead.',
    },
    {
      question: 'How should I print the generated cards?',
      answer:
        'Download individual PNG files for design software, or use Print All Cards for a quick sheet. Keep each code at least about 25 mm square on the finished card, black on white with its white margin intact, and scan a printed proof before ordering a full run.',
    },
    {
      question: 'What should I check before generating a whole team batch?',
      answer:
        'Confirm names, titles, phone numbers in international format, email addresses and URLs in the spreadsheet, remove duplicate rows, and generate a small test batch first. Scan two or three codes and check the saved contact fields exactly as a recipient would see them.',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Breadcrumbs
        items={[
          { label: 'Tools', href: '/#tools' },
          { label: 'Bulk vCard QR Generator', href: '/bulk-vcard-qr' },
        ]}
      />

      <header className="mb-8">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary mb-3">
          <Users className="w-3.5 h-3.5" />
          <span>Batch Corporate Directory Tool</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
          Bulk vCard QR Code Generator from CSV
        </h1>
        <p className="text-muted-foreground text-sm sm:text-base max-w-3xl mt-2 leading-relaxed">
          Create hundreds of standardized digital business card QR codes from a spreadsheet. Zero
          server upload, instant local rendering, and print-ready card layouts.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Inputs (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <Card className="p-6 border-border/80 shadow-xs space-y-4">
            <div className="flex justify-between items-center">
              <Label className="text-xs font-semibold uppercase text-muted-foreground">
                CSV Input Data:
              </Label>
              <Button
                variant="outline"
                size="sm"
                onClick={downloadSampleTemplate}
                className="text-[11px] h-7 gap-1"
              >
                <FileSpreadsheet className="w-3 h-3 text-primary" />
                Download Sample CSV
              </Button>
            </div>

            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-border/80 hover:border-primary/60 rounded-xl p-4 text-center cursor-pointer transition-colors bg-muted/20"
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,text/csv"
                onChange={handleFileUpload}
                className="hidden"
              />
              <Upload className="w-6 h-6 text-muted-foreground mx-auto mb-1" />
              <div className="text-xs font-semibold text-foreground">Upload CSV File</div>
            </div>

            <div>
              <Textarea
                rows={9}
                value={csvText}
                onChange={(e) => setCsvText(e.target.value)}
                placeholder="FirstName,LastName,Organization,Title,Phone,Email,URL..."
                className="font-mono text-xs"
              />
            </div>

            <Button
              onClick={parseCsvAndGenerate}
              disabled={isProcessing}
              className="w-full text-xs font-semibold gap-2"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Generate All vCards ({csvText.trim().split('\n').length - 1} Contacts)
            </Button>
          </Card>
        </div>

        {/* Right Sticky Preview Grid (7 cols) */}
        <div className="lg:col-span-7 lg:sticky lg:top-20 space-y-4">
          <Card className="p-6 border-border/80 shadow-md">
            <div className="border-b border-border/60 pb-3 flex justify-between items-center mb-4">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Batch Contact Cards ({parsedCards.length})
              </span>
              {parsedCards.length > 0 && (
                <Button
                  onClick={() => window.print()}
                  variant="outline"
                  size="sm"
                  className="text-xs gap-1"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print All Cards
                </Button>
              )}
            </div>

            {parsedCards.length === 0 ? (
              <div className="py-16 text-center text-muted-foreground text-xs space-y-2">
                <Users className="w-10 h-10 mx-auto stroke-1 opacity-40" />
                <p>Click &quot;Generate All vCards&quot; on the left to produce QR cards.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[520px] overflow-y-auto p-1">
                {parsedCards.map((card, i) => (
                  <div
                    key={i}
                    className="border border-border rounded-xl p-3 bg-card shadow-2xs flex flex-col justify-between"
                  >
                    <div className="flex items-start gap-3">
                      {card.qrUrl && (
                        <img src={card.qrUrl} alt={card.firstName} className="w-20 h-20 shrink-0" />
                      )}
                      <div className="min-w-0">
                        <div className="font-bold text-sm text-foreground truncate">
                          {card.firstName} {card.lastName}
                        </div>
                        <div className="text-[11px] text-primary truncate">{card.title}</div>
                        <div className="text-[10px] text-muted-foreground truncate">{card.org}</div>
                        <div className="text-[10px] text-muted-foreground truncate mt-1">
                          {card.phone}
                        </div>
                      </div>
                    </div>
                    <div className="pt-2 mt-2 border-t border-border/40 flex justify-end">
                      <a
                        download={`vcard-${card.firstName.toLowerCase()}-${card.lastName.toLowerCase()}.png`}
                        href={card.qrUrl}
                        className="text-[10px] font-semibold text-primary hover:underline flex items-center gap-1"
                      >
                        <Download className="w-3 h-3" />
                        PNG
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>

      <AdSlot id="bulk-vcard-mid" format="horizontal-banner" />

      {/* 800+ Words Guide */}
      <article className="mt-12 prose dark:prose-invert max-w-none text-slate-700 dark:text-slate-300 space-y-6">
<h2 className="text-2xl font-bold text-foreground">
          Bulk vCard QR Codes for Teams, Events and Conferences
        </h2>
        <p className="text-base leading-relaxed">
          Printing business cards or event badges for a whole team usually means the same
          contact details typed into design software dozens of times, with a different typo in
          every third card. This tool takes the spreadsheet you already have — names, titles,
          phone numbers, emails — and turns each row into a standard vCard QR code that a phone
          camera can save straight into contacts. One batch covers a department, a conference
          delegation or a trade-show team, with every card generated the same way from the same
          source data.
        </p>
        <p className="text-base leading-relaxed">
          The codes are static vCard 3.0 contacts. They work offline, need no account, never
          expire and carry no scan tracking, because the contact details are inside the symbol
          itself. The trade-off is permanence: if a phone number or job title changes, that
          printed card is wrong and must be reprinted. For people whose details change often, a
          code linking to a profile page you control may suit better; for stable team details,
          a vCard is the simplest thing a recipient can scan and save.
        </p>

        <AdSlot id="bulk-vcard-qr-in-content" format="in-article" />

        <h3 className="text-xl font-semibold text-foreground">How to use the bulk generator</h3>
        <p className="text-base leading-relaxed">
          Start with the sample CSV so the column order is exact: FirstName, LastName,
          Organization, Title, Phone, Email, URL, one contact per row under the header. Paste
          your rows into the box or upload the CSV file, then choose Generate All vCards. Each
          contact appears as a card with its QR code, ready to download as an individual PNG for
          your designer or print shop, or to print as a sheet with Print All Cards. Work in
          batches of up to about 100 contacts so the page stays responsive and the print layout
          stays manageable.
        </p>
        <p className="text-base leading-relaxed">
          Two data rules prevent most failures. First, keep commas out of individual fields —
          write a job title without commas, or the row will split in the wrong place and fields
          will shift. Second, use international phone format with country code, so contacts
          save correctly for recipients in other countries. Before a full run, generate a small
          test batch, scan two or three codes with different phones, and check the saved
          contact field by field: name order, organisation, title, number, email and website.
        </p>

        <h3 className="text-xl font-semibold text-foreground">
          Why client-side generation protects your directory
        </h3>
        <p className="text-base leading-relaxed">
          An employee spreadsheet is sensitive: direct phone numbers, internal emails and job
          titles for the whole organisation. Uploading it to an unknown generator to make
          business cards is a data-protection incident waiting for a date. This tool parses the
          CSV and renders every QR code in your browser, on your device. Nothing is uploaded,
          stored or tracked, and no account is needed. You remain responsible for the
          spreadsheet itself — store it where only the people who need it can reach it, and send
          your print shop finished artwork rather than the raw directory.
        </p>

        <h3 className="text-xl font-semibold text-foreground">Printing and proofing the batch</h3>
        <p className="text-base leading-relaxed">
          On a finished business card, keep the code at least about 25 mm square, plain black
          on white, with its full white margin and no logo or finish over the symbol. Matte
          stock scans more reliably than gloss under venue lighting. Print one proof sheet,
          scan several codes from the printed page — not the screen — and confirm the saved
          contacts. Only then release the full run, and keep the source spreadsheet with the
          artwork so a single reprint for a new starter matches the rest of the team. Our{' '}
          <a href="/blog/how-to-make-a-qr-code-for-a-business-card" className="text-primary underline">
            business card QR guide
          </a>{' '}
          and{' '}
          <a href="/vcard-qr-code-generator" className="text-primary underline">
            single vCard generator
          </a>{' '}
          cover one-off cards, and the{' '}
          <a href="/bulk-vcard-generator" className="text-primary underline">
            bulk vCard generator
          </a>{' '}
          offers an alternative batch workflow.
        </p>
        <p className="text-base leading-relaxed">
          Common mistakes are all in the data: duplicate rows, a former employee left in the
          sheet, titles with commas shifting fields, local-format phone numbers, and email
          addresses typed from memory. Clean the spreadsheet first, generate second, proof
          third. A batch produced that way gives every recipient the same experience — scan,
          save, done — which is the entire point of putting the code on the card.
        </p>
      </article>

      {/* Structured FAQ Section */}
      <AdSlot id="bulk-vcard-qr-pre-related" format="horizontal-banner" />

      {/* FAQ structured data — generated from the exact faqs rendered below (SEO program) */}
      {faqs.length > 0 && (
        <JsonLd
          data={{
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: faqs.map((faq) => ({
              '@type': 'Question',
              name: faq.question,
              acceptedAnswer: { '@type': 'Answer', text: faq.answer },
            })),
          }}
        />
      )}
      <section className="mt-12 pt-8 border-t border-border/60">
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight mb-6">
          Frequently Asked Questions About Bulk vCards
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

      <AdSlot id="bulk-vcard-qr-bottom" format="horizontal-banner" />
    </div>
  );
}
