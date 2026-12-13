import type { ReactNode } from 'react';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { AdSlot } from '@/components/AdSlot';
import { RelatedTools } from '@/components/seo/RelatedTools';
import type { Block, ToolContent } from '@/content/everyday/types';

function renderBlock(b: Block, i: number) {
  switch (b.t) {
    case 'p':
      return (
        <p key={i} className="leading-relaxed text-foreground/90">
          {b.text}
        </p>
      );
    case 'ul':
      return (
        <ul key={i} className="list-disc pl-6 space-y-1.5 leading-relaxed text-foreground/90">
          {b.items.map((x, j) => (
            <li key={j}>{x}</li>
          ))}
        </ul>
      );
    case 'ol':
      return (
        <ol key={i} className="list-decimal pl-6 space-y-1.5 leading-relaxed text-foreground/90">
          {b.items.map((x, j) => (
            <li key={j}>{x}</li>
          ))}
        </ol>
      );
    case 'note':
      return (
        <p
          key={i}
          className="rounded-lg border border-primary/30 bg-primary/5 p-4 text-sm leading-relaxed"
        >
          {b.text}
        </p>
      );
    case 'table':
      return (
        <div key={i} className="overflow-x-auto">
          <table className="w-full text-sm border border-border/70 rounded-lg">
            <thead className="bg-muted/50">
              <tr>
                {b.head.map((h, j) => (
                  <th key={j} className="text-left font-semibold p-2.5 border-b border-border/70">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {b.rows.map((r, j) => (
                <tr key={j} className="odd:bg-muted/20">
                  {r.map((cell, k) => (
                    <td key={k} className="p-2.5 border-b border-border/40 align-top">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
  }
}

/** Page shell: header, the live tool, a long-form guide, FAQ and related links. */
export function ToolArticle({
  content: c,
  children,
}: {
  content: ToolContent;
  children: ReactNode;
}) {
  const slugId = c.path.replace('/', '');
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: c.name,
    applicationCategory: c.appCategory,
    operatingSystem: 'All',
    description: c.description,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  };
  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: c.faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };
  const midpoint = Math.floor(c.sections.length / 2);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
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
          { label: 'Tools', href: '/tools' },
          { label: c.name, href: c.path },
        ]}
      />
      <header className="mb-8">
        <span className="inline-flex px-3 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary mb-3">
          {c.badge}
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">{c.name}</h1>
        <p className="text-muted-foreground text-sm sm:text-base max-w-3xl mt-2 leading-relaxed">
          {c.lead}
        </p>
      </header>

      <section aria-label={`${c.name} tool`} className="mb-10">
        {children}
      </section>

      <AdSlot id={`${slugId}-after-tool`} format="horizontal-banner" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 mt-10">
        <nav
          aria-label="On this page"
          className="lg:col-span-3 lg:sticky lg:top-20 self-start text-sm"
        >
          <p className="font-semibold mb-2">On this page</p>
          <ol className="space-y-1.5 text-muted-foreground">
            {c.sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="hover:text-primary hover:underline">
                  {s.title}
                </a>
              </li>
            ))}
            <li>
              <a href="#faq" className="hover:text-primary hover:underline">
                Frequently asked questions
              </a>
            </li>
          </ol>
        </nav>

        <article className="lg:col-span-9 space-y-10">
          {c.sections.map((s, idx) => (
            <section key={s.id} id={s.id} className="space-y-4 scroll-mt-24">
              <h2 className="text-2xl font-bold tracking-tight">{s.title}</h2>
              {s.blocks.map(renderBlock)}
              {idx === midpoint ? <AdSlot id={`${slugId}-in-content`} format="in-article" /> : null}
            </section>
          ))}

          <section id="faq" className="space-y-4 scroll-mt-24">
            <h2 className="text-2xl font-bold tracking-tight">Frequently asked questions</h2>
            <div className="space-y-5">
              {c.faqs.map((f) => (
                <div key={f.q}>
                  <h3 className="font-semibold">{f.q}</h3>
                  <p className="leading-relaxed text-foreground/90 mt-1">{f.a}</p>
                </div>
              ))}
            </div>
          </section>

          <p className="text-xs text-muted-foreground border-t border-border/60 pt-4">
            Last reviewed {c.reviewed}. This page is written by the QR Studio editorial team for
            general information. It is not professional financial, medical, legal or security
            advice.
          </p>
        </article>
      </div>

      <div className="mt-12 pt-8 border-t border-border/60">
        <RelatedTools currentPath={c.path} category="Everyday Tools" />
      </div>
    </div>
  );
}
