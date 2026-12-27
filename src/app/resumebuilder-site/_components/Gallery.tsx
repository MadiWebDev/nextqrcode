'use client';

/**
 * Template gallery (spec §7): filter by profession / category /
 * ATS-safe / photo / columns, live-rendered thumbnails from each
 * template's own fictional sample, and "Use this template" which
 * creates a real resume in the local store and opens the editor.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { TEMPLATE_META, loadTemplate, type TemplateMeta } from '../_lib/templates/registry';
import type { TemplateDef } from '../_lib/templates/types';
import { getStore } from '../_lib/db';
import { newResumeDoc } from '../_lib/defaults';
import { TemplateView } from './TemplateView';

/**
 * Lazy thumbnail: the template module (code + sample document) loads
 * only when the card approaches the viewport, and the sample renders
 * once. Before M3 the gallery loaded all 47 templates on mount just
 * to filter and badge them.
 */
function Thumb({ meta, onLoad }: { meta: TemplateMeta; onLoad: (def: TemplateDef) => void }) {
  const [def, setDef] = useState<TemplateDef | null>(null);
  const [near, setNear] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setNear(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: '600px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!near) return;
    let cancelled = false;
    void loadTemplate(meta.id).then((d) => {
      if (!cancelled) {
        setDef(d);
        onLoad(d);
      }
    });
    return () => {
      cancelled = true;
    };
    // onLoad is a stable setState wrapper in the parent.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [meta.id, near]);
  const doc = useMemo(() => def?.sample(), [def]);
  if (!def || !doc) {
    return (
      <div
        ref={ref}
        className="flex h-64 items-center justify-center text-xs text-muted-foreground"
      >
        Loading preview…
      </div>
    );
  }
  return (
    <div ref={ref} className="pointer-events-none h-64 overflow-hidden bg-neutral-100" aria-hidden>
      <div style={{ transform: 'scale(0.30)', transformOrigin: 'top left', width: '333%' }}>
        <TemplateView doc={doc} template={def} />
      </div>
    </div>
  );
}

export function Gallery() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [atsOnly, setAtsOnly] = useState(false);
  const [photoOnly, setPhotoOnly] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  // Only templates whose thumbnail has actually loaded (for the
  // "why this design" line); filtering/badging uses static metadata.
  const [defs, setDefs] = useState<Record<string, TemplateDef>>({});

  const categories = useMemo(
    () => Array.from(new Set(TEMPLATE_META.map((m) => m.category))).sort(),
    []
  );

  const filtered = TEMPLATE_META.filter((m) => {
    if (category !== 'all' && m.category !== category) return false;
    if (query && !`${m.name} ${m.profession}`.toLowerCase().includes(query.toLowerCase()))
      return false;
    if (atsOnly && !m.atsFriendly) return false;
    if (photoOnly && !m.supportsPhoto) return false;
    return true;
  });

  const applyTemplate = async (meta: TemplateMeta) => {
    setBusyId(meta.id);
    try {
      const store = await getStore();
      const doc = newResumeDoc({ templateId: meta.id, title: `${meta.profession} resume` });
      const def = defs[meta.id] ?? (await loadTemplate(meta.id));
      if (def.fontPair) doc.theme.fontPair = def.fontPair;
      doc.theme.accent = def.tokens.accent;
      await store.putResume(doc);
      router.push('/resume-builder/app');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="mt-8">
      <div className="flex flex-wrap items-end gap-3">
        <label className="block flex-1 space-y-1" style={{ minWidth: 220 }}>
          <span className="text-sm font-medium">Search by profession</span>
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g. nurse, accountant, driver"
          />
        </label>
        <label className="block space-y-1">
          <span className="text-sm font-medium">Category</span>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="min-h-11 rounded-md border border-input bg-background px-3 py-2 text-sm"
          >
            <option value="all">All categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
        <label className="flex min-h-11 items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={atsOnly}
            onChange={(e) => setAtsOnly(e.target.checked)}
            className="h-5 w-5"
          />
          ATS-friendly only
        </label>
        <label className="flex min-h-11 items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={photoOnly}
            onChange={(e) => setPhotoOnly(e.target.checked)}
            className="h-5 w-5"
          />
          With photo
        </label>
      </div>
      <p className="mt-3 text-sm text-muted-foreground" role="status">
        {filtered.length} of {TEMPLATE_META.length} templates
      </p>
      <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((meta) => {
          const def = defs[meta.id];
          return (
            <article
              key={meta.id}
              className="overflow-hidden rounded-lg border bg-card"
              style={{ contentVisibility: 'auto', containIntrinsicSize: 'auto 480px' }}
            >
              <Thumb
                meta={meta}
                onLoad={(d) => setDefs((prev) => (prev[d.id] ? prev : { ...prev, [d.id]: d }))}
              />
              <div className="space-y-2 p-4">
                <h2 className="font-semibold">{meta.name}</h2>
                <p className="text-sm text-muted-foreground">
                  {meta.profession} · {meta.category}
                </p>
                <p className="flex flex-wrap gap-1.5 text-xs">
                  <span
                    className={`rounded-full px-2 py-0.5 ${meta.atsFriendly ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-900 dark:text-emerald-100' : 'bg-violet-100 text-violet-900 dark:bg-violet-900 dark:text-violet-100'}`}
                  >
                    {meta.atsFriendly ? 'ATS-friendly' : 'Designed'}
                  </span>
                  {meta.supportsPhoto ? (
                    <span className="rounded-full bg-muted px-2 py-0.5">Photo</span>
                  ) : null}
                  <span className="rounded-full bg-muted px-2 py-0.5">
                    {meta.columns} column{meta.columns > 1 ? 's' : ''}
                  </span>
                </p>
                {def ? <p className="text-sm text-muted-foreground">{def.why}</p> : null}
                <Button
                  type="button"
                  disabled={busyId === meta.id}
                  onClick={() => void applyTemplate(meta)}
                >
                  {busyId === meta.id ? 'Opening…' : 'Use this template'}
                </Button>
              </div>
            </article>
          );
        })}
      </div>
      {filtered.length === 0 ? (
        <p className="mt-6 text-muted-foreground">
          No template matches those filters — try clearing one.
        </p>
      ) : null}
    </div>
  );
}
