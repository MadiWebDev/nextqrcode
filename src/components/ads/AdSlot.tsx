'use client';

import { useEffect, useRef, useState } from 'react';
import { siteConfig } from '@/config/site';

export type AdSlotFormat =
  'leaderboard' | 'rectangle' | 'in-article' | 'sidebar' | 'banner' | 'half-page' | 'social-bar';

export interface AdSlotProps {
  slot?: string;
  format: AdSlotFormat;
  eligible?: boolean;
}

type ConsentState = 'granted' | 'denied' | 'unknown';

const CONSENT_KEY = 'qrs_cookie_consent';
const CONSENT_CHANGED_EVENT = 'qrs:consent-changed';

interface CustomConsentPreferences {
  advertising?: boolean;
}

function readAdvertisingConsent(): ConsentState {
  if (typeof window === 'undefined') return 'unknown';
  const raw = window.localStorage.getItem(CONSENT_KEY);
  if (raw === null) return 'unknown';
  if (raw === 'accepted') return 'granted';
  if (raw.startsWith('custom:')) {
    try {
      const prefs = JSON.parse(raw.slice('custom:'.length)) as CustomConsentPreferences;
      return prefs.advertising ? 'granted' : 'denied';
    } catch {
      return 'denied';
    }
  }
  return 'denied';
}

interface AdsterraConfig {
  key: string;
  width: number;
  height: number;
  container: string;
}

const ADSTERRA_DOMAIN = 'https://bauval.org/22';

const ADSTERRA_CONFIG: Record<AdSlotFormat, AdsterraConfig> = {
  leaderboard: {
    key: '0b50e2a443b8e19263c2a8f31d1a4ad7',
    width: 728,
    height: 90,
    container: 'w-full max-w-[728px] min-h-[90px]',
  },
  rectangle: {
    key: '53ca9b859f00727dc4b4b7573f68f6ee',
    width: 300,
    height: 250,
    container: 'w-full max-w-[300px] min-h-[250px]',
  },
  'in-article': {
    key: '834df58583134c627c6054e559659cd5',
    width: 320,
    height: 50,
    container: 'w-full max-w-[320px] min-h-[50px]',
  },
  sidebar: {
    key: '70ec1d9e24db496fb19361950b780e78',
    width: 160,
    height: 600,
    container: 'w-full max-w-[160px] min-h-[600px]',
  },
  banner: {
    key: 'a543917aebd8f86b003158f6ea030ba3',
    width: 468,
    height: 60,
    container: 'w-full max-w-[468px] min-h-[60px]',
  },
  'half-page': {
    key: 'ec6ed5aef2a1cf1f138795b5593d0883',
    width: 160,
    height: 300,
    container: 'w-full max-w-[160px] min-h-[300px]',
  },
  'social-bar': {
    key: process.env.NEXT_PUBLIC_ADSTERRA_SOCIAL_BAR_KEY ?? '',
    width: 0,
    height: 0,
    container: 'w-full',
  },
};

const injectedKeys = new Set<string>();

function injectBannerScript(cfg: AdsterraConfig): void {
  if (typeof document === 'undefined') return;
  if (!cfg.key || injectedKeys.has(cfg.key)) return;
  injectedKeys.add(cfg.key);

  const configScript = document.createElement('script');
  configScript.type = 'text/javascript';
  configScript.text = [
    'atOptions = {',
    `  'key' : '${cfg.key}',`,
    `  'format' : 'iframe',`,
    `  'height' : ${cfg.height},`,
    `  'width' : ${cfg.width},`,
    `  'params' : {}`,
    '};',
  ].join('\n');
  document.head.appendChild(configScript);

  const invokeScript = document.createElement('script');
  invokeScript.type = 'text/javascript';
  invokeScript.async = true;
  invokeScript.src = `${ADSTERRA_DOMAIN}/${cfg.key}`;
  document.head.appendChild(invokeScript);
}

function injectSocialBarScript(cfg: AdsterraConfig): void {
  if (typeof document === 'undefined') return;
  if (!cfg.key || injectedKeys.has(cfg.key)) return;
  injectedKeys.add(cfg.key);

  const script = document.createElement('script');
  script.type = 'text/javascript';
  script.async = true;
  script.src = `${ADSTERRA_DOMAIN}/${cfg.key}`;
  document.body.appendChild(script);
}

export function AdSlot({ format, eligible = true }: AdSlotProps) {
  const [consent, setConsent] = useState<ConsentState>(() => readAdvertisingConsent());
  const [inView, setInView] = useState<boolean>(() => typeof IntersectionObserver === 'undefined');
  const containerRef = useRef<HTMLElement | null>(null);
  const injectedRef = useRef(false);

  useEffect(() => {
    const handleConsentChange = () => {
      injectedRef.current = false;
      setConsent(readAdvertisingConsent());
    };
    window.addEventListener(CONSENT_CHANGED_EVENT, handleConsentChange);
    return () => window.removeEventListener(CONSENT_CHANGED_EVENT, handleConsentChange);
  }, []);

  const gated =
    siteConfig.flags.ads && eligible && process.env.NEXT_PUBLIC_ADSTERRA_ENABLED === 'true';
  const showAd = gated && consent === 'granted';
  const reserveSpace = gated && consent === 'unknown';

  useEffect(() => {
    if (!showAd || typeof IntersectionObserver === 'undefined') return;
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: '200px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [showAd]);

  useEffect(() => {
    if (!showAd || !inView || injectedRef.current) return;
    injectedRef.current = true;
    const cfg = ADSTERRA_CONFIG[format];
    if (format === 'social-bar') {
      injectSocialBarScript(cfg);
    } else {
      injectBannerScript(cfg);
    }
  }, [showAd, inView, format]);

  if (!showAd && !reserveSpace) return null;

  const cfg = ADSTERRA_CONFIG[format];

  if (format === 'social-bar') {
    return showAd ? <span aria-hidden="true" data-adsterra-social-bar /> : null;
  }

  return (
    <aside
      ref={containerRef}
      aria-label="Advertisement"
      className={`mx-auto my-8 flex flex-col items-center justify-center overflow-hidden ${cfg.container}`}
    >
      <span className="mb-1 select-none text-[10px] font-medium uppercase tracking-[0.2em] text-muted-foreground/60">
        Advertisement
      </span>
      {showAd && inView ? (
        <div
          data-adsterra-key={cfg.key}
          style={{
            width: cfg.width,
            height: cfg.height,
            maxWidth: '100%',
          }}
        />
      ) : (
        <span className="sr-only">Advertisement space reserved</span>
      )}
    </aside>
  );
}
