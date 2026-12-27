'use client';

/**
 * AI bullet rewrite (M4). Honest states only:
 * - Not configured on this site → explained, no button that pretends.
 * - Configured → the exact text that will be sent is shown first,
 *   with a consent checkbox naming the provider host. Nothing is
 *   sent before the user ticks it and presses the button.
 * - A suggestion is never applied automatically: the user can edit
 *   it, accept it (through the editor's normal patch, so undo works)
 *   or reject it.
 * Only the chosen bullet and an optional typed target role leave the
 * browser. Name, contact details and sensitive fields are not sent.
 */
import { useEffect, useMemo, useState } from 'react';
import type { ResumeDoc, RichText } from '../../_lib/schema';
import { AI_LIMITS, type AiStatus } from '../../_lib/ai-rewrite';

interface BulletOption {
  key: string;
  label: string;
  text: string;
  sectionId: string;
  entryId: string;
  blockIndex: number;
  itemIndex: number;
}

function bulletOptions(doc: ResumeDoc): BulletOption[] {
  const out: BulletOption[] = [];
  for (const section of doc.sections) {
    const entries = [
      ...(section.experience ?? []).map((e) => ({ id: e.id, title: e.role, bullets: e.bullets })),
      ...(section.entries ?? []).map((e) => ({ id: e.id, title: e.title, bullets: e.bullets })),
    ];
    for (const entry of entries) {
      entry.bullets.forEach((block, blockIndex) => {
        if (block.type !== 'bullets') return;
        block.items.forEach((item, itemIndex) => {
          const text = item
            .map((s) => s.text)
            .join('')
            .trim();
          if (text.length < AI_LIMITS.bulletMinChars) return;
          out.push({
            key: `${section.id}:${entry.id}:${blockIndex}:${itemIndex}`,
            label: `${entry.title || section.title}: ${text.slice(0, 60)}${text.length > 60 ? '…' : ''}`,
            text,
            sectionId: section.id,
            entryId: entry.id,
            blockIndex,
            itemIndex,
          });
        });
      });
    }
  }
  return out;
}

