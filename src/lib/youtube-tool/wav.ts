export interface WavEncodeOptions {
  bitDepth?: 16;
}

function writeAscii(view: DataView, offset: number, text: string): void {
  for (let i = 0; i < text.length; i++) {
    view.setUint8(offset + i, text.charCodeAt(i));
  }
}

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

  writeAscii(view, 0, 'RIFF');
  view.setUint32(4, 36 + dataBytes, true);
  writeAscii(view, 8, 'WAVE');
  writeAscii(view, 12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, channelCount, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitDepth, true);
  writeAscii(view, 36, 'data');
  view.setUint32(40, dataBytes, true);

  let offset = 44;
  for (let frame = 0; frame < frameCount; frame++) {
    for (let ch = 0; ch < channelCount; ch++) {
      const sample = Math.max(-1, Math.min(1, channels[ch][frame]));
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

export function wavByteSize(frameCount: number, channelCount: number): number {
  return 44 + frameCount * channelCount * 2;
}
