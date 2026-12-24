import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Link from 'next/link';
import { getAllArticleMeta, getArticleMetaBySlug, getArticleBySlugAsync } from '@/lib/articles';
import { renderBlogMarkdown } from '@/lib/blog-markdown';
import { getRelatedArticles } from '@/lib/related-articles';
import { visiblePublishedAt } from '@/lib/article-dates';
import { hydrateLongFormArticle } from '@/lib/long-form-articles';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { AdSlot } from '@/components/ads/AdSlot';
import { AdInContent } from '@/components/ads/AdInContent';
import { siteConfig } from '@/config/site';
import { Calendar, Clock, UserCheck, ArrowRight } from 'lucide-react';
import { auditVerdict } from '@/content/audit';

interface Props {
  params: Promise<{ slug: string }>;
}

/**
 * Every article slug is known at build time (generateStaticParams below
 * enumerates the full corpus), so unknown slugs must 404 without an
 * on-demand render attempt in the Worker (CPU/Error 1102 budget).
 * New articles already require a rebuild (generated meta), so this
 * removes no publishing path.
 */
export const dynamicParams = false;

export async function generateStaticParams() {
  const articles = getAllArticleMeta();
  return articles.map((article) => ({
    slug: article.slug,
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticleMetaBySlug(slug);

  if (!article) {
    return { title: 'Article Not Found | QR Code Tools' };
  }

  const url = `${siteConfig.url}/blog/${article.slug}`;

  return {
    title: article.metaTitle ? { absolute: article.metaTitle } : `${article.title} — QR Code Tools`,
    description: article.metaDescription ?? article.description,
    robots: {
      index: true,
      follow: true,
    },
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: article.metaTitle ?? article.title,
      description: article.metaDescription ?? article.description,
      type: 'article',
      // Suppress future Published dates (owner decision 2026-12-12):
      // omit article:published_time rather than emit a future date.
      ...(visiblePublishedAt(article.publishedAt)
        ? { publishedTime: visiblePublishedAt(article.publishedAt) }
        : {}),
      modifiedTime: article.updatedAt,
      authors: [article.author],
      url,
    },
    twitter: {
      card: 'summary_large_image',
      title: article.metaTitle ?? article.title,
      description: article.metaDescription ?? article.description,
    },
  };
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const baseArticle = await getArticleBySlugAsync(slug);

  if (!baseArticle) {
    notFound();
  }

  const article = await hydrateLongFormArticle(baseArticle);
  const relatedArticles = getRelatedArticles(article, getAllArticleMeta(), 6);
  const renderedContent = renderBlogMarkdown(article.content);
  const showTableOfContents =
    article.content.length >= 20000 || renderedContent.headings.length >= 10;
  const authorIsEditorialTeam = /editorial team$/i.test(article.author.trim());

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    headline: article.title,
    description: article.description,
    author: authorIsEditorialTeam
      ? {
          '@type': 'Organization',
          name: article.author,
          url: siteConfig.url,
        }
      : {
          '@type': 'Person',
          name: article.author,
        },
    // Suppress future Published dates: omit datePublished, keep dateModified.
    ...(visiblePublishedAt(article.publishedAt)
      ? { datePublished: visiblePublishedAt(article.publishedAt) }
      : {}),
    dateModified: article.updatedAt,
    publisher: {
      '@type': 'Organization',
      name: siteConfig.name,
      url: siteConfig.url,
    },
  };

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: article.faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(articleJsonLd).replace(/</g, '\\u003c'),
        }}
      />
      {article.faqs.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(faqJsonLd).replace(/</g, '\\u003c'),
          }}
        />
      )}

      <Breadcrumbs
        items={[
          { label: 'Resources & Blog', href: '/blog' },
          { label: article.title, href: `/blog/${article.slug}` },
        ]}
      />

      <AdSlot
        slot={`blog-${slug}-top`}
        format="leaderboard"
        eligible={auditVerdict('/blog/' + slug).passed}
      />

      {/* Header */}
      <header className="mb-8 border-b border-border/60 pb-6">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary mb-3">
          <span>{article.category}</span>
        </div>
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-foreground leading-tight mb-4">
          {article.title}
        </h1>

        <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <UserCheck className="w-3.5 h-3.5 text-primary" />
            <span>{article.author}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5" />
            <span>
              {visiblePublishedAt(article.publishedAt)
                ? `Published ${visiblePublishedAt(article.publishedAt)} (Updated ${article.updatedAt})`
                : `Updated ${article.updatedAt}`}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" />
            <span>{article.readTime}</span>
          </div>
        </div>
      </header>

      {showTableOfContents && (
        <nav
          aria-label="Table of contents"
          className="mb-10 rounded-2xl border border-border/70 bg-muted/30 p-5 sm:p-6"
        >
          <h2 className="mb-4 text-base font-bold tracking-tight text-foreground">
            Table of contents
          </h2>
          <ol className="space-y-2 text-sm leading-6">
            {renderedContent.headings
              .filter((heading) => heading.level === 2)
              .map((heading) => (
                <li key={heading.id}>
                  <a
                    href={`#${heading.id}`}
                    className="text-muted-foreground underline decoration-border underline-offset-4 transition-colors hover:text-primary hover:decoration-primary"
                  >
                    {heading.text}
                  </a>
                </li>
              ))}
          </ol>
        </nav>
      )}

      {/* Main Editorial Content */}
      <article className="max-w-none text-slate-700 dark:text-slate-300">
        <div
          className="markdown-content min-w-0 [overflow-wrap:anywhere]"
          dangerouslySetInnerHTML={{ __html: renderedContent.html }}
        />
      </article>

      {/* Mid-article ad slot */}
      <AdSlot
        slot={siteConfig.adsense.slotInContent || 'test-slot'}
        format="in-article"
        eligible={true}
      />

      {/* Google AdSense in-content slot — below article body, above FAQ */}
      <AdInContent eligible={auditVerdict('/blog/' + slug).passed} />

      {/* FAQ Section */}
      {article.faqs.length > 0 && (
        <section className="mt-12 pt-8 border-t border-border/60">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight mb-6">
            Frequently Asked Questions
          </h2>
          <div className="space-y-4">
            {article.faqs.map((faq, i) => (
              <div key={i} className="rounded-xl border border-border/70 bg-card p-5 shadow-xs">
                <h3 className="font-semibold text-base text-foreground mb-2">{faq.question}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{faq.answer}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <AdSlot
        slot={`blog-${slug}-pre-related`}
        format="leaderboard"
        eligible={auditVerdict('/blog/' + slug).passed}
      />

      {/* Related guides — contextual internal links so deep articles are
          discoverable from their topical neighbours, not only via blog
          pagination. Deterministic selection, real anchors, no self-link. */}
      {relatedArticles.length > 0 && (
        <section aria-label="Related guides" className="mt-12 pt-8 border-t border-border/60">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight mb-6">Related guides</h2>
          <ul className="grid gap-4 sm:grid-cols-2">
            {relatedArticles.map((related) => (
              <li
                key={related.slug}
                className="rounded-xl border border-border/70 bg-card p-5 hover:border-primary/40 transition-colors"
              >
                <span className="text-[11px] font-medium text-muted-foreground">
                  {related.category} · {related.readTime}
                </span>
                <h3 className="font-semibold text-base text-foreground mt-1 leading-snug">
                  <Link href={`/blog/${related.slug}`} className="hover:text-primary">
                    {related.title}
                  </Link>
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed mt-2 line-clamp-2">
                  {related.description}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Internal Linking Box: Direct link to related tool */}
      <section className="mt-12 p-6 rounded-2xl bg-gradient-to-r from-primary/10 via-primary/5 to-transparent border border-primary/20">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-bold text-base sm:text-lg text-foreground">
              Ready to generate high-precision QR codes?
            </h3>
            <p className="text-xs sm:text-sm text-muted-foreground mt-1">
              Test your designs in real-time with our 100% client-side QR studio suite. Zero
              tracking, instant vector downloads.
            </p>
          </div>
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-xs sm:text-sm font-semibold hover:opacity-95 transition-opacity shrink-0"
          >
            <span>Open QR Code Studio</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      <AdSlot
        slot={`blog-${slug}-bottom`}
        format="leaderboard"
        eligible={auditVerdict('/blog/' + slug).passed}
      />
    </div>
  );
}
