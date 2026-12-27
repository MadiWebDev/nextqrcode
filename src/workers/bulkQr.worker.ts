import QRCode from 'qrcode';

export interface BulkRow {
  payload: string;
  filename: string;
}

export type BulkFormat = 'png' | 'svg';
export type BulkErrorCorrectionLevel = 'L' | 'M' | 'Q' | 'H';

export interface BulkQrRequest {
  rows: BulkRow[];
  format: BulkFormat;
  size: number;
  ecLevel: BulkErrorCorrectionLevel;
}

export interface BulkQrProgress {
  type: 'progress';
  index: number;
  total: number;
  dataUrl: string;
}

export interface BulkQrRowError {
  type: 'row-error';
  index: number;
  message: string;
}

export interface BulkQrDone {
  type: 'done';
  total: number;
  succeeded: number;
  failed: number;
}

export type BulkQrMessage = BulkQrProgress | BulkQrRowError | BulkQrDone;

function postMessageToMain(message: BulkQrMessage): void {
  postMessage(message);
}

self.onmessage = async (event: MessageEvent<BulkQrRequest>): Promise<void> => {
  const { rows, format, size, ecLevel } = event.data;
  const total = rows.length;
  let succeeded = 0;
  let failed = 0;

  for (let index = 0; index < total; index += 1) {
    const row = rows[index];
    try {
      const dataUrl =
        format === 'svg'
          ? await QRCode.toString(row.payload, {
              type: 'svg',
              errorCorrectionLevel: ecLevel,
              width: size,
              margin: 2,
            })
          : await QRCode.toDataURL(row.payload, {
              errorCorrectionLevel: ecLevel,
              width: size,
              margin: 2,
            });
      succeeded += 1;
      postMessageToMain({ type: 'progress', index, total, dataUrl });
    } catch (error) {
      failed += 1;
      const message = error instanceof Error ? error.message : 'QR generation failed';
      postMessageToMain({ type: 'row-error', index, message });
    }
  }

  postMessageToMain({ type: 'done', total, succeeded, failed });
};
