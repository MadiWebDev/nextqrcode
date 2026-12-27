import Link from 'next/link';
import { JsonLd } from '@/lib/seo/jsonld';
import { publishedSeoPages } from './_lib/seo-pages';
import { AdSlot } from '@/components/AdSlot';
import {
  ShieldCheck,
  FileText,
  FileDown,
  LayoutTemplate,
  QrCode,
  ScanSearch,
  Globe2,
  HardDriveDownload,
} from 'lucide-react';

const FAQS = [
  {
    q: 'Is this resume builder really free?',
    a: 'Yes. Every template, the PDF and DOCX downloads, the photo tools and the ATS check are free, with no sign-up, no watermark and no paywalled download button. The site is supported by ads shown on content pages — never inside the editor.',
  },
  {
    q: 'Where is my resume data stored?',
    a: 'Only in your own browser, in its local database (IndexedDB). Nothing about your resume, photo or contact details is sent to a server. That also means your data lives on this device: use the built-in backup export if you want a copy you can move or restore.',
  },
  {
    q: 'Can I download a real PDF and an editable Word file?',
    a: 'Yes. The PDF contains real, selectable text (not a picture of your resume), so applicant tracking systems can read it, and the DOCX is a genuinely editable Word document built from real paragraphs and styles. Both are generated on your device.',
  },
  {
    q: 'What does ATS-safe mean here?',
    a: 'Templates labelled ATS-safe use a single reading order, standard section headings and real text throughout — no text baked into images and no layout tricks that break parsing. We verify the label by extracting the text from generated PDFs and checking the order, not just by asserting it.',
  },
  {
    q: 'Should my resume have a photo?',
    a: 'It depends on the country and the job. In the US, Canada and the UK a photo is usually discouraged; in much of Europe, the Gulf and South Asia it is commonly expected. The builder offers regional modes that set sensible defaults and explain the reasoning — the choice is always yours.',
  },
  {
    q: 'Can I add a QR code to my resume?',
    a: 'Yes — an optional QR code can link to your portfolio, LinkedIn or GitHub profile, open a WhatsApp chat, or carry a vCard of the contact details you choose. The code is generated locally and checked for contrast and scannability before it goes on the page.',
  },
];

const FEATURES = [
  {
    icon: LayoutTemplate,
    title: '59 templates',
    body: 'Structurally different designs for teachers, engineers, medical staff, trades, business and more — not recolours of one layout. Each states plainly whether it is ATS-safe or designed.',
  },
  {
    icon: FileDown,
    title: 'Real PDF & DOCX',
    body: 'Selectable-text PDF with embedded fonts and clickable links, plus a truly editable Word document. PNG, TXT, Markdown, HTML and JSON exports too.',
  },
  {
    icon: ShieldCheck,
    title: 'Private by default',
    body: 'Your resume, photo and personal details stay in your browser. Exports are rendered on your device. No account, no upload, no tracking of your content.',
  },
  {
    icon: ScanSearch,
    title: 'Explainable ATS check',
    body: 'A checklist-based health check that shows every deduction, the evidence in your resume and how to fix it — labelled honestly as an estimate, not a real employer system.',
  },
  {
    icon: QrCode,
    title: 'Optional QR code',
    body: 'Link a portfolio, start a WhatsApp chat or share a vCard. Placement, size and label are yours to choose, with a built-in scan check.',
  },
  {
    icon: Globe2,
    title: 'Regional modes & scripts',
    body: 'US/Canada, UK/Ireland, EU, Gulf, South Asia and academic defaults for photos, sections and dates — and correct rendering for Urdu, Arabic and Hindi resumes.',
  },
];

const TEMPLATE_FAMILIES = [
  { name: 'Education', examples: 'Teacher, Professor, Early-Childhood Educator, School Principal' },
  {
    name: 'Engineering',
    examples: 'Software, Civil, Mechanical, Electrical, Chemical, Site Engineer',
  },
  { name: 'Medical', examples: 'Physician, Surgeon, Nurse, Pharmacist, Dentist, Lab Technician' },
  {
    name: 'Skilled trades',
    examples: 'Mechanic, Electrician, Plumber/HVAC, Welder, Driver, Carpenter',
  },
  {
    name: 'Business',
    examples: 'Accountant, Executive, Sales, Marketing, HR, Project Manager, Lawyer, Banker',
  },
  { name: 'Tech & creative', examples: 'Designer/UX, Data Analyst, IT Support, Writer' },
  {
    name: 'General',
    examples: 'Fresher, Hospitality, Customer Service, Gulf Job Seeker, Minimal ATS, Timeline',
  },
];

