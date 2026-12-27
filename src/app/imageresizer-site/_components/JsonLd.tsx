import type { ReactNode } from 'react';

export function JsonLd({ graph }: { graph: Record<string, unknown>[] }): ReactNode {
  const payload = { '@context': 'https://schema.org', '@graph': graph };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(payload) }}
    />
  );
}
