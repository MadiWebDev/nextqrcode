'use client';

/**
 * Reference sheet panel (Phase 11): build a standalone referee sheet
 * that matches the active resume's design tokens (font pair + accent).
 * The starter copies referees from the resume's own references
 * section — never invents one. Sheets live in the same local store
 * as resumes and export through the same print-to-PDF pipeline plus
 * DOCX/TXT.
 */
import { useCallback, useEffect, useState } from 'react';
import type { ReferenceSheet, ResumeDoc } from '../../_lib/schema';
import type { ResumeStore } from '../../_lib/db';
import {
  buildReferenceSheetDocx,
  newReferee,
  newReferenceSheet,
  referenceSheetPlainText,
  starterReferenceSheet,
  touchReferenceSheet,
} from '../../_lib/references';
import { fontPair } from '../../_lib/fonts';
import { saveBlob } from '../../_lib/exports/download';

export function ReferenceSheetPanel({ doc, store }: { doc: ResumeDoc; store: ResumeStore }) {
  const [sheets, setSheets] = useState<ReferenceSheet[]>([]);
  const [current, setCurrent] = useState<ReferenceSheet | null>(null);

  const refresh = useCallback(async () => {
    const all = await store.listReferenceSheets();
    const mine = all.filter((s) => s.resumeId === doc.id).sort((a, b) => b.updatedAt - a.updatedAt);
    setSheets(mine);
    setCurrent((prev) => prev ?? mine[0] ?? null);
  }, [store, doc.id]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      await Promise.resolve();
      if (cancelled) return;
      const all = await store.listReferenceSheets();
      if (cancelled) return;
      const mine = all.filter((s) => s.resumeId === doc.id).sort((a, b) => b.updatedAt - a.updatedAt);
      setSheets(mine);
      setCurrent((prev) => prev ?? mine[0] ?? null);
    })();
    return () => {
      cancelled = true;
    };
  }, [store, doc.id]);

  const save = async (sheet: ReferenceSheet) => {
    const updated = touchReferenceSheet(sheet);
    setCurrent(updated);
    await store.putReferenceSheet(updated);
    void refresh();
  };

  const pair = fontPair(doc.theme.fontPair);
  const accent = doc.theme.accent || '#0f766e';

  const patchReferee = (id: string, patch: Partial<ReferenceSheet['referees'][number]>) => {
    if (!current) return;
    void save({
      ...current,
      referees: current.referees.map((r) => (r.id === id ? { ...r, ...patch } : r)),
    });
  };

  return (
    <div className="space-y-3 rounded-lg border border-border bg-card p-3">
      <h2 className="text-sm font-semibold">Reference sheet</h2>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="min-h-11 rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground"
          onClick={() => void save(starterReferenceSheet(doc))}
        >
          Build from my resume&apos;s references
        </button>
        <button
          type="button"
          className="min-h-11 rounded-md border border-input px-3 text-sm font-medium"
          onClick={() => void save(newReferenceSheet(doc.id))}
        >
          Blank sheet
        </button>
        {sheets.length > 1 && current ? (
          <select
            aria-label="Your reference sheets for this resume"
            value={current.id}
            onChange={(e) => setCurrent(sheets.find((s) => s.id === e.target.value) ?? null)}
            className="min-h-11 rounded-md border border-input bg-background px-2 py-1 text-sm"
          >
            {sheets.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title || 'Untitled sheet'} — {new Date(s.updatedAt).toLocaleDateString()}
              </option>
            ))}
          </select>
        ) : null}
      </div>

      {current ? (
        <div className="space-y-3">
          <div className="grid gap-2 sm:grid-cols-2">
            <label className="block space-y-1">
              <span className="text-xs font-medium">Sheet title</span>
              <input
                value={current.title}
                onChange={(e) => void save({ ...current, title: e.target.value })}
                className="min-h-11 w-full rounded-md border border-input bg-background px-2 py-1 text-sm"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium">Intro line</span>
              <input
                value={current.intro}
                onChange={(e) => void save({ ...current, intro: e.target.value })}
                className="min-h-11 w-full rounded-md border border-input bg-background px-2 py-1 text-sm"
              />
            </label>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-medium">Referees</p>
            {current.referees.map((r) => (
              <div key={r.id} className="grid gap-2 rounded-md border border-input p-2 sm:grid-cols-2">
                <label className="block space-y-1">
                  <span className="text-xs font-medium">Name</span>
                  <input
                    value={r.name}
                    onChange={(e) => patchReferee(r.id, { name: e.target.value })}
                    className="min-h-11 w-full rounded-md border border-input bg-background px-2 py-1 text-sm"
                    placeholder="Dr A. Example"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-medium">Role / relationship</span>
                  <input
                    value={r.role ?? ''}
                    onChange={(e) => patchReferee(r.id, { role: e.target.value })}
                    className="min-h-11 w-full rounded-md border border-input bg-background px-2 py-1 text-sm"
                    placeholder="Ward Manager, Example Hospital"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-medium">Contact</span>
                  <input
                    value={r.contact ?? ''}
                    onChange={(e) => patchReferee(r.id, { contact: e.target.value })}
                    className="min-h-11 w-full rounded-md border border-input bg-background px-2 py-1 text-sm"
                    placeholder="email or phone"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-medium">Note (optional)</span>
                  <input
                    value={r.note ?? ''}
                    onChange={(e) => patchReferee(r.id, { note: e.target.value })}
                    className="min-h-11 w-full rounded-md border border-input bg-background px-2 py-1 text-sm"
                    placeholder="Worked together 2021–2024"
                  />
                </label>
                <button
                  type="button"
                  className="min-h-11 justify-self-start rounded-md px-2 text-sm font-medium text-destructive"
                  onClick={() =>
                    void save({ ...current, referees: current.referees.filter((x) => x.id !== r.id) })
                  }
                >
                  Remove referee
                </button>
              </div>
            ))}
            <button
              type="button"
              className="min-h-11 rounded-md border border-input px-3 text-sm font-medium"
              onClick={() => void save({ ...current, referees: [...current.referees, newReferee()] })}
            >
              Add a referee
            </button>
          </div>

          <div
            className="rb-refsheet-page resume-page mx-auto bg-white p-8 text-neutral-900 shadow ring-1 ring-border"
            style={{ maxWidth: 794, fontFamily: pair.body, fontSize: 14.5, lineHeight: 1.6 }}
          >
            <p style={{ fontFamily: pair.heading, fontSize: 20, fontWeight: 700, margin: 0 }}>
              {doc.basics.name}
            </p>
            <p className="text-sm text-neutral-500">
              {[doc.basics.email, doc.basics.phone, doc.basics.location].filter(Boolean).join(' · ')}
            </p>
            <p className="mt-6 font-semibold" style={{ color: accent, fontFamily: pair.heading }}>
              {current.title || 'Professional References'}
            </p>
            {current.intro ? <p className="mt-2">{current.intro}</p> : null}
            {current.referees.map((r) => (
              <div key={r.id} className="mt-4">
                <p className="font-semibold">{r.name || '[Referee name]'}</p>
                {r.role ? <p>{r.role}</p> : null}
                {r.contact ? <p>{r.contact}</p> : null}
                {r.note ? <p className="text-neutral-500 italic">{r.note}</p> : null}
              </div>
            ))}
            {current.referees.length === 0 ? (
              <p className="mt-4 text-neutral-500">No referees yet — add one above.</p>
            ) : null}
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="min-h-11 rounded-md border border-input px-3 text-sm font-medium"
              onClick={() => {
                const style = document.createElement('style');
                style.textContent =
                  '@media print { .resume-page { visibility: hidden !important; } .rb-refsheet-page, .rb-refsheet-page * { visibility: visible !important; } } @page { size: A4; margin: 0; }';
                document.head.appendChild(style);
                const cleanup = () => {
                  style.remove();
                  window.removeEventListener('afterprint', cleanup);
                };
                window.addEventListener('afterprint', cleanup);
                setTimeout(cleanup, 60_000);
                window.print();
              }}
            >
              PDF (print)
            </button>
            <button
              type="button"
              className="min-h-11 rounded-md border border-input px-3 text-sm font-medium"
              onClick={() =>
                void buildReferenceSheetDocx(current, doc).then((blob) =>
                  saveBlob(blob, 'reference-sheet.docx')
                )
              }
            >
              DOCX
            </button>
            <button
              type="button"
              className="min-h-11 rounded-md border border-input px-3 text-sm font-medium"
              onClick={() =>
                saveBlob(
                  new Blob([referenceSheetPlainText(current, doc)], { type: 'text/plain' }),
                  'reference-sheet.txt'
                )
              }
            >
              TXT
            </button>
            <button
              type="button"
              className="min-h-11 rounded-md px-3 text-sm font-medium text-destructive"
              onClick={() => {
                void store.deleteReferenceSheet(current.id).then(() => {
                  setCurrent(null);
                  void refresh();
                });
              }}
            >
              Delete sheet
            </button>
          </div>
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">
          No reference sheet yet for this resume. Build one from the references already on your resume, or
          start blank — only ever list people who have agreed to be contacted.
        </p>
      )}
    </div>
  );
}
