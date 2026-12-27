export interface QrEligibilityInput {
  visibility: string;
  moderationStatus: string;
  title?: string | null;
  description?: string | null;
  scanCount?: number | null;
}

export interface QrEligibility {
  indexable: boolean;
  adsEligible: boolean;
  reasons: string[];
}

const DEFAULT_TITLES = new Set(['untitled', 'my qr code', 'qr code', 'new qr code']);

export function qrPageEligibility(input: QrEligibilityInput): QrEligibility {
  const reasons: string[] = [];
  const title = (input.title ?? '').trim();
  const hasUniqueTitle = title.length >= 8 && !DEFAULT_TITLES.has(title.toLowerCase());

  let indexable = true;
  if (input.visibility !== 'public') {
    indexable = false;
    reasons.push('visibility is not public');
  }
  if (input.moderationStatus !== 'passed') {
    indexable = false;
    reasons.push(`moderation status is ${input.moderationStatus}`);
  }
  if (!hasUniqueTitle) {
    indexable = false;
    reasons.push('missing a unique owner-written title');
  }

  let adsEligible = indexable;
  if (indexable) {
    const substantive =
      (input.description ?? '').trim().length >= 40 || (input.scanCount ?? 0) >= 10;
    if (!substantive) {
      adsEligible = false;
      reasons.push('not substantive enough for ads (needs a description or 10+ scans)');
    }
  }

  return { indexable, adsEligible, reasons };
}
