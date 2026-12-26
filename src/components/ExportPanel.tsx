'use client';
import type { RefObject } from 'react';
import { useRef, useState } from 'react';
import { toast } from 'sonner';
import {
  Download,
  Copy,
  Printer,
  Share2,
  Link,
  ChevronDown,
  ShieldCheck,
  ShieldAlert,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import type { QRType, QRState, CustomizationOptions } from '@/types';
import { drawCustomQR } from '@/lib/canvas-qr';
import QRCodeLib from 'qrcode';
import { trackQRDownloaded, trackQRCopied } from '@/lib/gtag';
import {
  verifyCanvas,
  verifySvg,
  verifyLabel,
  type VerifyResult,
} from '@/lib/qr/verify-download';

interface ExportPanelProps {
  qrText: string;
  canvasRef: RefObject<HTMLCanvasElement | null>;
  type: QRType;
  state: QRState & { customization: CustomizationOptions };
}

function downloadBlob(blob: Blob | null, filename: string): void {
  if (!blob) return;
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Returns a fresh off-screen canvas rendered from qrText + customisation.
 * This is safe regardless of whether the visible canvas is on-screen,
 * hidden, or has not yet been painted (critical for mobile).
 */
async function buildOffscreenCanvas(
  qrText: string,
  customization: CustomizationOptions
): Promise<HTMLCanvasElement> {
  const offscreen = document.createElement('canvas');
  await drawCustomQR(offscreen, qrText, customization);
  return offscreen;
}

/** Render a plain QR to a data-URL via the qrcode library (no canvas tricks) */
async function plainDataUrl(qrText: string): Promise<string> {
  return QRCodeLib.toDataURL(qrText, {
    errorCorrectionLevel: 'H',
    width: 512,
    margin: 2,
  });
}

/** Physical test sizes (mm) shown on the print proof sheet. */
const PRINT_PROOF_SIZES_MM = [20, 30, 50, 80] as const;

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Print proof sheet: the exact customized code at several physical sizes,
 * so the user can print at 100% scale and scan-test each size before
 * committing to a print run. Sizes are in CSS mm, which print at true
 * physical size when the printer dialog is set to 100% / actual size.
 */
function printProofHtml(dataUrl: string, payload: string, verify: VerifyResult): string {
  const cells = PRINT_PROOF_SIZES_MM.map(
    (mm) =>
      `<figure><img src="${dataUrl}" alt="QR code at ${mm} millimetres" style="width:${mm}mm;height:${mm}mm"/><figcaption>${mm} mm (${(mm / 10).toFixed(0)} cm)</figcaption></figure>`
  ).join('');
  const verdict =
    verify.status === 'pass'
      ? 'Scan check passed before printing: this code decodes to the payload below.'
      : 'Scan check did NOT pass before printing — scan-test carefully before use.';
  return `<!DOCTYPE html><html><head><title>QR print proof</title><style>
@page{size:A4;margin:15mm}
body{font-family:system-ui,sans-serif;color:#111;margin:0}
h1{font-size:16px;margin:0 0 4px}
p{font-size:12px;color:#444;margin:4px 0;max-width:170mm}
.payload{font-family:ui-monospace,monospace;word-break:break-all;background:#f4f4f5;padding:8px;border-radius:6px}
.sheet{display:flex;flex-wrap:wrap;gap:10mm;align-items:flex-end;margin-top:8mm}
figure{margin:0;text-align:center}
figcaption{font-size:11px;color:#555;margin-top:2mm}
img{image-rendering:pixelated}
@media print{body{-webkit-print-color-adjust:exact;print-color-adjust:exact}}
</style></head><body>
<h1>QR print proof — scan-test each size</h1>
<p>Print this page at <strong>100% scale (actual size)</strong>, then scan each code with your phone. Use the smallest size that scans reliably at the distance people will scan from — and keep a margin above it for print quality.</p>
<p>${verdict}</p>
<p class="payload">${escapeHtml(payload)}</p>
<div class="sheet">${cells}</div>
<p>Generated with QR Studio — freeqrcode.tools</p>
<script>window.onload=()=>{setTimeout(()=>window.print(),200);}<\/script>
</body></html>`;
}

export function ExportPanel({ qrText, canvasRef, type, state }: ExportPanelProps) {
  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const [shareUrl, setShareUrl] = useState('');
  const [verify, setVerify] = useState<VerifyResult | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [hasPending, setHasPending] = useState(false);
  const pendingRef = useRef<{ forText: string; deliver: () => void } | null>(null);

  // A stale verdict must never describe a newly edited code. Adjusted
  // during render (React-recommended pattern), not from an effect.
  const [verdictFor, setVerdictFor] = useState(qrText);
  if (verdictFor !== qrText) {
    setVerdictFor(qrText);
    setVerify(null);
    setHasPending(false);
  }

  /**
   * Scan-verified gate: deliver only when the artifact decodes back to the
   * exact payload. On failure the delivery is held and the user is shown
   * the honest verdict with an explicit "download anyway" override.
   */
  function gate(result: VerifyResult, deliver: () => void) {
    setVerify(result);
    if (result.status === 'pass') {
      pendingRef.current = null;
      setHasPending(false);
      deliver();
    } else {
      pendingRef.current = { forText: qrText, deliver };
      setHasPending(true);
      toast.error(verifyLabel(result));
    }
  }

  function runPendingAnyway() {
    const pending = pendingRef.current;
    pendingRef.current = null;
    setHasPending(false);
    // Never deliver a held file for a payload the user has since edited.
    if (!pending || pending.forText !== qrText) return;
    pending.deliver();
    toast.warning('Downloaded without a passing scan check.');
  }

  // ── Guard: must have qrText before any export ──────────────────────────
  function guardQR(action: string): boolean {
    if (!qrText) {
      toast.error(`No QR code to ${action}. Fill in the required fields first.`);
      return false;
    }
    return true;
  }

  // ── Download (scan-verified) ────────────────────────────────────────────
  // Every format is decoded back with jsQR (lazy-loaded) and compared to
  // the exact payload before the file is delivered. See gate() above.
  const handleDownload = async (format: string) => {
    if (!guardQR('download')) return;
    setVerifying(true);
    try {
      switch (format) {
        case 'png':
        case 'png-hd':
        case 'jpeg': {
          const opts =
            format === 'png-hd'
              ? { ...state.customization, outputSize: state.customization.outputSize * 4 }
              : state.customization;
          const c = await buildOffscreenCanvas(qrText, opts);
          const result = await verifyCanvas(c, qrText);
          gate(result, () => {
            const isJpeg = format === 'jpeg';
            c.toBlob(
              (blob) => {
                if (blob) {
                  downloadBlob(
                    blob,
                    `qrcode-${type}${format === 'png-hd' ? '-hd' : ''}.${isJpeg ? 'jpg' : 'png'}`
                  );
                  toast.success(`${isJpeg ? 'JPEG' : format === 'png-hd' ? 'HD PNG' : 'PNG'} downloaded`);
                } else {
                  toast.error('Download failed. Please try again.');
                }
              },
              isJpeg ? 'image/jpeg' : 'image/png',
              isJpeg ? 0.92 : undefined
            );
            trackQRDownloaded(format, type);
          });
          break;
        }
        case 'svg': {
          const svgStr = await QRCodeLib.toString(qrText, {
            type: 'svg',
            errorCorrectionLevel: state.customization.ecLevel,
            margin: 2,
            color: {
              dark: state.customization.fgColor,
              light: state.customization.transparent ? '#00000000' : state.customization.bgColor,
            },
          });
          const result = await verifySvg(svgStr, qrText);
          gate(result, () => {
            downloadBlob(new Blob([svgStr], { type: 'image/svg+xml' }), `qrcode-${type}.svg`);
            trackQRDownloaded('svg', type);
            toast.success('SVG downloaded');
          });
          break;
        }
        case 'pdf': {
          // Print-ready PDF via jsPDF (dynamically imported — stays out of the main bundle).
          const { jsPDF } = await import('jspdf');
          const canvas = await buildOffscreenCanvas(qrText, state.customization);
          const result = await verifyCanvas(canvas, qrText);
          gate(result, () => {
            const imgData = canvas.toDataURL('image/png');
            const doc = new jsPDF({ unit: 'mm', format: 'a4' });
            const pageW = 210;
            const pageH = 297;
            const qrMm = 80;
            const x = (pageW - qrMm) / 2;
            const y = (pageH - qrMm) / 2;
            // Crop marks with 3mm bleed offset around the QR placement.
            const bleed = 3;
            const markLen = 6;
            doc.setDrawColor(100);
            doc.setLineWidth(0.25);
            const corners: Array<[number, number, number, number]> = [
              [x - bleed, y - bleed, -1, -1],
              [x + qrMm + bleed, y - bleed, 1, -1],
              [x - bleed, y + qrMm + bleed, -1, 1],
              [x + qrMm + bleed, y + qrMm + bleed, 1, 1],
            ];
            for (const [cx, cy, dx, dy] of corners) {
              doc.line(cx, cy, cx + markLen * dx, cy);
              doc.line(cx, cy, cx, cy + markLen * dy);
            }
            doc.addImage(imgData, 'PNG', x, y, qrMm, qrMm);
            doc.setFontSize(9);
            doc.setTextColor(120);
            doc.text('Generated with QR Studio — freeqrcode.tools', pageW / 2, y + qrMm + 12, {
              align: 'center',
            });
            doc.save(`qr-code-${type}.pdf`);
            trackQRDownloaded('pdf', type);
            toast.success('Print-ready PDF downloaded');
          });
          break;
        }
      }
    } catch {
      toast.error('Download failed. Please try again.');
    } finally {
      setVerifying(false);
    }
  };

  // ── Copy ────────────────────────────────────────────────────────────────
  const handleCopy = async (mode: string) => {
    if (!guardQR('copy')) return;
    try {
      if (mode === 'image') {
        // Build fresh off-screen canvas → blob → clipboard
        const c = await buildOffscreenCanvas(qrText, state.customization);
        await new Promise<void>((resolve, reject) => {
          c.toBlob(async (blob) => {
            if (!blob) {
              reject(new Error('No blob'));
              return;
            }
            try {
              await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
              resolve();
            } catch (e) {
              reject(e);
            }
          });
        });
        trackQRCopied(type);
        toast.success('Image copied to clipboard');
      } else if (mode === 'datauri') {
        const dataUrl = await plainDataUrl(qrText);
        await navigator.clipboard.writeText(dataUrl);
        trackQRCopied(type);
        toast.success('Data URI copied to clipboard');
      } else if (mode === 'embed') {
        const dataUrl = await plainDataUrl(qrText);
        await navigator.clipboard.writeText(
          `<img src="${dataUrl}" alt="QR Code" style="max-width:100%;height:auto;" />`
        );
        trackQRCopied(type);
        toast.success('Embed HTML copied to clipboard');
      }
    } catch {
      toast.error('Copy failed. Check browser clipboard permissions.');
    }
  };

  // ── Share ───────────────────────────────────────────────────────────────
  const handleShare = async () => {
    if (!guardQR('share')) return;
    try {
      // Always build a fresh blob — never rely on the DOM canvas
      const c = await buildOffscreenCanvas(qrText, state.customization);
      const blob = await new Promise<Blob | null>((resolve) => c.toBlob(resolve));

      if (
        blob &&
        navigator.share &&
        navigator.canShare?.({ files: [new File([blob], 'qr.png', { type: 'image/png' })] })
      ) {
        await navigator.share({
          title: 'QR Code',
          text: 'Scan this QR code',
          files: [new File([blob], `qrcode-${type}.png`, { type: 'image/png' })],
        });
      } else if (blob && navigator.share) {
        // Share without files (Android fallback)
        const blobUrl = URL.createObjectURL(blob);
        await navigator.share({ title: 'QR Code', url: blobUrl });
        setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);
      } else {
        // Desktop fallback — shareable link dialog
        handleShareableLink();
        setShareDialogOpen(true);
      }
    } catch (err) {
      // User cancelled share sheet — not an error
      const msg = err instanceof Error ? err.message : '';
      if (!msg.includes('cancel') && !msg.includes('abort')) {
        toast.error('Share failed. Try downloading instead.');
      }
    }
  };

  // ── Print proof ─────────────────────────────────────────────────────────
  // Prints the exact customized code (not a plain re-render) at physical
  // sizes, after the same scan verification as downloads.
  const handlePrint = async () => {
    if (!guardQR('print')) return;
    // Open the window synchronously so pop-up blockers allow it, then fill
    // it once verification finishes.
    const w = window.open('', '_blank');
    if (!w) {
      toast.error('Pop-up blocked. Allow pop-ups and try again.');
      return;
    }
    setVerifying(true);
    try {
      const canvas = await buildOffscreenCanvas(qrText, state.customization);
      const result = await verifyCanvas(canvas, qrText);
      setVerify(result);
      if (result.status !== 'pass') toast.error(verifyLabel(result));
      w.document.write(printProofHtml(canvas.toDataURL('image/png'), qrText, result));
      w.document.close();
    } catch {
      w.close();
      toast.error('Print failed. Please try again.');
    } finally {
      setVerifying(false);
    }
  };

  // ── Shareable link ──────────────────────────────────────────────────────
  const handleShareableLink = () => {
    try {
      const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(state))));
      const url = `${window.location.origin}${window.location.pathname}?state=${encoded}`;
      setShareUrl(url);
      navigator.clipboard
        .writeText(url)
        .then(() => toast.success('Shareable link copied!'))
        .catch(() => setShareDialogOpen(true));
      if (url.length > 2048) toast.warning('Shareable URL is very long.');
    } catch {
      toast.error('Failed to generate shareable link.');
    }
  };

  const disabled = !qrText || verifying;

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 sm:grid-cols-2 gap-2">
        {/* Download */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="default"
              size="sm"
              disabled={disabled}
              className="w-full flex items-center justify-center gap-1.5"
              aria-label="Download QR code"
            >
              <Download className="w-3.5 h-3.5 shrink-0" />
              <span className="text-xs">Download</span>
              <ChevronDown className="w-3 h-3 shrink-0" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-44">
            <DropdownMenuItem onClick={() => handleDownload('png')}>
              PNG (standard)
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleDownload('png-hd')}>
              PNG HD (4×)
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleDownload('svg')}>SVG (vector)</DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleDownload('jpeg')}>JPEG</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => handleDownload('pdf')}>
              PDF (print-ready)
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Copy */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              disabled={disabled}
              className="w-full flex items-center justify-center gap-1.5"
              aria-label="Copy QR code"
            >
              <Copy className="w-3.5 h-3.5 shrink-0" />
              <span className="text-xs">Copy</span>
              <ChevronDown className="w-3 h-3 shrink-0" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-44">
            <DropdownMenuItem onClick={() => handleCopy('image')}>Copy Image</DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleCopy('datauri')}>Copy Data URI</DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleCopy('embed')}>Copy Embed HTML</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Print */}
        <Button
          variant="outline"
          size="sm"
          onClick={handlePrint}
          disabled={disabled}
          className="w-full flex items-center justify-center gap-1.5"
          aria-label="Print QR proof sheet at physical sizes"
        >
          <Printer className="w-3.5 h-3.5 shrink-0" />
          <span className="text-xs">Print proof</span>
        </Button>

        {/* Share */}
        <Button
          variant="outline"
          size="sm"
          onClick={handleShare}
          disabled={disabled}
          className="w-full flex items-center justify-center gap-1.5"
          aria-label="Share QR code"
        >
          <Share2 className="w-3.5 h-3.5 shrink-0" />
          <span className="text-xs">Share</span>
        </Button>
      </div>

      {/* Scan-verification verdict — every download is decoded back and
          compared to the exact payload before delivery. */}
      <div role="status" aria-live="polite">
        {verifying && (
          <p className="text-xs text-muted-foreground">Checking the code scans correctly…</p>
        )}
        {!verifying && verify?.status === 'pass' && (
          <p className="flex items-start gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
            <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {verifyLabel(verify)}
          </p>
        )}
        {!verifying && verify && verify.status !== 'pass' && (
          <div className="space-y-2 rounded-lg border border-red-200 bg-red-50 p-3 dark:border-red-800/50 dark:bg-red-950/30">
            <p className="flex items-start gap-1.5 text-xs font-medium text-red-700 dark:text-red-400">
              <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {verifyLabel(verify)}
            </p>
            {verify.status === 'mismatch' && verify.decoded && (
              <p className="break-all text-[11px] text-red-600 dark:text-red-400/80">
                It decodes to: {verify.decoded}
              </p>
            )}
            {hasPending && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={runPendingAnyway}
                className="h-7 text-xs"
              >
                Download anyway (unverified)
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Shareable link */}
      <Button
        variant="ghost"
        size="sm"
        onClick={handleShareableLink}
        className="w-full flex items-center justify-center gap-1.5 text-muted-foreground"
        aria-label="Copy shareable link"
      >
        <Link className="w-3.5 h-3.5 shrink-0" />
        <span className="text-xs">Copy shareable link</span>
      </Button>

      {/* Shareable link dialog */}
      <Dialog open={shareDialogOpen} onOpenChange={setShareDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Shareable Link</DialogTitle>
          </DialogHeader>
          <div className="flex gap-2">
            <Input
              value={shareUrl}
              readOnly
              className="text-xs font-mono"
              onFocus={(e) => e.target.select()}
            />
            <Button
              size="sm"
              onClick={() => {
                navigator.clipboard.writeText(shareUrl).then(() => toast.success('Copied!'));
              }}
            >
              Copy
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
