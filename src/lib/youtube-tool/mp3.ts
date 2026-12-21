import { Mp3Encoder } from '@breezystack/lamejs';

const toInt16 = (input: Float32Array) =>
  Int16Array.from(input, (v) => Math.max(-1, Math.min(1, v)) * 32767);

/** Encode mono or stereo PCM to MP3, yielding so the UI can update and cancel. */
export async function encodeMp3Blob(
  channels: Float32Array[],
  sampleRate: number,
  kbps: number,
  onProgress: (fraction: number) => void = () => {},
  isCancelled: () => boolean = () => false
): Promise<Blob> {
  const pcm = channels.slice(0, 2).map(toInt16);
  const encoder = new Mp3Encoder(pcm.length, sampleRate, kbps);
  const parts: BlobPart[] = [];
  const BLOCK = 1152;
  for (let i = 0, n = 0; i < pcm[0].length; i += BLOCK, n++) {
    const chunk = encoder.encodeBuffer(
      pcm[0].subarray(i, i + BLOCK),
      pcm[1]?.subarray(i, i + BLOCK)
    );
    if (chunk.length) parts.push(new Uint8Array(chunk));
    if (n % 200 === 199) {
      onProgress(i / pcm[0].length);
      await new Promise((resolve) => setTimeout(resolve, 0));
      if (isCancelled()) throw new Error('__cancelled__');
    }
  }
  const tail = encoder.flush();
  if (tail.length) parts.push(new Uint8Array(tail));
  return new Blob(parts, { type: 'audio/mpeg' });
}
