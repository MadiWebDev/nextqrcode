import { ImageResponse } from 'next/og';

export const runtime = 'nodejs';
export const alt = 'Free Resume Builder – ATS-friendly resumes and CV maker';
export const contentType = 'image/png';
export const size = { width: 1200, height: 630 };

/**
 * OG/X card for /resume-builder (served through the apex rewrite into
 * this tree). Every div is display:flex — Satori requires it for
 * multi-child containers (the 2026-12-26 OG layout lesson).
 */
export default function OgImage() {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #042f2e 0%, #0f766e 60%, #042f2e 100%)',
        color: 'white',
        fontFamily: 'sans-serif',
        padding: 80,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 28 }}>
        <div
          style={{
            width: 64,
            height: 64,
            borderRadius: 16,
            background: 'white',
            color: '#0f766e',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 34,
            fontWeight: 900,
          }}
        >
          R
        </div>
        <div style={{ display: 'flex', fontSize: 26, fontWeight: 700, letterSpacing: 6, opacity: 0.85 }}>
          RESUME BUILDER
        </div>
      </div>
      <div style={{ display: 'flex', fontSize: 62, fontWeight: 800, lineHeight: 1.15, maxWidth: 1020 }}>
        Free Resume Builder – ATS-Friendly Resumes &amp; CV Maker
      </div>
      <div style={{ display: 'flex', marginTop: 36, fontSize: 28, opacity: 0.85 }}>
        47 templates · Real PDF &amp; DOCX · No sign-up · freeqrcode.tools/resume-builder
      </div>
    </div>,
    { ...size }
  );
}
