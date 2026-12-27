import QRCode from 'qrcode';
import { getContrastRatio } from '@/lib/qr-helpers';
import type { ECLevel } from '@/types';

const PENALTY = {
  poorContrast: 40,
  lowContrast: 15,
  inverted: 10,
  largeLogo: 25,
  logoNeedsEc: 20,
  dense: 10,
  denseSmallRender: 10,
  quietZone: 10,
} as const;

const MIN_QUIET_ZONE_MODULES = 4;

const MIN_MODULE_CM = 0.075;

const DENSE_MODULE_THRESHOLD = 77;

const MIN_PX_PER_MODULE_DENSE = 4;

export interface ScanabilityInput {
  fgColor: string;
  bgColor: string;
  hasLogo: boolean;
  logoSizeRatio: number;
  payloadLength: number;
  ecLevel: ECLevel;
  quietZoneModules: number;
  outputSizePx: number;
}

export interface PrintSize {
  minCm: number;
  recommendedCm: number;
}

export interface ScanabilityResult {
  score: number;
  warnings: string[];
  printSize: PrintSize;
}

function hexToLuminance(hex: string): number {
  const h = hex.replace('#', '');
  const full =
    h.length === 3
      ? h
          .split('')
          .map((c) => c + c)
          .join('')
      : h;
  const channel = (i: number): number => {
    const c = parseInt(full.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * channel(0) + 0.7152 * channel(2) + 0.0722 * channel(4);
}

export function estimateModules(payloadLength: number, ecLevel: ECLevel): number {
  if (payloadLength <= 0) return 0;
  const representative = 'x'.repeat(payloadLength);
  return QRCode.create(representative, { errorCorrectionLevel: ecLevel }).modules.size;
}

export function printSizeFor(distanceM: number): number {
  if (!Number.isFinite(distanceM) || distanceM <= 0) return 0;
  return Math.round(distanceM * 10 * 10) / 10;
}

const round1 = (n: number): number => Math.round(n * 10) / 10;

export function scoreScanability(input: ScanabilityInput): ScanabilityResult {
  const warnings: string[] = [];
  let score = 100;

  if (input.payloadLength <= 0) {
    return {
      score: 0,
      warnings: ['Empty payload — there is nothing to encode.'],
      printSize: { minCm: 0, recommendedCm: 0 },
    };
  }

  const ratio = getContrastRatio(input.fgColor, input.bgColor);
  const ratioLabel = `${ratio.toFixed(1)}:1`;
  if (ratio < 3) {
    warnings.push(`Poor contrast (${ratioLabel}) — may not scan.`);
    score -= PENALTY.poorContrast;
  } else if (ratio < 4.5) {
    warnings.push(
      `Low contrast (${ratioLabel}) — increase the difference between the module and background colors.`
    );
    score -= PENALTY.lowContrast;
  }

  if (hexToLuminance(input.fgColor) > hexToLuminance(input.bgColor)) {
    warnings.push('Inverted colors: dark-on-light scans most reliably.');
    score -= PENALTY.inverted;
  }

  if (input.hasLogo) {
    if (input.logoSizeRatio > 0.25) {
      warnings.push('Logo covers >25% of the code — may break scanning.');
      score -= PENALTY.largeLogo;
    }
    if (input.ecLevel !== 'H' && input.ecLevel !== 'Q') {
      warnings.push('Logo overlays require error-correction level H or Q.');
      score -= PENALTY.logoNeedsEc;
    }
  }

  const modules = estimateModules(input.payloadLength, input.ecLevel);
  if (modules > DENSE_MODULE_THRESHOLD) {
    warnings.push(
      `Very dense code (${modules}×${modules} modules) — print it larger or shorten the payload.`
    );
    score -= PENALTY.dense;
    if (input.outputSizePx > 0 && input.outputSizePx / modules < MIN_PX_PER_MODULE_DENSE) {
      warnings.push(
        'Render size is too small for such a dense code — increase the output resolution.'
      );
      score -= PENALTY.denseSmallRender;
    }
  }

  if (input.quietZoneModules < MIN_QUIET_ZONE_MODULES) {
    warnings.push(
      `Quiet zone is only ${input.quietZoneModules} modules — scanners need at least ${MIN_QUIET_ZONE_MODULES}.`
    );
    score -= PENALTY.quietZone;
  }

  const totalModules = modules + 2 * Math.max(0, input.quietZoneModules);
  const minCm = round1(totalModules * MIN_MODULE_CM);
  const recommendedCm = round1(minCm * 1.5);

  return {
    score: Math.max(0, Math.min(100, Math.round(score))),
    warnings,
    printSize: { minCm, recommendedCm },
  };
}
