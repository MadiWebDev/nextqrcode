'use client';

import { useEffect, useState } from 'react';
import Script from 'next/script';

const CONSENT_KEY = 'qrs_cookie_consent';

export function ConsentScripts() {
  const [granted, setGranted] = useState(false);

  useEffect(() => {
    const check = () => {
      try {
        setGranted(window.localStorage.getItem(CONSENT_KEY) === 'accepted');
      } catch {
        setGranted(false);
      }
    };
    check();
    window.addEventListener('storage', check);
    window.addEventListener('qrs:consent-changed', check);
    return () => {
      window.removeEventListener('storage', check);
      window.removeEventListener('qrs:consent-changed', check);
    };
  }, []);

  if (!granted) return null;

  return (
    <Script
      src="https://analytics.ahrefs.com/analytics.js"
      data-key="gJtIVr71KPTGk3DOKkCTKA"
      strategy="afterInteractive"
    />
  );
}