export default function ResumeBuilderHomePage() {
  return (
    <main>
      <JsonLd
        data={[
          {
            '@context': 'https://schema.org',
            '@type': 'SoftwareApplication',
            name: 'Free Resume Builder – ATS-Friendly Resumes & CV Maker',
            applicationCategory: 'BusinessApplication',
            operatingSystem: 'Web browser',
            url: 'https://freeqrcode.tools/resume-builder',
            offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
            description: 'Free ATS-friendly resume and CV builder: 59 templates, real PDF and editable DOCX downloads, no sign-up, no watermark. Your data stays in your browser.',
            featureList: FEATURES.map((f) => f.title),
          },
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              {
                '@type': 'ListItem',
                position: 1,
                name: 'Home',
                item: 'https://freeqrcode.tools/',
              },
              {
                '@type': 'ListItem',
                position: 2,
                name: 'Resume Builder',
                item: 'https://freeqrcode.tools/resume-builder',
              },
            ],
          },
          {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: FAQS.map((f) => ({
              '@type': 'Question',
              name: f.q,
              acceptedAnswer: { '@type': 'Answer', text: f.a },
            })),
          },
        ]}
      />

      <nav aria-label="Breadcrumb" className="mx-auto max-w-6xl px-4 pt-6 sm:px-6 lg:px-8">
        <ol className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
          <li>
            <Link href="/" className="rounded-sm hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
              Home
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="font-medium text-foreground">
            Resume Builder
          </li>
        </ol>
      </nav>

      <section className="mx-auto max-w-6xl px-4 pt-10 pb-10 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            Free resume builder &amp; CV maker — no sign-up, no watermark
          </h1>
          <p className="mt-5 text-lg text-muted-foreground">
            Pick from 59 templates designed for real professions, add your photo and an optional QR
            code, check your resume against an explainable ATS checklist, and download a real PDF or
            editable Word file. Everything happens in your browser: your data never leaves your
            device.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href="/resume-builder/app"
              className="rounded-md bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              Start building — free
            </Link>
            <Link
              href="#templates"
              className="rounded-md border border-input px-5 py-2.5 text-sm font-medium hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              Browse templates
            </Link>
            <Link
              href="#privacy"
              className="rounded-md border border-input px-5 py-2.5 text-sm font-medium hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              How your privacy works
            </Link>
          </div>
          <p className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
            <HardDriveDownload className="h-4 w-4" aria-hidden />
            Saved automatically in this browser — come back any time and continue where you left
            off.
          </p>
        </div>
      </section>

      <section id="features" aria-labelledby="features-heading" className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <h2 id="features-heading" className="text-2xl font-bold tracking-tight">What the builder does</h2>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <article key={f.title} className="rounded-lg border border-border bg-card p-5">
              <f.icon className="h-6 w-6 text-primary" aria-hidden />
              <h3 className="mt-3 font-semibold">{f.title}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground">{f.body}</p>
            </article>
          ))}
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <AdSlot id="resumebuilder-landing-mid" format="horizontal-banner" />
      </div>

      <section id="templates" aria-labelledby="templates-heading" className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <h2 id="templates-heading" className="flex items-center gap-2 text-2xl font-bold tracking-tight">
          <FileText className="h-6 w-6 text-primary" aria-hidden /> Templates by profession
        </h2>
        <p className="mt-3 max-w-3xl text-muted-foreground">
          Each template has its own structure — header style, section order and heading treatment
          differ, because a nurse&apos;s CV and a welder&apos;s CV should not look like the same
          form with different colours. Templates that a profession does not need (a photo for US
          applications, publications for academic CVs) are handled by regional and profession
          defaults you can override.
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {TEMPLATE_FAMILIES.map((family) => (
            <article key={family.name} className="rounded-lg border border-border p-5">
              <h3 className="font-semibold">{family.name}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground">{family.examples}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="guides" aria-labelledby="guides-heading" className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <h2 id="guides-heading" className="text-2xl font-bold tracking-tight">Resume guides by job and country</h2>
        <p className="mt-3 max-w-3xl text-muted-foreground">
          Practical, specific guidance — what employers in each profession actually scan for, the
          skills vocabulary they search, the mistakes that sink applications, and the country
          conventions for photos, personal details and length.
        </p>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {publishedSeoPages().map((p) => {
            const segment =
              p.type === 'role'
                ? 'resume-templates'
                : p.type === 'country'
                  ? 'cv-templates'
                  : 'guides';
            return (
              <li key={p.slug}>
                <Link
                  href={`/resume-builder/${segment}/${p.slug}`}
                  className="block rounded-lg border border-border p-4 font-medium hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  {p.h1}
                  <span className="mt-1 block text-sm font-normal text-muted-foreground">
                    {p.description}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>


      <section id="how-it-works" aria-labelledby="how-heading" className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <h2 id="how-heading" className="text-2xl font-bold tracking-tight">
          How to make your resume
        </h2>
        <ol className="mt-6 grid gap-5 sm:grid-cols-3">
          <li className="rounded-lg border border-border p-5">
            <h3 className="font-semibold">1. Pick a template for your profession</h3>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Start from one of the 59 templates above, or import an existing PDF, Word file or
              LinkedIn export and review what was read before anything is saved.
            </p>
          </li>
          <li className="rounded-lg border border-border p-5">
            <h3 className="font-semibold">2. Fill it in and run the ATS check</h3>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Add your experience, skills and an optional photo or QR code. The checklist shows
              every deduction with the evidence in your resume, so you fix real problems instead
              of chasing a made-up score.
            </p>
          </li>
          <li className="rounded-lg border border-border p-5">
            <h3 className="font-semibold">3. Download a real PDF or Word file</h3>
            <p className="mt-1.5 text-sm text-muted-foreground">
              The PDF carries selectable text that applicant tracking systems can read, and the
              DOCX stays fully editable. Both are generated on your device — no sign-up and no
              watermark on either file.
            </p>
          </li>
        </ol>
        <div className="mt-8 max-w-3xl space-y-3 text-muted-foreground">
          <h3 className="text-lg font-semibold text-foreground">Writing a resume an ATS can read</h3>
          <p>
            Applicant tracking systems extract text and look for standard section headings, job
            titles and skills — they do not reward decorative layouts. That is why templates here
            are labelled plainly: ATS-safe designs use a single reading order and real text
            throughout, while designed templates trade some parsing safety for a stronger human
            first impression. When you apply through a portal, send the ATS-safe PDF; when you
            hand a resume to a person, the designed version earns its keep.
          </p>
          <p>
            Use the exact skill words from the job advert where they honestly describe your
            experience, keep dates in one consistent format, and quantify results where you can.
            The guides above go deeper by profession and country, including when a photo or
            personal details are expected and when they work against you.
          </p>
        </div>
      </section>

      <section id="privacy" aria-labelledby="privacy-heading" className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <h2 id="privacy-heading" className="text-2xl font-bold tracking-tight">Your data stays on your device</h2>
        <div className="mt-4 max-w-3xl space-y-3 text-muted-foreground">
          <p>
            The builder has no account system and no server copy of your resume. Your details, photo
            and documents are stored in your browser&apos;s local database and every export — PDF,
            Word, images — is produced on your device. Share links, when you choose to create one,
            carry the data inside the link itself (in the part after the # symbol, which browsers
            never send to a server) and never include your photo.
          </p>
          <p>
            The trade-off is honest: if you clear this browser&apos;s data, your saved resumes go
            with it. The builder offers one-click backups (optionally protected with a password only
            you know) so you can keep your own copy.
          </p>
        </div>
      </section>

      <section id="faq" aria-labelledby="faq-heading" className="mx-auto max-w-6xl px-4 py-10 pb-16 sm:px-6 lg:px-8">
        <h2 id="faq-heading" className="text-2xl font-bold tracking-tight">Frequently asked questions</h2>
        <div className="mt-6 max-w-3xl space-y-3">
          {FAQS.map((f) => (
            <details key={f.q} className="rounded-lg border border-border p-4">
              <summary className="min-h-11 cursor-pointer rounded-sm py-2 font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">{f.q}</summary>
              <p className="mt-2 text-sm text-muted-foreground">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </main>
  );
}
