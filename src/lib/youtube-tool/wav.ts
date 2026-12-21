/**
 * 16-bit PCM WAV encoder (RIFF/WAVE, fmt + data chunks).
 *
 * Takes de-interleaved Float32 channel data in [-1, 1] and produces a
 * standards-compliant WAV file. This is the one audio format every
 * browser can produce losslessly with zero dependencies, which is why
 * the studio exports WAV rather than pretending to offer MP3.
 */

export interface WavEncodeOptions {
  /** Only 16-bit PCM is supported — the universally playable depth. */
  bitDepth?: 16;
}

function writeAscii(view: DataView, offset: number, text: string): void {
  for (let i = 0; i < text.length; i++) {
    view.setUint8(offset + i, text.charCodeAt(i));
  }
}

/**
 * Encode channel data to a WAV ArrayBuffer.
 * All channels must have the same length; samples are clamped to [-1, 1].
 */
export function encodeWav(
  channels: Float32Array[],
  sampleRate: number,
  options: WavEncodeOptions = {}
): ArrayBuffer {
  const bitDepth = options.bitDepth ?? 16;
  if (bitDepth !== 16) throw new Error('Only 16-bit PCM WAV encoding is supported.');
  if (channels.length === 0) throw new Error('At least one audio channel is required.');
  if (!Number.isFinite(sampleRate) || sampleRate <= 0) {
    throw new Error('Sample rate must be a positive number.');
  }
  const frameCount = channels[0].length;
  for (const channel of channels) {
    if (channel.length !== frameCount) {
      throw new Error('All channels must have the same number of samples.');
    }
  }

  const channelCount = channels.length;
  const bytesPerSample = bitDepth / 8;
  const blockAlign = channelCount * bytesPerSample;
  const byteRate = sampleRate * blockAlign;
  const dataBytes = frameCount * blockAlign;
  const buffer = new ArrayBuffer(44 + dataBytes);
  const view = new DataView(buffer);

  // RIFF header
  writeAscii(view, 0, 'RIFF');
  view.setUint32(4, 36 + dataBytes, true);
  writeAscii(view, 8, 'WAVE');
  // fmt chunk
  writeAscii(view, 12, 'fmt ');
  view.setUint32(16, 16, true); // PCM fmt chunk size
  view.setUint16(20, 1, true); // audio format: PCM
  view.setUint16(22, channelCount, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitDepth, true);
  // data chunk
  writeAscii(view, 36, 'data');
  view.setUint32(40, dataBytes, true);

  let offset = 44;
  for (let frame = 0; frame < frameCount; frame++) {
    for (let ch = 0; ch < channelCount; ch++) {
      const sample = Math.max(-1, Math.min(1, channels[ch][frame]));
      // Asymmetric scaling is the PCM convention: -1 maps to -32768.
      const int16 = sample < 0 ? Math.round(sample * 0x8000) : Math.round(sample * 0x7fff);
      view.setInt16(offset, int16, true);
      offset += 2;
    }
  }

  return buffer;
}

export function encodeWavBlob(
  channels: Float32Array[],
  sampleRate: number,
  options: WavEncodeOptions = {}
): Blob {
  return new Blob([encodeWav(channels, sampleRate, options)], { type: 'audio/wav' });
}

/** Exact byte size of the WAV that encodeWav would produce. */
export function wavByteSize(frameCount: number, channelCount: number): number {
  return 44 + frameCount * channelCount * 2;
}
