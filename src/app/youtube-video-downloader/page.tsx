'use client';

/**
 * YouTube Video & Audio Utility.
 *
 * Honest scope, by design:
 * - A pasted YouTube URL is validated and its PUBLIC metadata (title,
 *   channel, thumbnail) is looked up via YouTube's oEmbed endpoint.
 *   There is deliberately NO download-from-YouTube button: YouTube's
 *   Terms do not allow third-party downloading of other people's
 *   videos, and this page will not pretend otherwise.
 * - The studio processes media files the visitor already has rights
 *   to (their own uploads, licensed stock, recordings) entirely in
 *   the browser with native APIs — decodeAudioData/OfflineAudioContext
 *   for WAV extraction, canvas + MediaRecorder for video resize/convert,
 *   canvas for poster frames. No file is uploaded anywhere.
 * - Only formats the browser can genuinely produce are offered: WAV
 *   for audio; WebM, plus MP4 only where MediaRecorder supports it.
 */

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import {
  AlertTriangle,
  AudioLines,
  Check,
  ClipboardPaste,
  Copy,
  Download,
  ExternalLink,
  FileAudio,
  FileVideo,
  ImageDown,
  Link2,
  Loader2,
  ShieldCheck,
  Square,
  UploadCloud,
  Video,
  X,
} from 'lucide-react';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { AdSlot } from '@/components/AdSlot';
import { RelatedTools } from '@/components/seo/RelatedTools';
import { JsonLd } from '@/lib/seo/jsonld';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { parseYouTubeUrl } from '@/lib/youtube-tool/url';
import { encodeWavBlob, wavByteSize } from '@/lib/youtube-tool/wav';
import {
  MAX_UPLOAD_BYTES,
  defaultBitrateKbps,
  estimateSize,
  formatBytes,
  formatDuration,
  qualityLadder,
  scaledDimensions,
  sniffMediaType,
  supportedRecorderFormats,
  type RecorderFormat,
  type SniffResult,
} from '@/lib/youtube-tool/media';

type Status =
  'idle' | 'validating' | 'loading' | 'ready' | 'processing' | 'done' | 'error' | 'cancelled';

interface VideoMetadata {
  videoId: string;
  kind: string;
  canonicalUrl: string;
  title: string;
  authorName: string | null;
  thumbnailUrl: string | null;
  providerName: string;
}

interface LoadedFile {
  file: File;
  objectUrl: string;
  sniffed: SniffResult;
  duration: number | null;
  width: number | null;
  height: number | null;
}

interface ResultFile {
  url: string;
  name: string;
  size: number;
  kind: 'audio' | 'video' | 'image';
  detail: string;
}

type Operation = 'audio-wav' | 'video-convert' | 'poster';

const SAMPLE_RATES = [16000, 22050, 44100, 48000];
const BITRATES_KBPS = [800, 1200, 2500, 5000, 8000, 12000];

const faqs = [
  {
    question: 'Can I download a YouTube video directly with this tool?',
    answer:
      'No, and any site that promises that for other people’s videos is asking you to break YouTube’s Terms of Service, which prohibit downloading content except through features YouTube itself provides. This page does two honest things instead: it looks up the public title, channel and thumbnail for a link you paste, and it converts video and audio files you already have — for example your own uploads — entirely in your browser.',
  },
  {
    question: 'How do I download my own YouTube videos?',
    answer:
      'Use YouTube Studio: sign in, open Content, hover over your video, open the three-dot menu and choose Download — you get an MP4 of your own upload. For everything at once, Google Takeout exports your whole channel archive. YouTube Premium members can also save videos for offline viewing inside the YouTube app. Once you have the file, drop it into the studio above to extract audio, resize it or capture a poster frame.',
  },
  {
    question: 'Why does the audio export produce WAV instead of MP3?',
    answer:
      'Because WAV is the format every browser can encode natively and losslessly, with no downloads and no third-party code. MP3 encoding would need a bundled encoder library, which this tool deliberately does not ship. WAV files are larger than MP3 — about 10 MB per minute for stereo at 44.1 kHz — but they are exact, editable in any audio program, and easy to convert later. Choosing 16 kHz mono shrinks a voice recording to roughly a tenth of that.',
  },
  {
    question: 'Which video formats can the converter output?',
    answer:
      'Only formats your own browser can record. Most browsers produce WebM (VP9 or VP8 video with Opus audio). MP4 (H.264 with AAC) appears in the list only when your browser genuinely supports recording it, as Safari and recent versions of Chrome do. The tool checks capability before showing you an option, so you will never pick a format and then be handed a different file.',
  },
  {
    question: 'Why does video conversion take as long as the video itself?',
    answer:
      'The converter re-records your video through a canvas in real time using the browser’s built-in MediaRecorder — there is no server and no bundled FFmpeg doing fast offline transcoding. A three-minute clip takes about three minutes, and you should keep the tab visible because browsers throttle hidden tabs. Audio extraction to WAV is much faster because it decodes rather than re-records.',
  },
  {
    question: 'Are my files uploaded to a server?',
    answer:
      'No. Files you drop into the studio are read and processed locally by your browser and never leave your device; the download you get is generated on the spot. The only network call on this page is the optional metadata lookup, which sends the video ID from your pasted link to YouTube’s public oEmbed endpoint to fetch the title, channel and thumbnail.',
  },
  {
    question: 'What file size and formats can I bring to the studio?',
    answer:
      'Files up to 200 MB. Recognised containers are MP4, WebM and MOV video, and MP3, WAV, OGG, FLAC and M4A audio — checked by the file’s actual header bytes, not just its name. Whether a specific file plays also depends on the codecs inside it and your browser; if your browser cannot decode a file, the tool says so instead of failing silently.',
  },
  {
    question: 'Can I convert a Shorts, live or YouTube Music link?',
    answer:
      'You can look up public details for watch, Shorts, live, embed, youtu.be and YouTube Music links — the validator recognises all of those shapes. Converting the actual media still requires a file you have rights to, such as the original you uploaded, which you can fetch from YouTube Studio or Google Takeout as described above.',
  },
  {
    question: 'What quality should I choose when resizing a video?',
    answer:
      'Match the destination. 1080p suits YouTube and large screens, 720p is a good balance for sharing and course platforms, 480p works for messaging apps and slow connections, and 360p is for previews where size matters more than detail. The tool never upscales: options taller than your source are hidden because inventing pixels only makes the file bigger, not sharper.',
  },
  {
    question: 'How do I capture a thumbnail or poster frame from my video?',
    answer:
      'Load your video file, play or scrub the preview to the exact frame you want, then choose “Poster frame (PNG)” and capture. You get a full-resolution PNG of that frame, ready to use as a thumbnail base, a blog header or a video poster. It is taken from your file at its native resolution, not stretched or compressed to JPEG.',
  },
  {
    question: 'Why did the metadata lookup say no public details were returned?',
    answer:
      'YouTube’s oEmbed endpoint only answers for videos that are public and allow embedding. Private, unlisted-with-embedding-off, age-restricted, removed or region-blocked videos return nothing, and the tool reports that plainly rather than guessing a title. Double-check the link opens in a private browser window; if it does not, the lookup cannot see it either.',
  },
  {
    question: 'Is this tool free, and do I need an account?',
    answer:
      'Yes, it is free and there is no sign-up, watermark or export limit. Processing happens on your device, so the practical limits are your browser’s memory and the 200 MB file cap. Very long audio files decode fully into memory, so for multi-hour recordings a desktop editor will be happier than any browser tab.',
  },
];

