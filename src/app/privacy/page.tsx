import type { Metadata } from 'next';
import Link from 'next/link';
import { AdSlot } from '@/components/AdSlot';

export const metadata: Metadata = {
  title: 'Privacy Policy — QR Code Tools',
  description:
    'QR Code Tools privacy policy: static QR codes are generated in your browser; optional accounts, dynamic links, uploads, analytics and ads are explained feature by feature.',
  alternates: { canonical: 'https://freeqrcode.tools/privacy' },
  openGraph: {
    title: 'Privacy Policy — QR Code Tools',
    description:
      'Static QR codes are generated in your browser. What optional accounts, dynamic links, uploads, analytics and ads store — explained plainly.',
    url: 'https://freeqrcode.tools/privacy',
  },
};

export default function PrivacyPage() {
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://freeqrcode.tools/' },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Privacy Policy',
        item: 'https://freeqrcode.tools/privacy',
      },
    ],
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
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
            Privacy Policy
          </li>
        </ol>
      </nav>

      <header>
        <h1 className="text-3xl font-extrabold tracking-tight">Privacy Policy</h1>
        <p className="text-sm text-muted-foreground mt-2">
          Last updated: <time dateTime="2026-12-26">December 26, 2026</time>
        </p>
      </header>

      {/* Top AdSlot */}
      <AdSlot id="privacy-top" format="horizontal-banner" />


      {/* Introduction */}
      <section>
        <h2 className="text-2xl font-bold mb-4 text-foreground">Introduction</h2>
        <div className="space-y-4 text-muted-foreground leading-relaxed">
          <p>
            QR Code Tools (&quot;we&quot;, &quot;our&quot;, &quot;us&quot;) is a free, browser-based
            QR code generation service operated by codexengr. This Privacy Policy explains what
            information we collect when you use freeqrcode.tools, how we use it, and your rights
            under applicable data protection laws including the EU General Data Protection
            Regulation (GDPR).
          </p>
          <p>
            This policy applies to all pages and tools on freeqrcode.tools. By using the site, you
            agree to the practices described here. If you do not agree, please stop using the site
            and clear any locally stored data using your browser settings.
          </p>
          <p>
            <strong className="text-foreground">The short version:</strong> static QR codes are
            generated in your browser and what you type into a static generator is not sent to us.
            If you choose an account, a dynamic (editable) link, a hosted card or a media upload,
            the data that feature needs is stored on our servers — each case is listed below.
            Analytics and advertising scripts from third parties may also run, as described under
            Cookies, Analytics and Advertising.
          </p>
        </div>
      </section>

      {/* Data We Collect */}
      <section>
        <h2 className="text-2xl font-bold mb-4 text-foreground">Data We Collect</h2>
        <div className="space-y-6 text-muted-foreground leading-relaxed">
          <div>
            <h3 className="text-xl font-semibold mb-3 text-foreground">
              Data You Enter into QR Tools
            </h3>
            <p>
              Static QR codes are generated entirely inside your browser. Content you type into a
              static generator — WiFi passwords, contact details, payment references, medical
              information, URLs — is processed by JavaScript running on your device and is not
              transmitted to our servers. One caution: the shareable-link feature puts your design
              state in the page URL. Anyone who has that link can see it, and URLs can appear in
              server logs, so do not put secrets in a shareable link.
            </p>
          </div>
          <div>
            <h3 className="text-xl font-semibold mb-3 text-foreground">
              Accounts and Saved / Dynamic QR Codes (opt-in)
            </h3>
            <p>
              Creating an account is optional and is never required to make a static code. If you
              sign in (Google sign-in or an email magic link, depending on what is enabled), we
              store your email address and, where your sign-in provider supplies them, your name
              and profile image, plus session and verification records needed to keep you signed
              in. If you save a QR code or create a dynamic link, we store what that feature
              needs: the payload or destination URL, design settings, title and tags, visibility,
              status, any expiry date you set, a hash of any unlock password you set (not the
              password itself), and a running scan count. Dynamic links work by redirecting
              through this site, so the destination is stored on our servers and the link depends
              on the service and your account remaining active. A static code, by contrast, has
              no expiry and keeps working independently of us.
            </p>
          </div>
          <div>
            <h3 className="text-xl font-semibold mb-3 text-foreground">
              Scan Events for Dynamic Links
            </h3>
            <p>
              When someone opens a dynamic short link, we log a scan event so the code&apos;s
              owner can see scan analytics: the time, country (from a hosting-provider header),
              device type, operating system and browser family derived from the user-agent, the
              referring site&apos;s hostname where the browser sends one, and a hashed form of
              the IP address (the raw IP is not stored in the scan record). Raw scan events are
              automatically deleted after 400 days; the aggregate scan count stays with the code
              until the code or account is deleted. Static codes carry no scan tracking by
              themselves — but if a static code points at a website, that website may log the
              visit like any other visit.
            </p>
          </div>
          <div>
            <h3 className="text-xl font-semibold mb-3 text-foreground">
              Hosted Cards and Media Uploads (opt-in)
            </h3>
            <p>
              Some features publish content for you — for example a hosted digital card, or media
              attached to a code. If you use them, the details you submit (such as name, contact
              details and links on a card) and any files you upload are stored on our servers or
              with our media-storage provider so the page or file can be served to people who
              open the link. Treat anything you publish this way as public to anyone who has the
              link, and do not upload anything you would not want shared.
            </p>
          </div>
          <div>
            <h3 className="text-xl font-semibold mb-3 text-foreground">Analytics Data</h3>
            <p>
              When configured, we use Google Analytics 4 to understand which tools are used. It
              records page views (the page path, which can include query-string parameters — see
              the shareable-link caution above) and standard visit information Google collects.
              Consent Mode is set to denied by default until you accept cookies in the banner. A
              further analytics script (Ahrefs) loads only after you accept cookies. Analytics is
              used to prioritise development; it is not used to read what you type into a static
              generator, which never leaves your browser.
            </p>
          </div>
          <div>
            <h3 className="text-xl font-semibold mb-3 text-foreground">Server Log Data</h3>
            <p>
              Our hosting and network providers automatically record standard server logs, which
              can include your IP address, browser user-agent, the requested URL (including any
              query string), timestamp and HTTP status code. These logs are used for security
              monitoring, abuse prevention and diagnosing errors, and are retained according to
              the provider&apos;s settings.
            </p>
          </div>
        </div>
      </section>

      {/* Cookies and Local Storage */}
      <section>
        <h2 className="text-2xl font-bold mb-4 text-foreground">Cookies and Local Storage</h2>
        <div className="space-y-4 text-muted-foreground leading-relaxed">
          <p>
            QR Code Tools uses browser localStorage for preferences and for tool state that
            belongs on your device. Examples include
            <code className="mx-1 px-1 py-0.5 rounded bg-muted text-sm">qrs_theme</code> (colour
            scheme),
            <code className="mx-1 px-1 py-0.5 rounded bg-muted text-sm">qrs_cookie_consent</code>{' '}
            (your consent decision), and — depending on the tool — saved settings, drafts,
            histories or logs that a tool keeps for you locally. Local storage stays on your
            device unless a feature you choose (saving to an account, a dynamic link, a hosted
            card, an upload) sends data to our servers. You can delete local storage at any time
            via your browser settings; note that some tools&apos; drafts and histories exist only
            there and will be lost. If you sign in, session cookies are also used to keep you
            signed in.
          </p>
          <p>
            If you accept cookies via the consent banner, third-party cookies from Google
            (analytics/advertising) may be set, as described in the{' '}
            <a href="/cookie-policy" className="text-primary hover:underline">
              Cookie Policy
            </a>
            . If you reject non-essential cookies, consent-controlled storage stays denied,
            although the advertising script itself may still load in a non-personalised mode
            where advertising is configured.
          </p>
        </div>
      </section>

      {/* In-content AdSlot */}
      <AdSlot id="privacy-in-content" format="in-article" />

      {/* Google AdSense */}
      <section>
        <h2 className="text-2xl font-bold mb-4 text-foreground">Google AdSense and Advertising</h2>
        <div className="space-y-4 text-muted-foreground leading-relaxed">
          <p>
            Where advertising is configured, we use Google AdSense to display advertisements that
            help fund the free operation of QR Code Tools. The AdSense script loads when an ad
            client is configured; whether ads are personalised follows your cookie consent choice
            (Consent Mode defaults to denied until you accept). Google may use cookies and web
            beacons to serve and measure ads.
          </p>
          <p>
            You can opt out of personalised advertising by visiting{' '}
            <a
              href="https://adssettings.google.com"
              className="text-primary hover:underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              Google&apos;s Ad Settings
            </a>{' '}
            or the{' '}
            <a
              href="https://optout.networkadvertising.org"
              className="text-primary hover:underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              NAI opt-out page
            </a>
            . Google is listed as a third-party vendor under applicable privacy regulations
            including GDPR. We do not sell personal data. We do not use interest-based targeting
            beyond what Google&apos;s platform provides.
          </p>
          <p>
            Ad slots are placed in reserved areas that do not overlap the tool interface. If no
            ad client is configured on a given deployment, no ads are served.
          </p>
        </div>
      </section>

      {/* Third-Party Vendors */}
      <section>
        <h2 className="text-2xl font-bold mb-4 text-foreground">Third-Party Vendors</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr>
                <th className="text-left font-semibold p-2 border-b border-border">Vendor</th>
                <th className="text-left font-semibold p-2 border-b border-border">Purpose</th>
                <th className="text-left font-semibold p-2 border-b border-border">Status</th>
                <th className="text-left font-semibold p-2 border-b border-border">Opt-out</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="p-2 border-b border-border/50 text-muted-foreground">
                  Google Analytics
                </td>
                <td className="p-2 border-b border-border/50 text-muted-foreground">
                  Aggregate page-view analytics
                </td>
                <td className="p-2 border-b border-border/50 text-muted-foreground">
                  When configured; consent-controlled
                </td>
                <td className="p-2 border-b border-border/50">
                  <a
                    href="https://tools.google.com/dlpage/gaoptout"
                    className="text-primary hover:underline"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Opt out
                  </a>
                </td>
              </tr>
              <tr>
                <td className="p-2 text-muted-foreground">Google AdSense</td>
                <td className="p-2 text-muted-foreground">Display advertising</td>
                <td className="p-2 text-muted-foreground">When configured; consent-controlled</td>
                <td className="p-2">
                  <a
                    href="https://adssettings.google.com"
                    className="text-primary hover:underline"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Opt out
                  </a>
                </td>
              </tr>
              <tr>
                <td className="p-2 border-t border-border/50 text-muted-foreground">Ahrefs Analytics</td>
                <td className="p-2 border-t border-border/50 text-muted-foreground">
                  Aggregate traffic analytics
                </td>
                <td className="p-2 border-t border-border/50 text-muted-foreground">
                  Loads only after cookie consent is accepted
                </td>
                <td className="p-2 border-t border-border/50 text-muted-foreground">
                  Reject cookies in the banner
                </td>
              </tr>
              <tr>
                <td className="p-2 border-t border-border/50 text-muted-foreground">
                  Media storage / database / hosting providers
                </td>
                <td className="p-2 border-t border-border/50 text-muted-foreground">
                  Store account, dynamic-link, card and uploaded-media data; serve the site and
                  its logs
                </td>
                <td className="p-2 border-t border-border/50 text-muted-foreground">
                  Only for the opt-in features described above, plus normal site operation
                </td>
                <td className="p-2 border-t border-border/50 text-muted-foreground">
                  Do not use those features; delete saved items or your account
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* How We Use Your Data */}
      <section>
        <h2 className="text-2xl font-bold mb-4 text-foreground">How We Use Your Data</h2>
        <ul className="space-y-2 text-muted-foreground text-sm list-disc list-inside">
          <li>Analytics data: to understand usage patterns and improve the tools.</li>
          <li>
            Account, saved-code, dynamic-link, card and upload data: only to provide the feature
            you chose, including redirecting dynamic links and showing owners their scan counts.
          </li>
          <li>Abuse reports and moderation records: to block phishing or malware links.</li>
          <li>Server log data: to detect and prevent abuse, DDoS, and security threats.</li>
          <li>
            Advertising cookies (if consented): to display relevant advertisements that fund the
            free service.
          </li>
        </ul>
      </section>

      {/* Your Rights (GDPR) */}
      <section>
        <h2 className="text-2xl font-bold mb-4 text-foreground">Your Rights (GDPR / EEA)</h2>
        <div className="space-y-4 text-muted-foreground leading-relaxed">
          <p>If you are located in the European Economic Area, you have the following rights:</p>
          <ul className="space-y-2 text-sm list-disc list-inside">
            <li>
              <strong className="text-foreground">Access:</strong> request a copy of personal data
              we hold about you.
            </li>
            <li>
              <strong className="text-foreground">Rectification:</strong> request correction of
              inaccurate data.
            </li>
            <li>
              <strong className="text-foreground">Erasure:</strong> request deletion of your data
              where no overriding legitimate interest applies.
            </li>
            <li>
              <strong className="text-foreground">Restriction:</strong> request that we restrict
              processing of your data.
            </li>
            <li>
              <strong className="text-foreground">Portability:</strong> receive your data in a
              structured, machine-readable format.
            </li>
            <li>
              <strong className="text-foreground">Object:</strong> object to processing based on
              legitimate interests.
            </li>
            <li>
              <strong className="text-foreground">Complaint:</strong> lodge a complaint with your
              national data protection supervisory authority.
            </li>
          </ul>
          <p>
            To exercise any of these rights, contact{' '}
            <a href="mailto:privacy@freeqrcode.tools" className="text-primary hover:underline">
              privacy@freeqrcode.tools
            </a>
            . Because we collect minimal data, many requests can be fulfilled immediately.
          </p>
        </div>
      </section>

      {/* Data Retention */}
      <section>
        <h2 className="text-2xl font-bold mb-4 text-foreground">Data Retention</h2>
        <p className="text-muted-foreground leading-relaxed">
          Raw dynamic-link scan events are automatically deleted after 400 days. Account data,
          saved codes, dynamic links, hosted cards and uploaded media are kept until you delete
          the item or your account, or until the feature is discontinued; deleting your account
          deletes your saved codes and their scan events. Server and provider logs are retained
          according to the provider&apos;s settings. localStorage data is stored on your device
          and is entirely within your control — delete it at any time via your browser settings,
          bearing in mind that locally kept drafts and histories will be lost.
        </p>
      </section>

      {/* Children */}
      <section>
        <h2 className="text-2xl font-bold mb-4 text-foreground">Children&apos;s Privacy</h2>
        <p className="text-muted-foreground leading-relaxed">
          QR Code Tools is not directed at children under 13. We do not knowingly collect any
          information from children. Our contact form opens your own mail client rather than
          submitting to our servers. If you believe a child has sent us personal information,
          please notify us at{' '}
          <a href="mailto:privacy@freeqrcode.tools" className="text-primary hover:underline">
            privacy@freeqrcode.tools
          </a>{' '}
          and we will delete it promptly.
        </p>
      </section>

      {/* Pre-related AdSlot */}
      <AdSlot id="privacy-pre-related" format="horizontal-banner" />

      {/* Changes */}
      <section>
        <h2 className="text-2xl font-bold mb-4 text-foreground">Changes to This Policy</h2>
        <p className="text-muted-foreground leading-relaxed">
          We may update this Privacy Policy from time to time. When we do, we will update the
          &quot;Last updated&quot; date at the top of this page. Continued use of QR Code Tools
          after a policy change constitutes acceptance of the updated terms. We will not make
          material changes without providing reasonable notice via the site.
        </p>
      </section>

      {/* Contact */}
      <section>
        <h2 className="text-2xl font-bold mb-4 text-foreground">Contact</h2>
        <p className="text-muted-foreground leading-relaxed">
          Privacy-related questions:{' '}
          <a href="mailto:privacy@freeqrcode.tools" className="text-primary hover:underline">
            privacy@freeqrcode.tools
          </a>
        </p>
      </section>

      {/* Bottom AdSlot */}
      <AdSlot id="privacy-bottom" format="horizontal-banner" />
    </div>
  );
}
