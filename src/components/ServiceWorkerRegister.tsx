'use client';

import { useEffect } from 'react';

export function ServiceWorkerRegister() {
  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;
    if (process.env.NODE_ENV !== 'production') return;
    if (window.location.hostname === 'socialcalendar.freeqrcode.tools') return;
    if (window.location.hostname === 'resumebuilder.freeqrcode.tools') return;
    if (window.location.pathname.startsWith('/resume-builder')) return;
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  }, []);
  return null;
}