// Capability probe, cached so useSyncExternalStore sees a stable snapshot.
// Server snapshot is empty; the real list appears after hydration.
let cachedFormats: RecorderFormat[] | null = null;
const EMPTY_FORMATS: RecorderFormat[] = [];
function recorderFormatsSnapshot(): RecorderFormat[] {
  if (cachedFormats === null) cachedFormats = supportedRecorderFormats();
  return cachedFormats;
}
function subscribeNever(): () => void {
  return () => undefined;
}

function baseName(fileName: string): string {
  return fileName.replace(/\.[^.]+$/, '') || 'media';
}

export default function YouTubeVideoDownloaderPage() {
  // ── URL lookup state ──────────────────────────────────────────────
  const [urlInput, setUrlInput] = useState('');
  const [urlError, setUrlError] = useState<string | null>(null);
  const [metadata, setMetadata] = useState<VideoMetadata | null>(null);
  const [lookupStatus, setLookupStatus] = useState<Status>('idle');
  const [copied, setCopied] = useState(false);

  // ── Studio state ──────────────────────────────────────────────────
  const [loaded, setLoaded] = useState<LoadedFile | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [operation, setOperation] = useState<Operation>('audio-wav');
  const [sampleRate, setSampleRate] = useState('44100');
  const [channels, setChannels] = useState('2');
  const [qualityHeight, setQualityHeight] = useState<string>('original');
  const [bitrate, setBitrate] = useState<string>('');
  const [formatMime, setFormatMime] = useState<string>('');
  const recorderFormats = useSyncExternalStore(
    subscribeNever,
    recorderFormatsSnapshot,
    () => EMPTY_FORMATS
  );
  const [status, setStatus] = useState<Status>('idle');
  const [statusMessage, setStatusMessage] = useState('Add a media file to begin.');
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<ResultFile | null>(null);
  const [previewTime, setPreviewTime] = useState(0);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewRef = useRef<HTMLVideoElement | HTMLAudioElement | null>(null);
  const cancelRef = useRef(false);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const objectUrlsRef = useRef<string[]>([]);

  const trackUrl = useCallback((url: string) => {
    objectUrlsRef.current.push(url);
    return url;
  }, []);

  useEffect(() => {
    const urls = objectUrlsRef.current;
    return () => urls.forEach((u) => URL.revokeObjectURL(u));
  }, []);

  const isVideo = loaded?.sniffed.media === 'video';
  const ladder = qualityLadder(loaded?.height ?? 0);
  const selectedFormat =
    recorderFormats.find((f) => f.mimeType === formatMime) ?? recorderFormats[0] ?? null;
  const effectiveBitrate = bitrate
    ? Number(bitrate)
    : defaultBitrateKbps(
        qualityHeight === 'original' ? (loaded?.height ?? 720) : Number(qualityHeight)
      );
  const estimatedVideoSize =
    loaded?.duration != null ? estimateSize(effectiveBitrate + 128, loaded.duration) : null;
  const estimatedWavSize =
    loaded?.duration != null
      ? wavByteSize(Math.ceil(loaded.duration * Number(sampleRate)), Number(channels))
      : null;

  // ── URL lookup ────────────────────────────────────────────────────
  const lookup = useCallback(async () => {
    setUrlError(null);
    setCopied(false);
    setLookupStatus('validating');
    const parsed = parseYouTubeUrl(urlInput);
    if (!parsed) {
      setLookupStatus('error');
      setMetadata(null);
      setUrlError(
        'That does not look like a YouTube video URL. Paste a watch, Shorts, live, embed or youtu.be link.'
      );
      return;
    }
    setLookupStatus('loading');
    try {
      const response = await fetch('/api/youtube/metadata', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ url: urlInput.trim() }),
      });
      const data = (await response.json().catch(() => null)) as
        (VideoMetadata & { error?: string }) | null;
      if (!response.ok || !data || data.error) {
        setLookupStatus('error');
        setMetadata(null);
        setUrlError(data?.error ?? 'Metadata lookup failed. Please try again.');
        return;
      }
      setMetadata(data);
      setLookupStatus('ready');
      toast.success('Public video details loaded.');
    } catch {
      setLookupStatus('error');
      setMetadata(null);
      setUrlError('Could not reach the lookup service. Check your connection and try again.');
    }
  }, [urlInput]);

  const pasteFromClipboard = useCallback(async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setUrlInput(text.trim());
        setUrlError(null);
      } else {
        toast.info('Clipboard is empty — paste the link manually.');
      }
    } catch {
      toast.info('Clipboard access was blocked — paste the link manually.');
    }
  }, []);

  const copyCanonical = useCallback(async () => {
    if (!metadata) return;
    try {
      await navigator.clipboard.writeText(metadata.canonicalUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.info('Copy was blocked by the browser — select the link text instead.');
    }
  }, [metadata]);

  // ── File loading ──────────────────────────────────────────────────
  const acceptFile = useCallback(
    async (file: File) => {
      setFileError(null);
      setResult(null);
      setProgress(0);
      if (file.size === 0) {
        setFileError('That file is empty.');
        setStatus('error');
        return;
      }
      if (file.size > MAX_UPLOAD_BYTES) {
        setFileError(
          `That file is ${formatBytes(file.size)} — the studio cap is ${formatBytes(MAX_UPLOAD_BYTES)}. Trim or compress it first, then try again.`
        );
        setStatus('error');
        setStatusMessage('File too large for the in-browser studio.');
        return;
      }
      const header = new Uint8Array(await file.slice(0, 16).arrayBuffer());
      const sniffed = sniffMediaType(header);
      if (!sniffed) {
        setFileError(
          'That file’s contents are not a recognised video or audio container (MP4, WebM, MOV, MP3, WAV, OGG, FLAC or M4A). Renaming a file does not change what is inside it.'
        );
        setStatus('error');
        setStatusMessage('Unrecognised media file.');
        return;
      }
      const objectUrl = trackUrl(URL.createObjectURL(file));
      setLoaded({ file, objectUrl, sniffed, duration: null, width: null, height: null });
      setOperation('audio-wav');
      setQualityHeight('original');
      setBitrate('');
      setStatus('ready');
      setStatusMessage(
        `${file.name} loaded locally. Nothing has been uploaded — choose an operation below.`
      );
      toast.success('File loaded locally — nothing was uploaded.');
    },
    [trackUrl]
  );

  const onPreviewMetadata = useCallback(() => {
    const el = previewRef.current;
    if (!el) return;
    const duration = Number.isFinite(el.duration) ? el.duration : null;
    const video = el as HTMLVideoElement;
    setLoaded((current) =>
      current
        ? {
            ...current,
            duration,
            width: video.videoWidth || null,
            height: video.videoHeight || null,
          }
        : current
    );
  }, []);

  const clearFile = useCallback(() => {
    setLoaded(null);
    setResult(null);
    setFileError(null);
    setProgress(0);
    setStatus('idle');
    setStatusMessage('Add a media file to begin.');
    if (fileInputRef.current) fileInputRef.current.value = '';
  }, []);

  // ── Operation: extract / convert audio to WAV ─────────────────────
  const runAudioWav = useCallback(async () => {
    if (!loaded) return;
    cancelRef.current = false;
    setResult(null);
    setStatus('processing');
    setProgress(5);
    setStatusMessage('Reading the file…');
    try {
      const arrayBuffer = await loaded.file.arrayBuffer();
      if (cancelRef.current) throw new Error('__cancelled__');

      setProgress(20);
      setStatusMessage('Decoding audio…');
      const AudioCtx =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) throw new Error('This browser has no Web Audio support.');
      const decodeCtx = new AudioCtx();
      let decoded: AudioBuffer;
      try {
        decoded = await decodeCtx.decodeAudioData(arrayBuffer);
      } catch {
        throw new Error(
          'Your browser could not decode the audio in this file. The container is recognised, but the codec inside may not be supported here.'
        );
      } finally {
        void decodeCtx.close().catch(() => undefined);
      }
      if (cancelRef.current) throw new Error('__cancelled__');

      const targetRate = Number(sampleRate);
      const targetChannels = Number(channels);
      const frameCount = Math.max(1, Math.ceil(decoded.duration * targetRate));
      setProgress(40);
      setStatusMessage(
        `Resampling to ${(targetRate / 1000).toFixed(targetRate % 1000 ? 2 : 0)} kHz, ${
          targetChannels === 1 ? 'mono' : 'stereo'
        }…`
      );
      const offline = new OfflineAudioContext(targetChannels, frameCount, targetRate);
      const source = offline.createBufferSource();
      source.buffer = decoded;
      source.connect(offline.destination);
      source.start();
      // Real progress: suspend rendering at each tenth and report.
      for (let tenth = 1; tenth < 10; tenth++) {
        void offline
          .suspend((decoded.duration * tenth) / 10)
          .then(() => {
            setProgress(40 + tenth * 5);
            return offline.resume();
          })
          .catch(() => undefined);
      }
      const rendered = await offline.startRendering();
      if (cancelRef.current) throw new Error('__cancelled__');

      setProgress(92);
      setStatusMessage('Encoding WAV…');
      const channelData: Float32Array[] = [];
      for (let ch = 0; ch < rendered.numberOfChannels; ch++) {
        channelData.push(rendered.getChannelData(ch));
      }
      const blob = encodeWavBlob(channelData, targetRate);
      const url = trackUrl(URL.createObjectURL(blob));
      setResult({
        url,
        name: `${baseName(loaded.file.name)}.wav`,
        size: blob.size,
        kind: 'audio',
        detail: `${(targetRate / 1000).toFixed(targetRate % 1000 ? 2 : 0)} kHz · ${
          targetChannels === 1 ? 'mono' : 'stereo'
        } · 16-bit PCM · ${formatDuration(rendered.duration)}`,
      });
      setProgress(100);
      setStatus('done');
      setStatusMessage('WAV ready — preview it or download below.');
      toast.success('WAV audio ready.');
    } catch (error) {
      if (error instanceof Error && error.message === '__cancelled__') {
        setStatus('cancelled');
        setProgress(0);
        setStatusMessage('Cancelled. No file was produced.');
      } else {
        setStatus('error');
        setProgress(0);
        setStatusMessage(
          error instanceof Error ? error.message : 'Audio conversion failed unexpectedly.'
        );
        toast.error('Audio conversion failed.');
      }
    }
  }, [loaded, sampleRate, channels, trackUrl]);

  // ── Operation: resize / convert video via MediaRecorder ───────────
  const runVideoConvert = useCallback(async () => {
    if (!loaded || !selectedFormat) return;
    cancelRef.current = false;
    setResult(null);
    setStatus('processing');
    setProgress(0);
    setStatusMessage('Preparing the recorder…');

    const video = document.createElement('video');
    video.src = loaded.objectUrl;
    video.playsInline = true;
    video.preload = 'auto';

    let audioCtx: AudioContext | null = null;
    let rafId = 0;
    let progressTimer = 0;

    try {
      await new Promise<void>((resolve, reject) => {
        video.onloadedmetadata = () => resolve();
        video.onerror = () =>
          reject(new Error('Your browser could not decode this video for conversion.'));
      });
      const targetHeight = qualityHeight === 'original' ? null : Number(qualityHeight);
      const { width, height } = scaledDimensions(video.videoWidth, video.videoHeight, targetHeight);
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx2d = canvas.getContext('2d');
      if (!ctx2d || typeof canvas.captureStream !== 'function') {
        throw new Error(
          'This browser cannot capture a canvas stream, so video conversion is unavailable here. Audio extraction and poster capture still work.'
        );
      }
      const stream = canvas.captureStream(30);

      // Route the soundtrack through Web Audio so it is captured
      // without blasting through the speakers.
      try {
        const AudioCtx =
          window.AudioContext ??
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) {
          audioCtx = new AudioCtx();
          const sourceNode = audioCtx.createMediaElementSource(video);
          const destination = audioCtx.createMediaStreamDestination();
          sourceNode.connect(destination);
          destination.stream.getAudioTracks().forEach((track) => stream.addTrack(track));
          await audioCtx.resume();
        }
      } catch {
        audioCtx = null; // Video-only output beats failing outright.
      }

      const chunks: BlobPart[] = [];
      const recorder = new MediaRecorder(stream, {
        mimeType: selectedFormat.mimeType,
        videoBitsPerSecond: effectiveBitrate * 1000,
        audioBitsPerSecond: 128_000,
      });
      recorderRef.current = recorder;
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunks.push(event.data);
      };

      const drawFrame = () => {
        ctx2d.drawImage(video, 0, 0, width, height);
        if (!video.paused && !video.ended && !cancelRef.current) {
          rafId = requestAnimationFrame(drawFrame);
        }
      };

      const finished = new Promise<void>((resolve) => {
        recorder.onstop = () => resolve();
      });

      setStatusMessage(
        `Converting in real time to ${width}×${height} ${selectedFormat.label}. Keep this tab visible — a ${formatDuration(video.duration)} video takes about that long.`
      );
      recorder.start(1000);
      await video.play();
      drawFrame();
      progressTimer = window.setInterval(() => {
        if (Number.isFinite(video.duration) && video.duration > 0) {
          setProgress(Math.min(99, Math.round((video.currentTime / video.duration) * 100)));
        }
      }, 250);

      await new Promise<void>((resolve) => {
        video.onended = () => resolve();
        const checkCancel = window.setInterval(() => {
          if (cancelRef.current) {
            window.clearInterval(checkCancel);
            resolve();
          }
        }, 200);
        video.onended = () => {
          window.clearInterval(checkCancel);
          resolve();
        };
      });

      window.clearInterval(progressTimer);
      cancelAnimationFrame(rafId);
      video.pause();
      if (recorder.state !== 'inactive') recorder.stop();
      await finished;

      if (cancelRef.current) {
        setStatus('cancelled');
        setProgress(0);
        setStatusMessage('Conversion cancelled. The partial recording was discarded.');
        return;
      }

      const blob = new Blob(chunks, { type: selectedFormat.mimeType.split(';')[0] });
      if (blob.size === 0)
        throw new Error('The recorder produced no data. Try a different format or browser.');
      const url = trackUrl(URL.createObjectURL(blob));
      setResult({
        url,
        name: `${baseName(loaded.file.name)}-${height}p.${selectedFormat.extension}`,
        size: blob.size,
        kind: 'video',
        detail: `${width}×${height} · ${selectedFormat.label} · ${effectiveBitrate.toLocaleString()} kbps video`,
      });
      setProgress(100);
      setStatus('done');
      setStatusMessage('Converted video ready — preview it or download below.');
      toast.success('Video conversion finished.');
    } catch (error) {
      window.clearInterval(progressTimer);
      cancelAnimationFrame(rafId);
      setStatus('error');
      setProgress(0);
      setStatusMessage(
        error instanceof Error ? error.message : 'Video conversion failed unexpectedly.'
      );
      toast.error('Video conversion failed.');
    } finally {
      recorderRef.current = null;
      video.removeAttribute('src');
      video.load();
      if (audioCtx) void audioCtx.close().catch(() => undefined);
    }
  }, [loaded, selectedFormat, qualityHeight, effectiveBitrate, trackUrl]);

  // ── Operation: poster frame PNG ───────────────────────────────────
  const runPoster = useCallback(async () => {
    if (!loaded) return;
    const el = previewRef.current as HTMLVideoElement | null;
    if (!el || !el.videoWidth) {
      setStatus('error');
      setStatusMessage('Wait for the video preview to load, then capture a frame.');
      return;
    }
    setStatus('processing');
    setProgress(50);
    setStatusMessage(`Capturing the frame at ${formatDuration(el.currentTime)}…`);
    try {
      const canvas = document.createElement('canvas');
      canvas.width = el.videoWidth;
      canvas.height = el.videoHeight;
      const ctx2d = canvas.getContext('2d');
      if (!ctx2d) throw new Error('Canvas is unavailable in this browser.');
      ctx2d.drawImage(el, 0, 0);
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
      if (!blob) throw new Error('The frame could not be encoded as PNG.');
      const url = trackUrl(URL.createObjectURL(blob));
      setResult({
        url,
        name: `${baseName(loaded.file.name)}-poster.png`,
        size: blob.size,
        kind: 'image',
        detail: `${el.videoWidth}×${el.videoHeight} PNG · frame at ${formatDuration(el.currentTime)}`,
      });
      setProgress(100);
      setStatus('done');
      setStatusMessage('Poster frame ready — preview it or download below.');
      toast.success('Poster frame captured.');
    } catch (error) {
      setStatus('error');
      setProgress(0);
      setStatusMessage(error instanceof Error ? error.message : 'Frame capture failed.');
    }
  }, [loaded, trackUrl]);

  const cancelProcessing = useCallback(() => {
    cancelRef.current = true;
    setStatusMessage('Cancelling…');
  }, []);

  const processing = status === 'processing';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <Breadcrumbs
        items={[{ label: 'YouTube Video Downloader', href: '/youtube-video-downloader' }]}
      />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: 'YouTube Video Downloader – Video & Audio Utility',
          url: 'https://freeqrcode.tools/youtube-video-downloader',
          applicationCategory: 'MultimediaApplication',
          operatingSystem: 'Any (web browser)',
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
          description:
            'Look up public details for a YouTube link and convert video and audio files you own in your browser: WAV audio extraction, video resize to WebM or MP4 where supported, and poster-frame capture.',
        }}
      />

      <header className="space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary">
          <Video className="w-3.5 h-3.5" />
          Free tool, no sign-up
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
          YouTube Video Downloader – Video &amp; Audio Utility
        </h1>
        <p className="text-muted-foreground leading-relaxed">
          Paste a YouTube link to see its public title, channel and thumbnail, then use the studio
          below to work on media files you already have rights to: extract the audio as WAV, resize
          or convert the video, or capture a poster frame. Everything runs in your browser — your
          files are never uploaded.
        </p>
      </header>

      {/* ── URL lookup ─────────────────────────────────────────────── */}
      <Card className="p-5 sm:p-6 space-y-5">
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <Link2 className="w-5 h-5" />
          1. Look up a YouTube link
        </h2>
        <div className="space-y-2">
          <Label htmlFor="youtube-url">YouTube video URL</Label>
          <div className="flex flex-col sm:flex-row gap-2">
            <Input
              id="youtube-url"
              type="url"
              inputMode="url"
              placeholder="https://www.youtube.com/watch?v=…"
              value={urlInput}
              onChange={(event) => {
                setUrlInput(event.target.value);
                setUrlError(null);
              }}
              onKeyDown={(event) => {
                if (event.key === 'Enter') void lookup();
              }}
              aria-invalid={urlError ? true : undefined}
              aria-describedby={urlError ? 'youtube-url-error' : undefined}
              className="flex-1"
            />
            <div className="flex gap-2">
              <Button type="button" variant="outline" onClick={() => void pasteFromClipboard()}>
                <ClipboardPaste className="w-4 h-4" />
                Paste
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  setUrlInput('');
                  setUrlError(null);
                  setMetadata(null);
                  setLookupStatus('idle');
                }}
                disabled={!urlInput && !metadata}
              >
                <X className="w-4 h-4" />
                Clear
              </Button>
              <Button
                type="button"
                onClick={() => void lookup()}
                disabled={lookupStatus === 'loading' || lookupStatus === 'validating'}
              >
                {lookupStatus === 'loading' || lookupStatus === 'validating' ? (
                  <Loader2 className="w-4 h-4 animate-spin motion-reduce:animate-none" />
                ) : null}
                Look up
              </Button>
            </div>
          </div>
          {urlError ? (
            <p id="youtube-url-error" role="alert" className="text-sm text-destructive">
              {urlError}
            </p>
          ) : (
            <p className="text-xs text-muted-foreground">
              Watch, Shorts, live, embed, youtu.be and YouTube Music links are recognised.
            </p>
          )}
        </div>

        {metadata && (
          <div className="flex flex-col sm:flex-row gap-4 border rounded-lg p-4">
            {metadata.thumbnailUrl && (
              // Plain img: the thumbnail is a remote YouTube image, not a
              // local asset, so next/image optimisation does not apply.
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={metadata.thumbnailUrl}
                alt={`Thumbnail for ${metadata.title}`}
                width={320}
                height={180}
                loading="lazy"
                className="w-full sm:w-64 aspect-video object-cover rounded-md border"
              />
            )}
            <div className="space-y-2 min-w-0">
              <p className="font-semibold leading-snug">{metadata.title}</p>
              {metadata.authorName && (
                <p className="text-sm text-muted-foreground">by {metadata.authorName}</p>
              )}
              <p className="text-xs text-muted-foreground break-all">{metadata.canonicalUrl}</p>
              <div className="flex flex-wrap gap-2 pt-1">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => void copyCanonical()}
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  {copied ? 'Copied' : 'Copy canonical URL'}
                </Button>
                <Button type="button" size="sm" variant="ghost" asChild>
                  <a href={metadata.canonicalUrl} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="w-4 h-4" />
                    Open on YouTube
                  </a>
                </Button>
              </div>
            </div>
          </div>
        )}

        <div className="flex gap-3 rounded-lg border border-amber-300/60 bg-amber-50 dark:bg-amber-950/30 dark:border-amber-800/60 p-4 text-sm leading-relaxed">
          <ShieldCheck
            className="w-5 h-5 shrink-0 text-amber-600 dark:text-amber-400"
            aria-hidden
          />
          <div className="space-y-1">
            <p className="font-semibold">
              Authorized use only — no download button here, on purpose.
            </p>
            <p className="text-muted-foreground">
              YouTube&rsquo;s Terms do not allow downloading other people&rsquo;s videos through
              third-party tools, so this page never offers that. For your{' '}
              <strong className="text-foreground">own</strong> videos, download the original from{' '}
              <strong className="text-foreground">YouTube Studio</strong> (Content → ⋮ menu →
              Download) or export your channel with{' '}
              <strong className="text-foreground">Google Takeout</strong>, then convert the file in
              the studio below. The same applies to licensed stock and your own recordings.
            </p>
          </div>
        </div>
      </Card>

      {/* ── Studio ─────────────────────────────────────────────────── */}
      <Card className="p-5 sm:p-6 space-y-6">
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <UploadCloud className="w-5 h-5" />
          2. Convert a file you own
        </h2>

        <div
          role="button"
          tabIndex={0}
          aria-label="Drop a video or audio file here, or press Enter to browse"
          onClick={() => fileInputRef.current?.click()}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault();
              fileInputRef.current?.click();
            }
          }}
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragging(false);
            const file = event.dataTransfer.files?.[0];
            if (file) void acceptFile(file);
          }}
          className={`rounded-lg border-2 border-dashed p-8 text-center cursor-pointer transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
            dragging ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'
          }`}
        >
          <UploadCloud className="w-8 h-8 mx-auto text-muted-foreground" aria-hidden />
          <p className="mt-2 font-medium">Drag &amp; drop your video or audio file</p>
          <p className="text-sm text-muted-foreground mt-1">
            or click to browse · MP4, WebM, MOV, MP3, WAV, OGG, FLAC, M4A · up to{' '}
            {formatBytes(MAX_UPLOAD_BYTES)} · processed locally, never uploaded
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept="video/*,audio/*,.mp4,.webm,.mov,.mp3,.wav,.ogg,.flac,.m4a"
            className="sr-only"
            aria-label="Choose a video or audio file"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) void acceptFile(file);
            }}
          />
        </div>
        {fileError && (
          <p role="alert" className="text-sm text-destructive flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden />
            {fileError}
          </p>
        )}

        {loaded && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
              <span className="font-medium flex items-center gap-1.5 min-w-0">
                {isVideo ? (
                  <FileVideo className="w-4 h-4 shrink-0" aria-hidden />
                ) : (
                  <FileAudio className="w-4 h-4 shrink-0" aria-hidden />
                )}
                <span className="truncate">{loaded.file.name}</span>
              </span>
              <span className="text-muted-foreground">
                {loaded.sniffed.kind.toUpperCase()} · {formatBytes(loaded.file.size)}
                {loaded.duration != null && ` · ${formatDuration(loaded.duration)}`}
                {loaded.width && loaded.height && ` · ${loaded.width}×${loaded.height}`}
              </span>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={clearFile}
                disabled={processing}
              >
                <X className="w-4 h-4" />
                Remove
              </Button>
            </div>

            {isVideo ? (
              <video
                ref={(el) => {
                  previewRef.current = el;
                }}
                src={loaded.objectUrl}
                controls
                playsInline
                preload="metadata"
                onLoadedMetadata={onPreviewMetadata}
                onTimeUpdate={(event) => setPreviewTime(event.currentTarget.currentTime)}
                className="w-full max-h-[420px] rounded-lg border bg-black"
              />
            ) : (
              <audio
                ref={(el) => {
                  previewRef.current = el;
                }}
                src={loaded.objectUrl}
                controls
                preload="metadata"
                onLoadedMetadata={onPreviewMetadata}
                className="w-full"
              />
            )}

            <fieldset className="space-y-2">
              <legend className="text-sm font-medium">Operation</legend>
              <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Operation">
                <Button
                  type="button"
                  role="radio"
                  aria-checked={operation === 'audio-wav'}
                  variant={operation === 'audio-wav' ? 'default' : 'outline'}
                  onClick={() => setOperation('audio-wav')}
                  disabled={processing}
                >
                  <AudioLines className="w-4 h-4" />
                  {isVideo ? 'Extract audio (WAV)' : 'Convert to WAV'}
                </Button>
                {isVideo && (
                  <Button
                    type="button"
                    role="radio"
                    aria-checked={operation === 'video-convert'}
                    variant={operation === 'video-convert' ? 'default' : 'outline'}
                    onClick={() => setOperation('video-convert')}
                    disabled={processing || recorderFormats.length === 0}
                  >
                    <FileVideo className="w-4 h-4" />
                    Resize / convert video
                  </Button>
                )}
                {isVideo && (
                  <Button
                    type="button"
                    role="radio"
                    aria-checked={operation === 'poster'}
                    variant={operation === 'poster' ? 'default' : 'outline'}
                    onClick={() => setOperation('poster')}
                    disabled={processing}
                  >
                    <ImageDown className="w-4 h-4" />
                    Poster frame (PNG)
                  </Button>
                )}
              </div>
              {isVideo && recorderFormats.length === 0 && (
                <p className="text-xs text-muted-foreground">
                  Video conversion is unavailable because this browser cannot record video (no
                  MediaRecorder support). Audio extraction and poster capture still work.
                </p>
              )}
            </fieldset>

            {operation === 'audio-wav' && (
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="sample-rate">Sample rate</Label>
                  <Select value={sampleRate} onValueChange={setSampleRate} disabled={processing}>
                    <SelectTrigger id="sample-rate" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {SAMPLE_RATES.map((rate) => (
                        <SelectItem key={rate} value={String(rate)}>
                          {(rate / 1000).toFixed(rate % 1000 ? 2 : 0)} kHz
                          {rate === 44100 ? ' (CD standard)' : rate === 16000 ? ' (voice)' : ''}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="channels">Channels</Label>
                  <Select value={channels} onValueChange={setChannels} disabled={processing}>
                    <SelectTrigger id="channels" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="2">Stereo</SelectItem>
                      <SelectItem value="1">Mono (half the size)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {estimatedWavSize != null && (
                  <p className="sm:col-span-2 text-xs text-muted-foreground">
                    Estimated output: {formatBytes(estimatedWavSize)} of uncompressed 16-bit WAV.
                  </p>
                )}
              </div>
            )}

            {operation === 'video-convert' && isVideo && (
              <div className="space-y-4">
                <div className="grid sm:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="quality">Quality</Label>
                    <Select
                      value={qualityHeight}
                      onValueChange={setQualityHeight}
                      disabled={processing}
                    >
                      <SelectTrigger id="quality" className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {ladder.map((option) => (
                          <SelectItem
                            key={option.label}
                            value={option.height === null ? 'original' : String(option.height)}
                          >
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="format">Format (browser-supported only)</Label>
                    <Select
                      value={selectedFormat?.mimeType ?? ''}
                      onValueChange={setFormatMime}
                      disabled={processing}
                    >
                      <SelectTrigger id="format" className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {recorderFormats.map((format) => (
                          <SelectItem key={format.mimeType} value={format.mimeType}>
                            {format.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="bitrate">Video bitrate</Label>
                    <Select
                      value={bitrate || String(effectiveBitrate)}
                      onValueChange={setBitrate}
                      disabled={processing}
                    >
                      <SelectTrigger id="bitrate" className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {BITRATES_KBPS.map((kbps) => (
                          <SelectItem key={kbps} value={String(kbps)}>
                            {kbps.toLocaleString()} kbps
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden />
                  <span>
                    Conversion re-records in <strong>real time</strong> — a{' '}
                    {loaded.duration != null ? formatDuration(loaded.duration) : 'few-minute'} video
                    takes about that long. Keep this tab visible.
                    {estimatedVideoSize != null &&
                      ` Estimated output: about ${formatBytes(estimatedVideoSize)}.`}
                  </span>
                </p>
              </div>
            )}

            {operation === 'poster' && isVideo && (
              <p className="text-sm text-muted-foreground">
                Scrub the preview above to the frame you want (currently at{' '}
                {formatDuration(previewTime)}), then capture it as a full-resolution PNG.
              </p>
            )}

            <div className="flex flex-wrap gap-2">
              {!processing ? (
                <Button
                  type="button"
                  onClick={() => {
                    if (operation === 'audio-wav') void runAudioWav();
                    else if (operation === 'video-convert') void runVideoConvert();
                    else void runPoster();
                  }}
                >
                  {operation === 'audio-wav' && <AudioLines className="w-4 h-4" />}
                  {operation === 'video-convert' && <FileVideo className="w-4 h-4" />}
                  {operation === 'poster' && <ImageDown className="w-4 h-4" />}
                  {operation === 'audio-wav'
                    ? isVideo
                      ? 'Extract WAV audio'
                      : 'Convert to WAV'
                    : operation === 'video-convert'
                      ? 'Start conversion'
                      : 'Capture frame'}
                </Button>
              ) : (
                <Button type="button" variant="destructive" onClick={cancelProcessing}>
                  <Square className="w-4 h-4" />
                  Cancel
                </Button>
              )}
            </div>
          </div>
        )}

        <div aria-live="polite" className="space-y-2">
          <p className="text-sm text-muted-foreground flex items-center gap-2">
            {processing && (
              <Loader2 className="w-4 h-4 animate-spin motion-reduce:animate-none" aria-hidden />
            )}
            {statusMessage}
          </p>
          {(processing || status === 'done') && (
            <Progress value={progress} aria-label="Processing progress" />
          )}
        </div>

        {result && status === 'done' && (
          <div className="border rounded-lg p-4 space-y-3">
            <p className="font-medium flex items-center gap-2">
              <Check className="w-4 h-4 text-green-600" aria-hidden />
              {result.name} · {formatBytes(result.size)}
            </p>
            <p className="text-xs text-muted-foreground">{result.detail}</p>
            {result.kind === 'audio' && <audio src={result.url} controls className="w-full" />}
            {result.kind === 'video' && (
              <video
                src={result.url}
                controls
                playsInline
                className="w-full max-h-[360px] rounded-md border bg-black"
              />
            )}
            {result.kind === 'image' && (
              // Blob URL preview of the captured frame.
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={result.url}
                alt="Captured poster frame"
                className="w-full max-h-[360px] object-contain rounded-md border bg-black/5"
              />
            )}
            <Button type="button" asChild>
              <a href={result.url} download={result.name}>
                <Download className="w-4 h-4" />
                Download {result.name}
              </a>
            </Button>
          </div>
        )}
      </Card>

      <AdSlot id="youtube-video-downloader-after-tool" format="horizontal-banner" />

      {/* ── Guide content ──────────────────────────────────────────── */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold">What this tool does — and what it refuses to do</h2>
        <p className="text-muted-foreground leading-relaxed">
          Search for a “YouTube downloader” and most results promise one-click MP4 and MP3 downloads
          of any video. Those services work by ripping streams in ways YouTube&rsquo;s Terms of
          Service prohibit, they are routinely blocked or shut down, and many bundle aggressive ads
          or worse. This utility takes the legitimate path. Paste a link and you get the same public
          information YouTube itself shares for embeds — title, channel and thumbnail — through
          YouTube&rsquo;s official oEmbed endpoint. Then, for media you actually have rights to, you
          get a real conversion studio that runs entirely on your device.
        </p>
        <p className="text-muted-foreground leading-relaxed">
          That split matters because the common legitimate jobs are real: a creator needs the audio
          from their own upload for a podcast feed; a teacher who recorded a lesson needs a smaller
          file for a learning platform with an upload cap; a marketer needs a poster frame from a
          product video they shot. All of those start from a file you own, and all of them are
          handled above without uploading anything to a stranger&rsquo;s server.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold">
          Getting your own videos off YouTube, the official way
        </h2>
        <p className="text-muted-foreground leading-relaxed">
          If the video is yours, YouTube already gives you the file. In{' '}
          <strong className="text-foreground">YouTube Studio</strong>, open Content, hover the
          video, click the three-dot menu and choose Download; you receive an MP4 (typically up to
          720p from Studio, with higher resolutions available through{' '}
          <strong className="text-foreground">Google Takeout</strong>, which exports your full
          channel archive including original uploads).{' '}
          <strong className="text-foreground">YouTube Premium</strong> offline saves are for
          watching inside the app and are not files you can convert. Once the MP4 is on your device,
          drop it into the studio: extract WAV audio for editing, resize it for another platform, or
          pull a poster frame for a thumbnail.
        </p>
        <p className="text-muted-foreground leading-relaxed">
          For someone else&rsquo;s video, the legitimate routes are asking the creator for the file
          or a licence, using YouTube&rsquo;s embed or share features, or linking rather than
          copying. If a video is Creative Commons licensed on YouTube, the licence terms still
          govern what you may do with it — the metadata lookup above helps you confirm exactly which
          video and channel you are dealing with before you ask.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold">Formats, quality and file size, explained plainly</h2>
        <p className="text-muted-foreground leading-relaxed">
          Audio extraction produces <strong className="text-foreground">WAV</strong> — exact,
          uncompressed 16-bit PCM. Stereo at 44.1 kHz runs about 10 MB per minute; mono voice at 16
          kHz is roughly a tenth of that and still perfectly intelligible for speech, transcription
          and podcast drafts. WAV is the honest native choice: every browser can write it
          losslessly, and any editor can open it. If you later need MP3 for size, convert the WAV in
          your editor of choice — you will have lost nothing in between.
        </p>
        <p className="text-muted-foreground leading-relaxed">
          Video conversion re-records through your browser&rsquo;s MediaRecorder, so the output is{' '}
          <strong className="text-foreground">WebM</strong> (VP9 or VP8 with Opus audio) in most
          browsers, and <strong className="text-foreground">MP4</strong> (H.264 with AAC) only where
          the browser genuinely supports recording it — the format list is built from a live
          capability check, never assumed. Quality options are capped at your source height because
          upscaling invents no detail. Bitrate is the real size dial: at 5,000 kbps a minute of
          video is roughly 38 MB including audio, while 1,200 kbps brings it near 10 MB with visibly
          softer detail. The estimator under the controls does this arithmetic for your exact
          duration before you commit to a real-time conversion.
        </p>
      </section>

      <AdSlot id="youtube-video-downloader-in-content" format="in-article" />

      <section className="space-y-4">
        <h2 className="text-2xl font-bold">Privacy and limits worth knowing</h2>
        <p className="text-muted-foreground leading-relaxed">
          Files are read by your browser and processed on your device; nothing is uploaded, stored
          or shared. The only network request is the optional metadata lookup, which sends the video
          ID to YouTube&rsquo;s public oEmbed service. The practical limits are a 200 MB file cap,
          your device&rsquo;s memory (audio decodes fully into RAM, so multi-hour recordings belong
          in a desktop editor), and real-time video conversion — keep the tab visible while it runs,
          because browsers throttle hidden tabs and the recording would stutter. If a file&rsquo;s
          container is recognised but its codec is not supported by your browser, the tool tells you
          plainly instead of producing a broken download.
        </p>
        <p className="text-muted-foreground leading-relaxed">
          Looking for neighbouring utilities? Browse the full{' '}
          <Link href="/tools" className="text-primary hover:underline">
            tools directory
          </Link>
          , combine images with the{' '}
          <Link href="/image-to-pdf-converter" className="text-primary hover:underline">
            Image to PDF Converter
          </Link>
          , or make a scannable link to your video with the{' '}
          <Link href="/url-qr-code-generator" className="text-primary hover:underline">
            URL QR Code Generator
          </Link>
          .
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold">Frequently asked questions</h2>
        <JsonLd
          data={{
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: faqs.map((faq) => ({
              '@type': 'Question',
              name: faq.question,
              acceptedAnswer: { '@type': 'Answer', text: faq.answer },
            })),
          }}
        />
        <dl className="space-y-4">
          {faqs.map((faq) => (
            <div key={faq.question} className="border rounded-lg p-4 space-y-2">
              <dt className="font-semibold">{faq.question}</dt>
              <dd className="text-muted-foreground leading-relaxed">{faq.answer}</dd>
            </div>
          ))}
        </dl>
      </section>

      <RelatedTools currentPath="/youtube-video-downloader" category="Specialty" />

      <AdSlot id="youtube-video-downloader-bottom" format="horizontal-banner" />
    </div>
  );
}
