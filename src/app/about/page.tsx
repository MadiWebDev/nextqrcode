import type { Metadata } from 'next';
import Link from 'next/link';
import { AdSlot } from '@/components/AdSlot';

export const metadata: Metadata = {
  title: 'About QR Code Tools — Built by codexengr | Free Browser-Based QR Tools',
  description:
    'QR Code Tools is a free QR code generator built by codexengr. Static codes are generated in your browser with no sign-up needed; optional account and dynamic-link features are explained honestly.',
  alternates: { canonical: 'https://freeqrcode.tools/about' },
  openGraph: {
    title: 'About QR Code Tools — Built by codexengr | Free Browser-Based QR Tools',
    description:
      'Free QR code generator by codexengr. Static codes are made in your browser — no sign-up needed. Optional dynamic links explained.',
    url: 'https://freeqrcode.tools/about',
  },
};

export default function AboutPage() {
  const faqItems = [
    {
      question: 'Is QR Code Tools really free?',
      answer:
        'The static QR generators are free to use, with no sign-up and no watermark on the codes you download — custom colours, logo upload and SVG/PDF download included. An optional free account exists for people who want saved or dynamic (editable) codes. We do not promise that pricing or features will never change; if they do, static codes you have already printed keep working because the data is in the pattern itself.',
    },
    {
      question: 'Do you store my QR code data?',
      answer:
        'Static codes: no — they are generated entirely in your browser, and what you type (WiFi passwords, contact details, payment references, medical information) is not sent to our servers. Two exceptions are opt-in and labelled where they happen: if you create an account and save a code, or use a dynamic link, card or media-upload feature, the data needed for that feature is stored on our servers so the link can work. The Privacy Policy lists exactly what is stored in each case.',
    },
    {
      question: 'Can I use QR Code Tools QR codes commercially?',
      answer:
        'Absolutely. QR codes you generate belong entirely to you. Use them on business cards, product packaging, restaurant menus, event materials, or anywhere else you need without restriction.',
    },
    {
      question: 'What QR code size should I print?',
      answer:
        "A good rule of thumb is a minimum of 2 cm × 2 cm for indoor scanning at arm's length. For billboards or large-format print, use our QR Size Calculator to compute the exact dimensions based on your viewing distance and error-correction level.",
    },
    {
      question: 'Does QR Code Tools work offline?',
      answer:
        'Partly. A service worker caches the home-page shell and pages you have visited, so static generation can keep working offline after a first visit. Account sign-in, dynamic links, uploads, ads and analytics need a network connection, and a page you have never opened may not be available offline.',
    },
  ];

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqItems.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://freeqrcode.tools/' },
      { '@type': 'ListItem', position: 2, name: 'About', item: 'https://freeqrcode.tools/about' },
    ],
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
        <ol className="flex items-center gap-1.5">
          <li>
            <Link href="/" className="hover:text-foreground transition-colors">
              Home
            </Link>
          </li>
          <li aria-hidden="true">›</li>
          <li aria-current="page" className="text-foreground">
            About
          </li>
        </ol>
      </nav>

      <AdSlot id="about-top" format="horizontal-banner" />

      {/* H1 */}
      <header>
        <h1 className="text-3xl font-extrabold tracking-tight">About QR Code Tools</h1>
      </header>

      {/* Author bio card */}
      <div className="rounded-xl border border-border bg-muted/30 p-6 flex flex-col sm:flex-row gap-4 items-start">
        <div className="w-14 h-14 rounded-full bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center shrink-0 text-primary-foreground font-bold text-xl">
          C
        </div>
        <div>
          <p className="font-semibold text-foreground text-lg">codexengr</p>
          <p className="text-sm text-muted-foreground mb-2">Developer &amp; Designer</p>
          <p className="text-sm text-muted-foreground leading-relaxed">
            I build tools that respect your privacy. QR Code Tools started as a personal project
            after frustration with paywalled generators that upload your data to servers you
            don&apos;t control. The goal was simple: the core generators free, in the browser, with no sign-up wall.
          </p>
        </div>
      </div>

      {/* Our Story */}
      <section>
        <h2 className="text-2xl font-bold mb-4 text-foreground">Our Story</h2>
        <div className="space-y-4 text-muted-foreground leading-relaxed">
          <p>
            QR Code Tools began out of genuine frustration. Every QR generator I tried in 2023 fell
            into one of three traps: a hard paywall for basic features like SVG export or
            transparent backgrounds, a mandatory sign-up that was really just an email harvesting
            exercise, or — most concerning — server-side generation that sent every WiFi password,
            personal contact, and payment reference to a third-party server you had never agreed to
            trust. For a tool handling data as sensitive as that, those choices felt wrong.
          </p>
          <p>
            The first version was a weekend project. I wanted to prove that a fully capable QR
            generator — custom colours, dot styles, eye shapes, logo embedding, multiple formats —
            could be built entirely client-side without any compromises on quality. The{' '}
            <code>qrcode</code> library handles the low-level matrix generation; everything else —
            styling, rendering, export — is handled by the browser. For a static code, no server receives the input data.
          </p>
          <p>
            Since that first version, QR Code Tools has grown to cover 40 QR types and serve users
            internationally. The tools now include region-specific payment formats (UPI for India;
            Raast, JazzCash, and Easypaisa for Pakistan), multilingual WiFi sign generators with RTL
            support for Urdu and Arabic, bulk vCard generation for teams, and specialised formats
            like emergency medical ID cards and pet tag QR codes. The default rule for new tools is the same: if it can work in your browser, it does. The exceptions — optional accounts, dynamic links, hosted cards and media uploads — exist only where a server is what makes the feature work, and they are described in the Privacy Policy.
          </p>
        </div>
      </section>

      <AdSlot id="about-in-content" format="in-article" />

      {/* Our Mission */}
      <section>
        <h2 className="text-2xl font-bold mb-4 text-foreground">Our Mission</h2>
        <div className="space-y-4 text-muted-foreground leading-relaxed">
          <p>
            The web works best when powerful tools are freely accessible to everyone — not gated
            behind subscriptions or monetised through surveillance. QR Code Tools&apos;s mission is
            to maintain a genuinely free, genuinely private QR toolset that professionals, small
            businesses, students, and individuals can rely on without compromising their data.
          </p>
          <p>
            Privacy-first means the default path collects as little as possible. Static generation
            runs locally, so there is no backend logging what you type into a static generator.
            No registration is required to make a static code. Where the site does use a server —
            optional accounts, dynamic links and their scan counts, hosted cards, uploads — or
            third-party analytics and advertising scripts, the Privacy Policy says so plainly
            instead of hiding behind a blanket &quot;we collect nothing&quot; claim.
          </p>
        </div>
      </section>

      {/* Technology */}
      <section>
        <h2 className="text-2xl font-bold mb-4 text-foreground">How It Works — Technology</h2>
        <div className="space-y-4 text-muted-foreground leading-relaxed">
          <p>
            QR Code Tools is built on Next.js 16 App Router with React 19 and TypeScript. The UI
            layer uses Tailwind CSS v4 (with CSS custom-property design tokens) and shadcn/ui for
            accessible, composable components. All QR generation uses the open-source{' '}
            <code>qrcode</code> npm package, running entirely inside a browser JavaScript context —
            not on any server.
          </p>
          <p>
            There is no backend API for static QR generation. When you configure a static code and
            click download, the browser itself renders the QR matrix and exports it as PNG, SVG or
            PDF. The shareable-link feature encodes your design state into the URL query string:
            anyone who has that link can see the design, and the URL may appear in server logs, so
            do not put secrets in a shareable link. Dynamic codes are different by design — the
            printed code points at a short link on this site, which redirects to the destination
            stored in your account.
          </p>
        </div>
      </section>

      <AdSlot id="about-in-content-2" format="in-article" />

      {/* Key Features */}
      <section>
        <h2 className="text-2xl font-bold mb-4 text-foreground">Key Features</h2>
        <ul className="space-y-2 text-muted-foreground">
          {[
            '40 QR code types: URL, vCard, WiFi, WhatsApp, UPI, Bitcoin, Raast, JazzCash, Easypaisa, SEPA, and more',
            'Custom colours, dot styles, eye shapes, and logo upload with live preview',
            'Download as PNG (standard or 4× HD), SVG, JPEG, or print-ready PDF',
            'Shareable link — your entire design state encoded in the URL, no account needed',
            'Static generation can work offline after a first visit (cached shell); account and dynamic features need a connection',
            'Keyboard navigation and screen-reader support are design goals — tell us where we fall short',
            'Dark, light, and system theme with no flash on load',
            'No sign-up or watermark for static codes; optional free account for saved/dynamic codes',
          ].map((feature, index) => (
            <li key={index} className="flex items-start gap-2">
              <span className="text-primary mt-0.5 shrink-0">✓</span>
              <span>{feature}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Why Trust Us */}
      <section>
        <h2 className="text-2xl font-bold mb-4 text-foreground">Why Trust Us?</h2>
        <div className="space-y-4 text-muted-foreground leading-relaxed">
          <p>
            Static QR generation happens locally in your browser. You can verify this yourself:
            open your browser&apos;s network panel while generating a static code and check that
            no outbound request carries your content. That is a stronger guarantee than a policy
            promise — and it is also why the exceptions matter: saving a code to an account,
            creating a dynamic link, publishing a hosted card or uploading media does send that
            data to our servers, because the feature cannot work otherwise.
          </p>
          <p>
            The QR generation core uses the well-established open-source <code>qrcode</code> npm
            package, which is maintained by the community and auditable by anyone. Payment QR
            formats (UPI, Raast, JazzCash, Easypaisa) are implemented against each scheme&apos;s
            official published specification, and the implementation notes are documented on each
            tool&apos;s page.
          </p>
          <p>
            Medical ID data encoded as a static code stays on your device: the QR code itself
            contains everything and is readable offline by any standard scanner. Do not save
            medical details into an account or dynamic code unless you understand that they will
            then be stored on our servers. The{' '}
            <Link href="/privacy" className="text-primary hover:underline">
              Privacy Policy
            </Link>{' '}
            sets out, feature by feature, what is stored, where, and for how long.
          </p>
        </div>
      </section>

      {/* Static vs dynamic — honest limits */}
      <section>
        <h2 className="text-2xl font-bold mb-4 text-foreground">
          Static vs Dynamic — Honest Limits
        </h2>
        <div className="space-y-4 text-muted-foreground leading-relaxed">
          <p>
            A <strong className="text-foreground">static</strong> code has the data encoded
            directly in the pattern. It does not expire, needs no account, carries no scan
            tracking by itself, and keeps working even if this site disappears. In exchange, it
            cannot be edited after printing — if the destination changes, you reprint.
          </p>
          <p>
            A <strong className="text-foreground">dynamic</strong> code points at a short link on
            this site. The destination can be changed, paused or given an expiry date by its
            owner, and scans are counted. In exchange, it depends on this service and the
            owner&apos;s account staying active, and scan events are logged as described in the
            Privacy Policy. For anything permanent — packaging, signage, a building — a static
            code is usually the safer choice.
          </p>
          <p>
            Before printing in quantity, scan the actual proof with the phones your audience
            uses, at the real size and distance. Colour contrast, logo size, print quality and
            lighting all affect scanning, and no generator can guarantee a scan in every
            environment.
          </p>
        </div>
      </section>

      {/* The Author */}
      <section>
        <h2 className="text-2xl font-bold mb-4 text-foreground">The Author</h2>
        <div className="space-y-4 text-muted-foreground leading-relaxed">
          <p>
            codexengr is an independent engineer focused on privacy-respecting developer tools and
            web applications. With experience across frontend systems, payment integrations, and
            international technical standards, the focus is on tools that work precisely to spec —
            including regional payment formats like UPI, Raast, JazzCash, and Easypaisa, and
            accessibility standards like WCAG 2.2 AA.
          </p>
          <p>
            QR Code Tools is maintained as a solo project. Feedback, bug reports, and feature
            requests are welcomed — see the{' '}
            <Link href="/contact" className="text-primary hover:underline">
              Contact page
            </Link>{' '}
            for how to get in touch.
          </p>
        </div>
      </section>

      {/* FAQ */}
      <AdSlot id="about-pre-related" format="horizontal-banner" />

      <section>
        <h2 className="text-2xl font-bold mb-4 text-foreground">Frequently Asked Questions</h2>
        <div className="space-y-6">
          {faqItems.map((item, index) => (
            <div key={index} className="border-b border-border/60 pb-5 last:border-0">
              <h3 className="text-xl font-semibold mb-3 text-foreground">{item.question}</h3>
              <p className="text-muted-foreground leading-relaxed">{item.answer}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Get in Touch */}
      <section className="rounded-xl border border-border bg-muted/30 p-6 text-center">
        <h2 className="text-xl font-semibold mb-2 text-foreground">Get in Touch</h2>
        <p className="text-muted-foreground text-sm">
          Have a question, found a bug, or want to suggest a new tool?{' '}
          <Link href="/contact" className="text-primary hover:underline">
            Reach out on the Contact page
          </Link>{' '}
          — we respond within 48 hours on weekdays.
        </p>
      </section>

      <AdSlot id="about-bottom" format="horizontal-banner" />
    </div>
  );
}