export function AiRewritePanel({
  doc,
  patch,
}: {
  doc: ResumeDoc;
  patch: (fn: (d: ResumeDoc) => ResumeDoc) => void;
}) {
  const options = useMemo(() => bulletOptions(doc), [doc]);
  const [status, setStatus] = useState<AiStatus | null>(null);
  const [selectedKey, setSelectedKey] = useState('');
  const [targetRole, setTargetRole] = useState('');
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [suggestion, setSuggestion] = useState('');
  const [changes, setChanges] = useState<string[]>([]);
  const [applied, setApplied] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/resume-ai', { headers: { Accept: 'application/json' } })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('status'))))
      .then((data: AiStatus) => {
        if (!cancelled) setStatus(data);
      })
      .catch(() => {
        if (!cancelled) setStatus({ enabled: false, providerHost: null });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const selected = options.find((o) => o.key === selectedKey) ?? options[0] ?? null;

  const requestRewrite = async () => {
    if (!selected || !consent || busy) return;
    setBusy(true);
    setError('');
    setApplied(false);
    try {
      const res = await fetch('/api/resume-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bullet: selected.text.slice(0, AI_LIMITS.bulletMaxChars),
          ...(targetRole.trim()
            ? { targetRole: targetRole.trim().slice(0, AI_LIMITS.targetRoleMaxChars) }
            : {}),
          consent: true,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        suggestion?: string;
        changes?: string[];
        error?: string;
      };
      if (!res.ok || !data.suggestion) {
        setError(data.error ?? 'AI rewrite failed. Your bullet was not changed.');
        return;
      }
      setSuggestion(data.suggestion);
      setChanges(data.changes ?? []);
    } catch {
      setError('Could not reach the AI rewrite service. Your bullet was not changed.');
    } finally {
      setBusy(false);
    }
  };

  const accept = () => {
    if (!selected || !suggestion.trim()) return;
    let stale = false;
    let replaced = false;
    patch((d) => ({
      ...d,
      sections: d.sections.map((section) => {
        if (section.id !== selected.sectionId) return section;
        const rewrite = <T extends { id: string; bullets: RichText }>(
          entries: T[] | undefined
        ): T[] | undefined =>
          entries?.map((entry) => {
            if (entry.id !== selected.entryId) return entry;
            const bullets = entry.bullets.map((block, bi) => {
              if (bi !== selected.blockIndex || block.type !== 'bullets') return block;
              return {
                ...block,
                items: block.items.map((item, ii) => {
                  if (ii !== selected.itemIndex) return item;
                  const current = item
                    .map((s) => s.text)
                    .join('')
                    .trim();
                  if (current !== selected.text) {
                    stale = true;
                    return item;
                  }
                  replaced = true;
                  // Plain span: any bold/italic/link marks on this one
                  // bullet are reset, which the notice below states.
                  return [{ text: suggestion.trim() }];
                }),
              };
            });
            return { ...entry, bullets };
          });
        return {
          ...section,
          experience: rewrite(section.experience),
          entries: rewrite(section.entries),
        };
      }),
    }));
    if (stale || !replaced) {
      setError(
        'That bullet changed since the suggestion was made, so nothing was applied. Request a fresh rewrite.'
      );
      return;
    }
    setApplied(true);
    setSuggestion('');
    setChanges([]);
    setConsent(false);
  };

  if (status === null) {
    return <p className="text-sm text-muted-foreground">Checking whether AI rewrite is enabled…</p>;
  }

  if (!status.enabled) {
    return (
      <div className="space-y-2 text-sm">
        <p className="font-medium">AI rewrite is not enabled on this site yet.</p>
        <p className="text-muted-foreground">
          It needs a provider key configured by the site owner, and until then this tab will not
          pretend otherwise. The Writing, Job match and ATS health checks are real, run entirely in
          your browser, and send nothing anywhere.
        </p>
      </div>
    );
  }

  if (options.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Add an experience bullet first — AI rewrite improves one bullet you have already written; it
        does not invent experience for you.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      <label className="block space-y-1">
        <span className="text-sm font-medium">Bullet to rewrite</span>
        <select
          value={selected?.key ?? ''}
          onChange={(e) => {
            setSelectedKey(e.target.value);
            setSuggestion('');
            setChanges([]);
            setApplied(false);
          }}
          className="min-h-11 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
        >
          {options.map((o) => (
            <option key={o.key} value={o.key}>
              {o.label}
            </option>
          ))}
        </select>
      </label>

      <label className="block space-y-1">
        <span className="text-sm font-medium">Target role (optional)</span>
        <input
          value={targetRole}
          onChange={(e) => setTargetRole(e.target.value)}
          maxLength={AI_LIMITS.targetRoleMaxChars}
          placeholder="e.g. Customer support team lead"
          className="min-h-11 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
        />
      </label>

      <div className="rounded-md bg-muted/60 p-2 text-sm">
        <p className="font-medium">Exactly what will be sent</p>
        <p className="mt-1 italic text-muted-foreground">
          &ldquo;{selected?.text.slice(0, AI_LIMITS.bulletMaxChars)}&rdquo;
          {targetRole.trim() ? <> plus target role &ldquo;{targetRole.trim()}&rdquo;</> : null}
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          Sent through this site&apos;s server to{' '}
          {status.providerHost ?? 'the configured AI provider'}. Your name, email, phone, photo and
          sensitive fields are not sent. Do not put anything in the bullet or target role that you
          would not share with that provider. The suggestion must keep your numbers — one that
          invents a number is discarded automatically.
        </p>
      </div>

      <label className="flex items-start gap-2 text-sm">
        <input
          type="checkbox"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          className="mt-1 h-4 w-4"
        />
        <span>
          I understand the text above will be sent to {status.providerHost ?? 'the AI provider'} for
          this one rewrite, and I agree to that.
        </span>
      </label>

      <button
        type="button"
        disabled={!consent || busy || !selected}
        onClick={requestRewrite}
        className="min-h-11 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground disabled:opacity-50"
      >
        {busy ? 'Rewriting…' : 'Rewrite this bullet with AI'}
      </button>

      {error ? (
        <p role="alert" className="rounded-md bg-destructive/10 p-2 text-sm text-destructive">
          {error}
        </p>
      ) : null}
      {applied ? (
        <p aria-live="polite" className="text-sm text-muted-foreground">
          Applied. Use Undo in the editor if you change your mind.
        </p>
      ) : null}

      {suggestion ? (
        <div className="space-y-2" aria-live="polite">
          <label className="block space-y-1">
            <span className="text-sm font-medium">
              Suggestion — edit it before accepting if you like
            </span>
            <textarea
              value={suggestion}
              onChange={(e) => setSuggestion(e.target.value)}
              rows={3}
              maxLength={AI_LIMITS.suggestionMaxChars}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            />
          </label>
          {changes.length ? (
            <ul className="list-disc space-y-0.5 pl-5 text-sm text-muted-foreground">
              {changes.map((c, i) => (
                <li key={i}>{c}</li>
              ))}
            </ul>
          ) : null}
          <p className="text-xs text-muted-foreground">
            Accepting replaces only this bullet and resets its bold/italic/link formatting to plain
            text. Check every claim is still honestly yours.
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={accept}
              disabled={!suggestion.trim()}
              className="min-h-11 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground disabled:opacity-50"
            >
              Accept
            </button>
            <button
              type="button"
              onClick={() => {
                setSuggestion('');
                setChanges([]);
              }}
              className="min-h-11 rounded-md border border-input px-4 text-sm font-medium"
            >
              Reject
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
