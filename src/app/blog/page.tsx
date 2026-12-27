import type { Metadata } from 'next';
import Link from 'next/link';
import { getAllArticleMeta, getArticleMetaBySlug } from '@/lib/articles';
import { getCategoryHubs } from '@/lib/related-articles';
import { isRemoved } from '@/lib/seo/indexing-policy';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { AdSlot } from '@/components/AdSlot';
import { suiteTools } from '@/config/site';
import { BookOpen, Calendar, Clock, ArrowRight, UserCheck } from 'lucide-react';

export const metadata: Metadata = {
  title: 'QR Code Engineering & Standards Hub — Guides & Research',
  description:
    'Deep-dive engineering guides, Reed-Solomon math, ISO/IEC 18004 standards, printing guidelines, and mobile scan diagnostics from QR Code Tools.',
  alternates: { canonical: 'https://freeqrcode.tools/blog' },
};

const PAGE_SIZE = 24;

export default async function BlogIndexPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page: pageParam } = await searchParams;
  // Step 5: policy-removed posts are withdrawn from the hub listing
  // (they leave the sitemap in the same change; the pages themselves
  // keep serving until the removal-activation commit lands).
  const allArticles = getAllArticleMeta().filter((a) => !isRemoved(`/blog/${a.slug}`));
  const totalPages = Math.max(1, Math.ceil(allArticles.length / PAGE_SIZE));
  const requested = Number.parseInt(pageParam ?? '1', 10);
  const page = Math.min(Math.max(Number.isNaN(requested) ? 1 : requested, 1), totalPages);
  const articles = allArticles.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const pageHref = (n: number) => (n <= 1 ? '/blog' : `/blog?page=${n}`);

  // Discovery hubs (page 1 only): category samples + recently updated +
  // start-here guides link far deeper than the 24-article first page,
  // without creating any new templated URLs.
  const categoryHubs = page === 1 ? getCategoryHubs(allArticles, 6) : [];
  const recentlyUpdated =
    page === 1
      ? [...allArticles]
          .sort(
            (a, b) =>
              b.updatedAt.localeCompare(a.updatedAt) || a.slug.localeCompare(b.slug),
          )
          .slice(0, 8)
      : [];
  const startHere =
    page === 1
      ? [
          'how-qr-codes-work',
          'qr-code-sizes-for-printing',
          'static-vs-dynamic-qr-codes',
          'qr-code-error-correction',
          'how-to-make-wifi-qr-code',
          'qr-code-security-best-practices',
        ]
          .map((slug) => getArticleMetaBySlug(slug))
          .filter(
            (a): a is NonNullable<typeof a> =>
              a !== undefined && !isRemoved(`/blog/${a.slug}`),
          )
      : [];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Breadcrumbs items={[{ label: 'Resources & Guides', href: '/blog' }]} />

      <header className="mb-10 text-center sm:text-left">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary mb-3">
          <BookOpen className="w-3.5 h-3.5" />
          <span>Technical Knowledge Base</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
          QR Code Standards, Optics & Guides
        </h1>
        <p className="text-muted-foreground text-sm sm:text-base max-w-3xl mt-2 leading-relaxed">
          Comprehensive, peer-reviewed engineering analyses covering optical camera physics, Galois
          Field error correction, commercial print substrates, and international payment protocols.
        </p>
      </header>

      {/* Top Banner AdSlot */}
      <AdSlot id="blog-index-top" format="horizontal-banner" />

      {/* Articles Grid */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 mt-8">
        {articles.map((article) => (
          <article
            key={article.slug}
            className="flex flex-col justify-between border border-border/70 rounded-2xl p-6 bg-card hover:shadow-lg transition-all hover:border-primary/40 group"
          >
            <div>
              <div className="flex items-center justify-between text-xs text-muted-foreground mb-3">
                <span className="px-2 py-0.5 rounded-md bg-muted font-medium text-foreground/80">
                  {article.category}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {article.readTime}
                </span>
              </div>

              <h2 className="font-bold text-lg text-foreground group-hover:text-primary transition-colors leading-snug mb-3">
                <Link href={`/blog/${article.slug}`}>{article.title}</Link>
              </h2>

              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed line-clamp-3 mb-4">
                {article.description}
              </p>
            </div>

            <div className="pt-4 border-t border-border/50 flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                <UserCheck className="w-3 h-3 text-primary" />
                <span className="truncate max-w-[120px]">{article.author}</span>
              </div>
              <Link
                href={`/blog/${article.slug}`}
                className="inline-flex items-center gap-1 text-xs font-semibold text-primary group-hover:translate-x-0.5 transition-transform"
              >
                <span>Read Guide</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </article>
        ))}
      </div>

      {/* Server-rendered pagination — plain anchors, no client JS, so every
          page of the index is crawlable HTML. */}
      {totalPages > 1 && (
        <nav aria-label="Blog pages" className="mt-10 flex flex-wrap items-center gap-2">
          {page > 1 && (
            <Link
              href={pageHref(page - 1)}
              className="px-3 py-1.5 rounded-md border border-border text-sm font-medium hover:border-primary/40"
            >
              Previous
            </Link>
          )}
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) =>
            n === page ? (
              <span
                key={n}
                aria-current="page"
                className="px-3 py-1.5 rounded-md bg-primary text-primary-foreground text-sm font-semibold"
              >
                {n}
              </span>
            ) : (
              <Link
                key={n}
                href={pageHref(n)}
                className="px-3 py-1.5 rounded-md border border-border text-sm font-medium hover:border-primary/40"
              >
                {n}
              </Link>
            )
          )}
          {page < totalPages && (
            <Link
              href={pageHref(page + 1)}
              className="px-3 py-1.5 rounded-md border border-border text-sm font-medium hover:border-primary/40"
            >
              Next
            </Link>
          )}
        </nav>
      )}

      <AdSlot id="blog-bottom" format="horizontal-banner" />

      {page === 1 && startHere.length > 0 && (
        <section aria-label="Start here" className="mt-12 pt-10 border-t border-border/60">
          <h2 className="text-lg font-bold text-foreground mb-1">Start here</h2>
          <p className="text-sm text-muted-foreground mb-5">
            The core guides most readers need first.
          </p>
          <ul className="grid gap-2 sm:grid-cols-2">
            {startHere.map((article) => (
              <li key={article.slug}>
                <Link
                  href={`/blog/${article.slug}`}
                  className="block rounded-lg border border-border/60 bg-card hover:border-primary/40 hover:bg-primary/5 transition-colors px-3 py-2.5 text-sm font-medium text-foreground hover:text-primary"
                >
                  {article.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {page === 1 && recentlyUpdated.length > 0 && (
        <section aria-label="Recently updated guides" className="mt-12 pt-10 border-t border-border/60">
          <h2 className="text-lg font-bold text-foreground mb-1">Recently updated guides</h2>
          <p className="text-sm text-muted-foreground mb-5">
            Guides rewritten or reviewed most recently.
          </p>
          <ul className="grid gap-2 sm:grid-cols-2">
            {recentlyUpdated.map((article) => (
              <li key={article.slug}>
                <Link
                  href={`/blog/${article.slug}`}
                  className="block rounded-lg border border-border/60 bg-card hover:border-primary/40 hover:bg-primary/5 transition-colors px-3 py-2.5 text-sm font-medium text-foreground hover:text-primary"
                >
                  {article.title}
                  <span className="block text-[11px] text-muted-foreground mt-0.5">
                    Updated {article.updatedAt}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {page === 1 &&
        categoryHubs.map((hub) => (
          <section
            key={hub.category}
            id={`category-${hub.category.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
            aria-label={`${hub.category} guides`}
            className="mt-12 pt-10 border-t border-border/60"
          >
            <h2 className="text-lg font-bold text-foreground mb-1">{hub.category}</h2>
            <p className="text-sm text-muted-foreground mb-5">
              {hub.count} guides in this category — recently updated examples below, full list
              via the pages above.
            </p>
            <ul className="grid gap-2 sm:grid-cols-2">
              {hub.sample.map((article) => (
                <li key={article.slug}>
                  <Link
                    href={`/blog/${article.slug}`}
                    className="block rounded-lg border border-border/60 bg-card hover:border-primary/40 hover:bg-primary/5 transition-colors px-3 py-2.5 text-sm font-medium text-foreground hover:text-primary"
                  >
                    {article.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}

      {/* Featured Tools — internal link section to boost discovery of key tools from blog */}
      <section className="mt-12 pt-10 border-t border-border/60">
        <h2 className="text-lg font-bold text-foreground mb-1">Featured Tools</h2>
        <p className="text-sm text-muted-foreground mb-5">
          Try the tools mentioned in our guides — all free, no sign-up required.
        </p>
        <div className="grid gap-2 grid-cols-2 sm:grid-cols-3 lg:grid-cols-3">
          {[
            { href: '/url-qr-code-generator', label: 'URL QR Code Generator' },
            { href: '/wifi-qr-code-generator', label: 'WiFi QR Code Generator' },
            { href: '/vcard-qr-code-generator', label: 'vCard QR Code Generator' },
            { href: '/whatsapp-qr-code-generator', label: 'WhatsApp QR Code Generator' },
            ...suiteTools,
            { href: '/qr-safety-checker', label: 'QR Safety Checker' },
            { href: '/qr-contrast-checker', label: 'QR Contrast Checker' },
            { href: '/qr-print-cost-calculator', label: 'QR Print Cost Calculator' },
            { href: '/bulk-generator', label: 'Bulk QR Generator' },
            { href: '/qr-payload-inspector', label: 'QR Payload Inspector' },
            { href: '/qr-a-b-test-planner', label: 'QR A/B Test Planner' },
            { href: '/qr-redirect-chain-viewer', label: 'QR Redirect Chain Viewer' },
            { href: '/tools', label: 'All Tools Directory →' },
          ].map((tool) => (
            <Link
              key={tool.href}
              href={tool.href}
              className="rounded-lg border border-border/60 bg-card hover:border-primary/40 hover:bg-primary/5 transition-colors px-3 py-2.5 text-sm font-medium text-foreground hover:text-primary"
            >
              {tool.label}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
