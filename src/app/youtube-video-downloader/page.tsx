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
  Clock,
  Crop,
  Film,
  Gauge,
  History,
  Keyboard,
  ListVideo,
  RotateCw,
  Scissors,
  VolumeX,
  Wand2,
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
import {
  ASPECT_PRESETS,
  HISTORY_KEY,
  SPEED_OPTIONS,
  appendHistory,
  checkChapters,
  clampTrim,
  cropRect,
  embedSnippet,
  formatTimestamp,
  measureLoudness,
  normalizeGain,
  outputDuration,
  parseHistory,
  parseTimestamp,
  rotatedDimensions,
  thumbnailSizes,
  timestampUrl,
  waveformPeaks,
  type AspectPreset,
  type JobRecord,
  type Rotation,
} from '@/lib/youtube-tool/advanced';
import { encodeGifBlob, type GifFrame } from '@/lib/youtube-tool/gif';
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
  description?: string;
  publishedAt?: string;
  duration?: string;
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

type Operation = 'audio-wav' | 'video-convert' | 'poster' | 'gif';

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
    question: 'Should I export WAV or MP3?',
    answer:
      'WAV is lossless and best for editing, at about 10 MB per minute for stereo 44.1 kHz. MP3 is much smaller (about 1 MB per minute at 128 kbps) and best for sharing. Both are created in your browser. Batch export produces WAV.',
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
  {
    question: 'Can I trim a clip before converting it?',
    answer:
      'Yes. Set a trim start and end (in seconds or as 1:30) in the advanced settings and every operation — WAV extraction, video conversion and GIF export — works on just that range. Trimming first is also the fastest way to shrink a conversion, because video re-recording runs in real time.',
  },
  {
    question: 'Can I turn a landscape video into a vertical Short?',
    answer:
      'Use the 9:16 aspect preset: the converter centre-crops your frame to vertical and records that. Keep the subject near the centre of the original frame, because a centre crop of a wide shot removes the sides. The 1:1 and 4:5 presets do the same for square and portrait feed posts.',
  },
  {
    question: 'How do I make a GIF from my video?',
    answer:
      'Load the file, choose GIF clip, optionally trim to the moment you want, and export. Clips are capped at 10 seconds and 480 pixels wide at 10 frames per second, which keeps files shareable. GIF colour is limited to 256 colours, so expect a slightly posterised look — that is the format, not a bug.',
  },
  {
    question: 'What does loudness normalisation do here?',
    answer:
      'It measures the peak level of your audio and applies one clean gain change so the loudest moment sits at −1 dBFS, a safe ceiling that will not clip in players. It does not compress dynamics or change the character of the recording, and it will not boost near-silence by more than 24 dB, so background hiss is not amplified into a roar.',
  },
  {
    question: 'Can I replace or mute the soundtrack of my video?',
    answer:
      'Yes. In the video converter you can mute the original audio, or pick a replacement audio file (your own music or voiceover) which is mixed in place of the original while converting. The replacement starts at the beginning of the trimmed range, so line it up before you export.',
  },
  {
    question: 'How do timestamp links and chapters work?',
    answer:
      'After looking up a video, enter a time such as 1:30 in the timestamp builder to get a link that opens the video at that moment, plus a privacy-friendly embed snippet. The chapters helper checks a description chapter list against YouTube’s rules — first chapter at 0:00, at least three chapters, each at least 10 seconds — and formats it ready to paste.',
  },
  {
    question: 'Can I download the thumbnail of my own video?',
    answer:
      'After a lookup, the thumbnail sizes panel links the public thumbnail images YouTube serves for that video, from 120×90 up to 1280×720 when the upload was HD. Only reuse thumbnails you own or have permission for — a thumbnail is artwork, and the same copyright rules apply as to the video itself.',
  },
  {
    question: 'Does the studio remember my previous jobs?',
    answer:
      'Only a small local list — file name, operation, output size and time — is kept in your browser’s local storage so you can see what you produced. The media itself is never stored, and you can clear the history at any time. Nothing about your jobs is sent to a server.',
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
  const [audioFormat, setAudioFormat] = useState<'wav' | 'mp3'>('wav');
  const [mp3Kbps, setMp3Kbps] = useState('128');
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
  // Advanced settings
  const [trimStart, setTrimStart] = useState('');
  const [trimEnd, setTrimEnd] = useState('');
  const [speed, setSpeed] = useState('1');
  const [aspect, setAspect] = useState<AspectPreset>('original');
  const [rotation, setRotation] = useState<Rotation>(0);
  const [flip, setFlip] = useState(false);
  const [mute, setMute] = useState(false);
  const [fadeIn, setFadeIn] = useState('0');
  const [fadeOut, setFadeOut] = useState('0');
  const [normalize, setNormalize] = useState(false);
  const [peaks, setPeaks] = useState<number[] | null>(null);
  const [loudnessInfo, setLoudnessInfo] = useState<string | null>(null);
  const [queue, setQueue] = useState<File[]>([]);
  const [batchResults, setBatchResults] = useState<ResultFile[]>([]);
  const [history, setHistory] = useState<JobRecord[]>([]);
  const [timestampInput, setTimestampInput] = useState('');
  const [chaptersInput, setChaptersInput] = useState('');
  const [replacementAudio, setReplacementAudio] = useState<File | null>(null);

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

  useEffect(() => {
    const stored = parseHistory(window.localStorage.getItem(HISTORY_KEY));
    if (stored.length > 0) {
      const timer = window.setTimeout(() => setHistory(stored), 0);
      return () => window.clearTimeout(timer);
    }
  }, []);

  const recordHistory = useCallback((name: string, op: string, size: number) => {
    setHistory((current) => {
      const next = appendHistory(current, { name, operation: op, size, at: Date.now() });
      try {
        window.localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
      } catch {
        // Storage may be unavailable; history is a convenience only.
      }
      return next;
    });
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        document.getElementById('youtube-url')?.focus();
      }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'o') {
        event.preventDefault();
        fileInputRef.current?.click();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const trimRange =
    loaded?.duration != null
      ? clampTrim(
          parseTimestamp(trimStart) ?? 0,
          trimEnd ? parseTimestamp(trimEnd) : null,
          loaded.duration
        )
      : null;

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
      setPeaks(null);
      setLoudnessInfo(null);
      setTrimStart('');
      setTrimEnd('');
      setReplacementAudio(null);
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
    setPeaks(null);
    setLoudnessInfo(null);
    setReplacementAudio(null);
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
      const range = clampTrim(
        parseTimestamp(trimStart) ?? 0,
        trimEnd ? parseTimestamp(trimEnd) : null,
        decoded.duration
      ) ?? { start: 0, end: decoded.duration, duration: decoded.duration };
      const rate = Number(speed) || 1;
      const outSeconds = outputDuration(range.duration, rate);
      const frameCount = Math.max(1, Math.ceil(outSeconds * targetRate));
      setProgress(40);
      setStatusMessage(
        `Resampling to ${(targetRate / 1000).toFixed(targetRate % 1000 ? 2 : 0)} kHz, ${
          targetChannels === 1 ? 'mono' : 'stereo'
        }…`
      );
      const offline = new OfflineAudioContext(targetChannels, frameCount, targetRate);
      const source = offline.createBufferSource();
      source.buffer = decoded;
      source.playbackRate.value = rate;
      const gainNode = offline.createGain();
      let baseGain = 1;
      if (normalize) {
        const segmentChannels: Float32Array[] = [];
        for (let ch = 0; ch < decoded.numberOfChannels; ch++) {
          const data = decoded.getChannelData(ch);
          const from = Math.floor(range.start * decoded.sampleRate);
          const to = Math.min(data.length, Math.ceil(range.end * decoded.sampleRate));
          segmentChannels.push(data.subarray(from, to));
        }
        baseGain = normalizeGain(measureLoudness(segmentChannels).peak);
      }
      const fadeInSec = Math.max(0, Number(fadeIn) || 0);
      const fadeOutSec = Math.max(0, Number(fadeOut) || 0);
      gainNode.gain.setValueAtTime(fadeInSec > 0 ? 0 : baseGain, 0);
      if (fadeInSec > 0) {
        gainNode.gain.linearRampToValueAtTime(baseGain, Math.min(fadeInSec, outSeconds));
      }
      if (fadeOutSec > 0 && outSeconds > fadeOutSec) {
        gainNode.gain.setValueAtTime(baseGain, outSeconds - fadeOutSec);
        gainNode.gain.linearRampToValueAtTime(0, outSeconds);
      }
      source.connect(gainNode);
      gainNode.connect(offline.destination);
      source.start(0, range.start, range.duration);
      // Real progress: suspend rendering at each tenth and report.
      for (let tenth = 1; tenth < 10; tenth++) {
        void offline
          .suspend((outSeconds * tenth) / 10)
          .then(() => {
            setProgress(40 + tenth * 5);
            return offline.resume();
          })
          .catch(() => undefined);
      }
      const rendered = await offline.startRendering();
      if (cancelRef.current) throw new Error('__cancelled__');

      setProgress(85);
      setStatusMessage(`Encoding ${audioFormat.toUpperCase()}…`);
      const channelData: Float32Array[] = [];
      for (let ch = 0; ch < rendered.numberOfChannels; ch++) {
        channelData.push(rendered.getChannelData(ch));
      }
      let blob: Blob;
      if (audioFormat === 'mp3') {
        // Loaded only when needed, so the page stays light.
        const { encodeMp3Blob } = await import('@/lib/youtube-tool/mp3');
        // Rates below 32 kHz cannot exceed 160 kbps in MP3.
        const kbps = targetRate < 32000 ? Math.min(160, Number(mp3Kbps)) : Number(mp3Kbps);
        blob = await encodeMp3Blob(
          channelData,
          targetRate,
          kbps,
          (f) => setProgress(85 + Math.round(f * 14)),
          () => cancelRef.current
        );
      } else {
        blob = encodeWavBlob(channelData, targetRate);
      }
      const url = trackUrl(URL.createObjectURL(blob));
      setResult({
        url,
        name: `${baseName(loaded.file.name)}.${audioFormat}`,
        size: blob.size,
        kind: 'audio',
        detail: `${(targetRate / 1000).toFixed(targetRate % 1000 ? 2 : 0)} kHz · ${
          targetChannels === 1 ? 'mono' : 'stereo'
        } · ${audioFormat.toUpperCase()} · ${formatDuration(rendered.duration)}`,
      });
      recordHistory(`${baseName(loaded.file.name)}.${audioFormat}`, 'Audio export', blob.size);
      setProgress(100);
      setStatus('done');
      setStatusMessage('Audio ready. Preview it or download below.');
      toast.success('Audio ready.');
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
  }, [
    loaded,
    sampleRate,
    channels,
    trackUrl,
    trimStart,
    trimEnd,
    speed,
    fadeIn,
    fadeOut,
    normalize,
    recordHistory,
    audioFormat,
    mp3Kbps,
  ]);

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
      const crop = cropRect(video.videoWidth, video.videoHeight, aspect);
      const scaled = scaledDimensions(crop.width, crop.height, targetHeight);
      const { width, height } = rotatedDimensions(scaled.width, scaled.height, rotation);
      const range = clampTrim(
        parseTimestamp(trimStart) ?? 0,
        trimEnd ? parseTimestamp(trimEnd) : null,
        video.duration
      ) ?? { start: 0, end: video.duration, duration: video.duration };
      const rate = Number(speed) || 1;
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
      let replacementSource: AudioBufferSourceNode | null = null;
      try {
        const AudioCtx =
          window.AudioContext ??
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx && (!mute || replacementAudio)) {
          audioCtx = new AudioCtx();
          const destination = audioCtx.createMediaStreamDestination();
          if (replacementAudio) {
            const buffer = await audioCtx.decodeAudioData(await replacementAudio.arrayBuffer());
            replacementSource = audioCtx.createBufferSource();
            replacementSource.buffer = buffer;
            replacementSource.connect(destination);
          } else {
            const sourceNode = audioCtx.createMediaElementSource(video);
            sourceNode.connect(destination);
          }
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
        ctx2d.save();
        ctx2d.fillStyle = '#000';
        ctx2d.fillRect(0, 0, width, height);
        ctx2d.translate(width / 2, height / 2);
        ctx2d.rotate((rotation * Math.PI) / 180);
        if (flip) ctx2d.scale(-1, 1);
        ctx2d.drawImage(
          video,
          crop.x,
          crop.y,
          crop.width,
          crop.height,
          -scaled.width / 2,
          -scaled.height / 2,
          scaled.width,
          scaled.height
        );
        ctx2d.restore();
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
      if (range.start > 0) {
        await new Promise((resolve) => {
          video.onseeked = resolve;
          video.currentTime = range.start;
        });
      }
      video.playbackRate = rate;
      recorder.start(1000);
      await video.play();
      replacementSource?.start();
      drawFrame();
      progressTimer = window.setInterval(() => {
        if (range.duration > 0) {
          setProgress(
            Math.min(99, Math.round(((video.currentTime - range.start) / range.duration) * 100))
          );
        }
      }, 250);

      await new Promise<void>((resolve) => {
        const check = window.setInterval(() => {
          if (cancelRef.current || video.ended || video.currentTime >= range.end) {
            window.clearInterval(check);
            resolve();
          }
        }, 100);
      });
      try {
        replacementSource?.stop();
      } catch {
        // Already stopped.
      }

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
      recordHistory(
        `${baseName(loaded.file.name)}-${height}p.${selectedFormat.extension}`,
        'Video convert',
        blob.size
      );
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
  }, [
    loaded,
    selectedFormat,
    qualityHeight,
    effectiveBitrate,
    trackUrl,
    aspect,
    rotation,
    flip,
    mute,
    replacementAudio,
    trimStart,
    trimEnd,
    speed,
    recordHistory,
  ]);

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

  // ── Operation: GIF clip export ────────────────────────────────────
  const runGif = useCallback(async () => {
    if (!loaded) return;
    cancelRef.current = false;
    setResult(null);
    setStatus('processing');
    setProgress(0);
    setStatusMessage('Capturing frames for GIF…');
    const video = document.createElement('video');
    video.src = loaded.objectUrl;
    video.playsInline = true;
    video.muted = true;
    video.preload = 'auto';
    try {
      await new Promise<void>((resolve, reject) => {
        video.onloadedmetadata = () => resolve();
        video.onerror = () => reject(new Error('Your browser could not decode this video.'));
      });
      const range = clampTrim(
        parseTimestamp(trimStart) ?? 0,
        trimEnd ? parseTimestamp(trimEnd) : null,
        video.duration
      ) ?? { start: 0, end: video.duration, duration: video.duration };
      const clipSeconds = Math.min(10, range.duration);
      const crop = cropRect(video.videoWidth, video.videoHeight, aspect);
      const width = Math.min(480, crop.width);
      const height = Math.max(2, Math.round((crop.height / crop.width) * width));
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx2d = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx2d) throw new Error('Canvas is unavailable in this browser.');
      const fps = 10;
      const frameCount = Math.max(2, Math.floor(clipSeconds * fps));
      const frames: GifFrame[] = [];
      if (range.start > 0) {
        await new Promise((resolve) => {
          video.onseeked = resolve;
          video.currentTime = range.start;
        });
      }
      await video.play();
      for (let i = 0; i < frameCount; i++) {
        if (cancelRef.current) throw new Error('__cancelled__');
        ctx2d.drawImage(video, crop.x, crop.y, crop.width, crop.height, 0, 0, width, height);
        frames.push({ data: ctx2d.getImageData(0, 0, width, height).data, delayCs: 10 });
        setProgress(Math.round(((i + 1) / frameCount) * 80));
        await new Promise((resolve) => window.setTimeout(resolve, 1000 / fps));
        if (video.ended || video.currentTime >= range.start + clipSeconds) break;
      }
      video.pause();
      setStatusMessage('Encoding GIF…');
      const blob = encodeGifBlob(width, height, frames);
      const url = trackUrl(URL.createObjectURL(blob));
      setResult({
        url,
        name: `${baseName(loaded.file.name)}.gif`,
        size: blob.size,
        kind: 'image',
        detail: `${width}×${height} · ${frames.length} frames · ${fps} fps · loops forever`,
      });
      recordHistory(`${baseName(loaded.file.name)}.gif`, 'GIF clip', blob.size);
      setProgress(100);
      setStatus('done');
      setStatusMessage('GIF ready — preview it or download below.');
      toast.success('GIF clip ready.');
    } catch (error) {
      if (error instanceof Error && error.message === '__cancelled__') {
        setStatus('cancelled');
        setProgress(0);
        setStatusMessage('GIF export cancelled.');
      } else {
        setStatus('error');
        setProgress(0);
        setStatusMessage(error instanceof Error ? error.message : 'GIF export failed.');
      }
    } finally {
      video.removeAttribute('src');
      video.load();
    }
  }, [loaded, trimStart, trimEnd, aspect, trackUrl, recordHistory]);

  // ── Waveform + loudness preview ───────────────────────────────────
  const analyzeWaveform = useCallback(async () => {
    if (!loaded) return;
    setStatusMessage('Decoding for waveform…');
    try {
      const AudioCtx =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) throw new Error('No Web Audio support in this browser.');
      const ctx = new AudioCtx();
      const decoded = await ctx.decodeAudioData(await loaded.file.arrayBuffer());
      await ctx.close().catch(() => undefined);
      const channels: Float32Array[] = [];
      for (let ch = 0; ch < decoded.numberOfChannels; ch++) {
        channels.push(decoded.getChannelData(ch));
      }
      setPeaks(waveformPeaks(channels[0], 120));
      const loudness = measureLoudness(channels);
      setLoudnessInfo(
        `Peak ${loudness.peakDb.toFixed(1)} dBFS · RMS ${loudness.rmsDb.toFixed(1)} dBFS · ${formatDuration(decoded.duration)}`
      );
      setStatusMessage('Waveform ready.');
    } catch {
      setStatusMessage('Could not decode audio for a waveform in this browser.');
    }
  }, [loaded]);

  // ── Batch queue: WAV for every queued file ────────────────────────
  const runBatch = useCallback(async () => {
    if (queue.length === 0) return;
    cancelRef.current = false;
    setBatchResults([]);
    setStatus('processing');
    const results: ResultFile[] = [];
    for (let index = 0; index < queue.length; index++) {
      if (cancelRef.current) break;
      const file = queue[index];
      setStatusMessage(`Batch ${index + 1}/${queue.length}: ${file.name}…`);
      setProgress(Math.round((index / queue.length) * 100));
      try {
        const AudioCtx =
          window.AudioContext ??
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) throw new Error('No Web Audio support.');
        const ctx = new AudioCtx();
        const decoded = await ctx.decodeAudioData(await file.arrayBuffer());
        await ctx.close().catch(() => undefined);
        const targetRate = Number(sampleRate);
        const targetChannels = Number(channels);
        const offline = new OfflineAudioContext(
          targetChannels,
          Math.max(1, Math.ceil(decoded.duration * targetRate)),
          targetRate
        );
        const source = offline.createBufferSource();
        source.buffer = decoded;
        source.connect(offline.destination);
        source.start();
        const rendered = await offline.startRendering();
        const channelData: Float32Array[] = [];
        for (let ch = 0; ch < rendered.numberOfChannels; ch++) {
          channelData.push(rendered.getChannelData(ch));
        }
        const blob = encodeWavBlob(channelData, targetRate);
        const name = `${baseName(file.name)}.wav`;
        results.push({
          url: trackUrl(URL.createObjectURL(blob)),
          name,
          size: blob.size,
          kind: 'audio',
          detail: formatDuration(rendered.duration),
        });
        recordHistory(name, 'Batch WAV', blob.size);
        setBatchResults([...results]);
      } catch {
        toast.error(`Could not convert ${file.name} — skipped.`);
      }
    }
    setProgress(100);
    setStatus(cancelRef.current ? 'cancelled' : 'done');
    setStatusMessage(
      cancelRef.current
        ? 'Batch cancelled.'
        : `Batch finished: ${results.length} of ${queue.length} files converted.`
    );
  }, [queue, sampleRate, channels, trackUrl, recordHistory]);

  const downloadThumbnail = useCallback(
    async (url: string, label: string) => {
      if (!metadata) return;
      try {
        const response = await fetch(url);
        if (!response.ok) throw new Error('fetch failed');
        const blob = await response.blob();
        const objectUrl = trackUrl(URL.createObjectURL(blob));
        const anchor = document.createElement('a');
        anchor.href = objectUrl;
        anchor.download = `${metadata.videoId}-thumbnail-${label}.jpg`;
        anchor.click();
      } catch {
        window.open(url, '_blank', 'noopener,noreferrer');
        toast.info('Opened the thumbnail in a new tab — save it from there.');
      }
    },
    [metadata, trackUrl]
  );

  const copyText = useCallback(async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(`${label} copied.`);
    } catch {
      toast.info('Copy was blocked by the browser.');
    }
  }, []);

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
              {(metadata.duration || metadata.publishedAt) && (
                <p className="text-sm text-muted-foreground">
                  {metadata.duration && `Length ${metadata.duration}. `}
                  {metadata.publishedAt &&
                    `Published ${new Date(metadata.publishedAt).toLocaleDateString()}.`}
                </p>
              )}
              {metadata.description && (
                <p className="text-sm line-clamp-3">{metadata.description}</p>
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

        {metadata && (
          <div className="space-y-4 border rounded-lg p-4">
            <div className="space-y-2">
              <p className="font-medium text-sm">Thumbnail images (public)</p>
              <div className="flex flex-wrap gap-2">
                {thumbnailSizes(metadata.videoId).map((size) => (
                  <Button
                    key={size.key}
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => void downloadThumbnail(size.url, size.key)}
                  >
                    <Download className="w-4 h-4" />
                    {size.label}
                  </Button>
                ))}
              </div>
              <p className="text-xs text-muted-foreground">
                The 1280×720 size only exists for HD uploads; otherwise YouTube serves a small
                placeholder. Only reuse thumbnails you own or have permission for.
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="timestamp-input">Timestamp link builder</Label>
              <div className="flex flex-col sm:flex-row gap-2">
                <Input
                  id="timestamp-input"
                  placeholder="1:30"
                  value={timestampInput}
                  onChange={(event) => setTimestampInput(event.target.value)}
                  className="sm:w-36"
                />
                <Button
                  type="button"
                  variant="outline"
                  disabled={parseTimestamp(timestampInput) === null}
                  onClick={() => {
                    const seconds = parseTimestamp(timestampInput);
                    const link = seconds !== null ? timestampUrl(metadata.videoId, seconds) : null;
                    if (link) void copyText(link, 'Timestamp link');
                  }}
                >
                  <Clock className="w-4 h-4" />
                  Copy link at {timestampInput || '0:00'}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    const snippet = embedSnippet(
                      metadata.videoId,
                      parseTimestamp(timestampInput) ?? 0
                    );
                    if (snippet) void copyText(snippet, 'Embed snippet');
                  }}
                >
                  Copy privacy-friendly embed
                </Button>
              </div>
              {timestampInput && parseTimestamp(timestampInput) === null && (
                <p className="text-xs text-destructive">Use seconds (90) or clock form (1:30).</p>
              )}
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

      {/* ── Chapters helper ────────────────────────────────────────── */}
      <Card className="p-5 sm:p-6 space-y-4">
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <ListVideo className="w-5 h-5" />
          Description chapters helper
        </h2>
        <p className="text-sm text-muted-foreground">
          Paste your chapter list, one per line as “0:00 Intro”. We check it against YouTube’s rules
          — first chapter at 0:00, at least three chapters, each at least 10 seconds — and format it
          ready for your description.
        </p>
        <textarea
          aria-label="Chapter list"
          rows={5}
          value={chaptersInput}
          onChange={(event) => setChaptersInput(event.target.value)}
          placeholder={'0:00 Intro\n0:45 Setup\n2:10 Demo'}
          className="w-full rounded-md border bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        {chaptersInput.trim() &&
          (() => {
            const check = checkChapters(chaptersInput);
            return (
              <div className="space-y-2">
                {check.errors.map((error) => (
                  <p key={error} className="text-sm text-destructive flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden />
                    {error}
                  </p>
                ))}
                {check.chapters.length > 0 && (
                  <>
                    <pre className="rounded-md border bg-muted/40 p-3 text-sm whitespace-pre-wrap">
                      {check.formatted}
                    </pre>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => void copyText(check.formatted, 'Chapters')}
                    >
                      <Copy className="w-4 h-4" />
                      Copy formatted chapters
                    </Button>
                  </>
                )}
              </div>
            );
          })()}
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
            const files = Array.from(event.dataTransfer.files ?? []);
            if (files[0]) void acceptFile(files[0]);
            if (files.length > 1) setQueue(files.slice(1));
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
            multiple
            onChange={(event) => {
              const files = Array.from(event.target.files ?? []);
              if (files[0]) void acceptFile(files[0]);
              if (files.length > 1) setQueue(files.slice(1));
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
                  {isVideo ? 'Extract audio' : 'Convert audio'}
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
                {isVideo && (
                  <Button
                    type="button"
                    role="radio"
                    aria-checked={operation === 'gif'}
                    variant={operation === 'gif' ? 'default' : 'outline'}
                    onClick={() => setOperation('gif')}
                    disabled={processing}
                  >
                    <Film className="w-4 h-4" />
                    GIF clip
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
                <label className="space-y-2 text-sm font-medium">
                  Audio format
                  <select
                    value={audioFormat}
                    onChange={(e) => setAudioFormat(e.target.value as 'wav' | 'mp3')}
                    disabled={processing}
                    className="block w-full rounded-md border bg-background px-3 py-2"
                  >
                    <option value="wav">WAV (lossless)</option>
                    <option value="mp3">MP3 (smaller)</option>
                  </select>
                </label>
                {audioFormat === 'mp3' && (
                  <label className="space-y-2 text-sm font-medium">
                    MP3 bitrate
                    <select
                      value={mp3Kbps}
                      onChange={(e) => setMp3Kbps(e.target.value)}
                      disabled={processing}
                      className="block w-full rounded-md border bg-background px-3 py-2"
                    >
                      {[96, 128, 160, 192, 256, 320]
                        .filter((k) => Number(sampleRate) >= 32000 || k <= 160)
                        .map((k) => (
                          <option key={k} value={k}>
                            {k} kbps
                          </option>
                        ))}
                    </select>
                  </label>
                )}
                {audioFormat === 'wav' && estimatedWavSize != null && (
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

            <fieldset className="space-y-4 border rounded-lg p-4">
              <legend className="text-sm font-medium px-1 flex items-center gap-2">
                <Wand2 className="w-4 h-4" aria-hidden />
                Advanced settings
              </legend>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="trim-start">
                    <Scissors className="w-3.5 h-3.5 inline" aria-hidden /> Trim start
                  </Label>
                  <Input
                    id="trim-start"
                    placeholder="0:00"
                    value={trimStart}
                    onChange={(e) => setTrimStart(e.target.value)}
                    disabled={processing}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="trim-end">Trim end (blank = to the end)</Label>
                  <Input
                    id="trim-end"
                    placeholder={
                      loaded.duration != null ? formatTimestamp(loaded.duration) : '1:30'
                    }
                    value={trimEnd}
                    onChange={(e) => setTrimEnd(e.target.value)}
                    disabled={processing}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="speed">
                    <Gauge className="w-3.5 h-3.5 inline" aria-hidden /> Speed
                  </Label>
                  <Select value={speed} onValueChange={setSpeed} disabled={processing}>
                    <SelectTrigger id="speed" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {SPEED_OPTIONS.map((option) => (
                        <SelectItem key={option} value={String(option)}>
                          {option}×{option === 1 ? ' (normal)' : ''}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                {isVideo && (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="aspect">
                        <Crop className="w-3.5 h-3.5 inline" aria-hidden /> Aspect crop
                      </Label>
                      <Select
                        value={aspect}
                        onValueChange={(v) => setAspect(v as AspectPreset)}
                        disabled={processing}
                      >
                        <SelectTrigger id="aspect" className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {ASPECT_PRESETS.map((preset) => (
                            <SelectItem key={preset.value} value={preset.value}>
                              {preset.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="rotation">
                        <RotateCw className="w-3.5 h-3.5 inline" aria-hidden /> Rotate
                      </Label>
                      <Select
                        value={String(rotation)}
                        onValueChange={(v) => setRotation(Number(v) as Rotation)}
                        disabled={processing}
                      >
                        <SelectTrigger id="rotation" className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {[0, 90, 180, 270].map((deg) => (
                            <SelectItem key={deg} value={String(deg)}>
                              {deg}°
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="replacement-audio">Replacement audio (optional)</Label>
                      <Input
                        id="replacement-audio"
                        type="file"
                        accept="audio/*,.mp3,.wav,.ogg,.flac,.m4a"
                        disabled={processing}
                        onChange={(e) => setReplacementAudio(e.target.files?.[0] ?? null)}
                      />
                    </div>
                  </>
                )}
                <div className="space-y-2">
                  <Label htmlFor="fade-in">Audio fade in (seconds)</Label>
                  <Input
                    id="fade-in"
                    type="number"
                    min="0"
                    step="0.5"
                    value={fadeIn}
                    onChange={(e) => setFadeIn(e.target.value)}
                    disabled={processing}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="fade-out">Audio fade out (seconds)</Label>
                  <Input
                    id="fade-out"
                    type="number"
                    min="0"
                    step="0.5"
                    value={fadeOut}
                    onChange={(e) => setFadeOut(e.target.value)}
                    disabled={processing}
                  />
                </div>
              </div>
              <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
                {isVideo && (
                  <>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={flip}
                        onChange={(e) => setFlip(e.target.checked)}
                        disabled={processing}
                      />
                      Flip horizontally (mirror)
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={mute}
                        onChange={(e) => setMute(e.target.checked)}
                        disabled={processing}
                      />
                      <VolumeX className="w-4 h-4" aria-hidden />
                      Mute original audio
                    </label>
                  </>
                )}
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={normalize}
                    onChange={(e) => setNormalize(e.target.checked)}
                    disabled={processing}
                  />
                  Normalise loudness to −1 dBFS (WAV export)
                </label>
              </div>
              <p className="text-xs text-muted-foreground">
                Trim applies to WAV, video and GIF export. Speed changes pitch on audio (it is a
                true speed change, not pitch correction). Aspect crop, rotate, flip, mute and
                replacement audio apply to video conversion; aspect also applies to GIF.
                {trimRange &&
                  ` Current range: ${formatTimestamp(trimRange.start)}–${formatTimestamp(trimRange.end)} (${formatDuration(outputDuration(trimRange.duration, Number(speed) || 1))} at ${speed}×).`}
              </p>
              <div className="space-y-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => void analyzeWaveform()}
                  disabled={processing}
                >
                  <AudioLines className="w-4 h-4" />
                  Show waveform &amp; loudness
                </Button>
                {peaks && (
                  <div
                    className="flex items-end gap-px h-20 border rounded-md p-2"
                    role="img"
                    aria-label={`Audio waveform. ${loudnessInfo ?? ''}`}
                  >
                    {peaks.map((peak, i) => (
                      <div
                        key={i}
                        className="flex-1 bg-primary/70 rounded-sm"
                        style={{ height: `${Math.max(2, peak * 100)}%` }}
                      />
                    ))}
                  </div>
                )}
                {loudnessInfo && <p className="text-xs text-muted-foreground">{loudnessInfo}</p>}
              </div>
            </fieldset>

            <div className="flex flex-wrap gap-2">
              {!processing ? (
                <Button
                  type="button"
                  onClick={() => {
                    if (operation === 'audio-wav') void runAudioWav();
                    else if (operation === 'video-convert') void runVideoConvert();
                    else if (operation === 'gif') void runGif();
                    else void runPoster();
                  }}
                >
                  {operation === 'audio-wav' && <AudioLines className="w-4 h-4" />}
                  {operation === 'video-convert' && <FileVideo className="w-4 h-4" />}
                  {operation === 'poster' && <ImageDown className="w-4 h-4" />}
                  {operation === 'gif' && <Film className="w-4 h-4" />}
                  {operation === 'audio-wav'
                    ? isVideo
                      ? `Extract ${audioFormat.toUpperCase()} audio`
                      : `Convert to ${audioFormat.toUpperCase()}`
                    : operation === 'video-convert'
                      ? 'Start conversion'
                      : operation === 'gif'
                        ? 'Make GIF'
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

        {queue.length > 0 && (
          <div className="border rounded-lg p-4 space-y-3">
            <p className="font-medium text-sm">
              Batch queue — {queue.length} more file{queue.length === 1 ? '' : 's'}
            </p>
            <ul className="text-sm text-muted-foreground space-y-1">
              {queue.map((file) => (
                <li key={file.name} className="truncate">
                  {file.name} · {formatBytes(file.size)}
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-2">
              <Button type="button" size="sm" onClick={() => void runBatch()} disabled={processing}>
                <AudioLines className="w-4 h-4" />
                Extract WAV for all queued
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => setQueue([])}
                disabled={processing}
              >
                Clear queue
              </Button>
            </div>
            {batchResults.length > 0 && (
              <ul className="space-y-2">
                {batchResults.map((item) => (
                  <li key={item.name} className="flex flex-wrap items-center gap-3 text-sm">
                    <span className="font-medium">{item.name}</span>
                    <span className="text-muted-foreground">
                      {formatBytes(item.size)} · {item.detail}
                    </span>
                    <Button type="button" size="sm" variant="outline" asChild>
                      <a href={item.url} download={item.name}>
                        <Download className="w-4 h-4" />
                        Download
                      </a>
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {history.length > 0 && (
          <div className="border rounded-lg p-4 space-y-2">
            <p className="font-medium text-sm flex items-center gap-2">
              <History className="w-4 h-4" aria-hidden />
              Recent jobs (this browser only)
            </p>
            <ul className="text-sm text-muted-foreground space-y-1">
              {history.slice(0, 8).map((job) => (
                <li key={`${job.at}-${job.name}`} className="truncate">
                  {job.name} · {job.operation} · {formatBytes(job.size)} ·{' '}
                  {new Date(job.at).toLocaleString()}
                </li>
              ))}
            </ul>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => {
                setHistory([]);
                try {
                  window.localStorage.removeItem(HISTORY_KEY);
                } catch {
                  // ignore
                }
              }}
            >
              Clear history
            </Button>
          </div>
        )}

        <p className="text-xs text-muted-foreground flex items-center gap-2">
          <Keyboard className="w-4 h-4" aria-hidden />
          Shortcuts: Ctrl/⌘+K focuses the URL box, Ctrl/⌘+O opens the file picker. Drop several
          files at once to build a batch queue.
        </p>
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
          and podcast drafts. Choose MP3 when a smaller file matters more than lossless quality.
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
        <h2 className="text-2xl font-bold">Advanced studio: trim, speed, crop and sound</h2>
        <p className="text-muted-foreground leading-relaxed">
          The advanced settings turn the converter into a small editing bench for footage you own.{' '}
          <strong className="text-foreground">Trim</strong> first — set a start and end such as 0:12
          to 1:05 and every export works on just that range, which also shortens the real-time video
          conversion. <strong className="text-foreground">Speed</strong> runs from 0.5× slow motion
          to 2×; on audio it is a true speed change, so pitch moves with it, which is exactly right
          for slowing a voice note down to transcribe it and wrong for music you want to keep in
          key. <strong className="text-foreground">Aspect crop</strong> centre-crops to 16:9, 9:16
          for Shorts and Reels, 1:1 or 4:5 — frame your subject centrally before you shoot and the
          vertical crop keeps it. <strong className="text-foreground">Rotate</strong> fixes phone
          footage recorded sideways, <strong className="text-foreground">flip</strong> mirrors a
          front-camera clip so text reads correctly, and{' '}
          <strong className="text-foreground">mute or replacement audio</strong> lets you swap a
          noisy room recording for your own voiceover or licensed music track.
        </p>
        <p className="text-muted-foreground leading-relaxed">
          For sound, <strong className="text-foreground">fade in and out</strong> remove the click
          of an abrupt start, and{' '}
          <strong className="text-foreground">loudness normalisation</strong> measures the peak of
          the trimmed range and applies one clean gain change to a −1 dBFS ceiling. The{' '}
          <strong className="text-foreground">waveform and loudness</strong> button shows peak and
          RMS levels before you export, so you can see whether a recording is whisper-quiet or
          already slamming the ceiling. Drop several files at once and the{' '}
          <strong className="text-foreground">batch queue</strong> extracts WAV audio from each in
          turn — handy for a folder of lecture recordings. A short local history remembers what you
          produced, in your browser only.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold">GIF clips, poster frames and thumbnails</h2>
        <p className="text-muted-foreground leading-relaxed">
          Choose <strong className="text-foreground">GIF clip</strong> to turn up to ten seconds of
          your video into a looping animated GIF at 480 pixels wide and 10 frames per second,
          encoded entirely on your device. GIFs are limited to 256 colours, so gradients posterise a
          little; keep clips short, bold and high-contrast and they look great in chats, docs and
          release notes. The <strong className="text-foreground">poster frame</strong> capture grabs
          any frame at full native resolution as a PNG — a strong base for a thumbnail, a blog
          header or a video poster. After a link lookup, the{' '}
          <strong className="text-foreground">thumbnail sizes</strong> panel offers the public
          thumbnail images YouTube serves for that video, the{' '}
          <strong className="text-foreground">timestamp builder</strong> makes links that open at an
          exact moment, and the <strong className="text-foreground">chapters helper</strong>{' '}
          validates a description chapter list against YouTube’s rules before you publish it.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold">Format comparison: what to export when</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border rounded-lg">
            <thead>
              <tr className="border-b bg-muted/40 text-left">
                <th className="p-3 font-semibold">Format</th>
                <th className="p-3 font-semibold">Best for</th>
                <th className="p-3 font-semibold">Size</th>
                <th className="p-3 font-semibold">Notes</th>
              </tr>
            </thead>
            <tbody className="text-muted-foreground">
              <tr className="border-b">
                <td className="p-3 font-medium text-foreground">WAV</td>
                <td className="p-3">Editing, transcription, podcast masters</td>
                <td className="p-3">~10 MB/min stereo</td>
                <td className="p-3">Lossless; every editor opens it</td>
              </tr>
              <tr className="border-b">
                <td className="p-3 font-medium text-foreground">WebM</td>
                <td className="p-3">Websites, Discord, modern browsers</td>
                <td className="p-3">Bitrate-driven</td>
                <td className="p-3">VP9/VP8 + Opus; weak support in old editors</td>
              </tr>
              <tr className="border-b">
                <td className="p-3 font-medium text-foreground">MP4</td>
                <td className="p-3">Uploads, phones, maximum compatibility</td>
                <td className="p-3">Bitrate-driven</td>
                <td className="p-3">Only offered where your browser records it</td>
              </tr>
              <tr className="border-b">
                <td className="p-3 font-medium text-foreground">GIF</td>
                <td className="p-3">Chats, docs, reaction clips</td>
                <td className="p-3">Seconds, not minutes</td>
                <td className="p-3">256 colours, no sound, loops forever</td>
              </tr>
              <tr>
                <td className="p-3 font-medium text-foreground">PNG frame</td>
                <td className="p-3">Thumbnails, posters, blog headers</td>
                <td className="p-3">One frame</td>
                <td className="p-3">Full native resolution, lossless</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="text-muted-foreground leading-relaxed">
          Quality follows the destination, not the maximum available: 1080p for YouTube and big
          screens, 720p for course platforms and sharing, 480p for messaging, 360p for previews.
          Bitrate is the size dial — roughly 38 MB a minute at 5,000 kbps, near 10 MB at 1,200 kbps.
          If a platform rejects your upload for size, drop one quality rung before you drop bitrate
          into mush.
        </p>
      </section>

      <AdSlot id="youtube-video-downloader-in-content-2" format="in-article" />

      <section className="space-y-4">
        <h2 className="text-2xl font-bold">Copyright and permissions, in depth</h2>
        <p className="text-muted-foreground leading-relaxed">
          Owning a file and owning the rights are different things. You may freely convert media you
          created, media you licensed (stock footage, royalty-free music within its licence terms),
          and public-domain works. A video being public on YouTube grants you a licence to watch and
          share it through YouTube’s own features — not to download, re-upload or strip its audio.
          Creative Commons videos carry the specific CC licence shown on the watch page; attribution
          and share-alike conditions still apply after conversion. Short excerpts for criticism,
          review or teaching may be covered by fair use or fair dealing depending on your country,
          but that is a legal judgement about your specific use, not a blanket permission a tool can
          grant. When in doubt, ask the creator — a short message gets a yes surprisingly often, and
          the metadata lookup above confirms exactly whose video it is.
        </p>
        <p className="text-muted-foreground leading-relaxed">
          The same care applies to thumbnails and channel artwork, which are copyrighted images, and
          to music inside your own videos: uploading a video with a commercial song does not make
          the song yours to extract. Replacement audio in this studio is meant for tracks you have
          rights to — your voiceover, your composition, or properly licensed music.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold">Troubleshooting</h2>
        <ul className="list-disc pl-6 space-y-2 text-muted-foreground leading-relaxed">
          <li>
            <strong className="text-foreground">Lookup finds nothing:</strong> the video is private,
            embedding-disabled, age-restricted or removed. If it does not open in a private browser
            window, the lookup cannot see it either.
          </li>
          <li>
            <strong className="text-foreground">File recognised but will not play:</strong> the
            container is fine but the codec inside is not supported by your browser (some MOV and
            MKV files do this). Try Chrome or Edge, or re-export from the source app as MP4.
          </li>
          <li>
            <strong className="text-foreground">Converted video stutters:</strong> the tab was
            hidden or the device was busy during the real-time recording. Keep the tab visible and
            close heavy tabs; trim to the range you need first.
          </li>
          <li>
            <strong className="text-foreground">No MP4 option:</strong> your browser cannot record
            MP4, so only WebM is honestly offered. Safari and recent Chrome usually can.
          </li>
          <li>
            <strong className="text-foreground">WAV is huge:</strong> it is uncompressed by design.
            Mono at 16 kHz is roughly a tenth of stereo 44.1 kHz and fine for speech.
          </li>
          <li>
            <strong className="text-foreground">GIF looks posterised:</strong> 256 colours is the
            GIF format’s ceiling. Shorter, bolder, higher-contrast clips look best.
          </li>
          <li>
            <strong className="text-foreground">Thumbnail is tiny or a placeholder:</strong> the
            1280×720 size only exists for HD uploads; pick the next size down.
          </li>
        </ul>
        <p className="text-muted-foreground leading-relaxed">
          More from the toolbox: the{' '}
          <Link href="/tools" className="text-primary hover:underline">
            full tools directory
          </Link>
          , the{' '}
          <Link href="/image-to-pdf-converter" className="text-primary hover:underline">
            Image to PDF Converter
          </Link>{' '}
          for turning poster frames into documents, and the{' '}
          <Link href="/url-qr-code-generator" className="text-primary hover:underline">
            URL QR Code Generator
          </Link>{' '}
          for a scannable link to your video or timestamp.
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
