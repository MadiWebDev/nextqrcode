import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const revalidate = 3600;

const ADSENSE_RELATIONSHIP_ID = 'f08c47fec0942fa0';

export function GET(): NextResponse {
  const publisherId = (process.env.ADSENSE_PUBLISHER_ID || '').trim();

  const body = publisherId
    ? `google.com, ${publisherId}, DIRECT, ${ADSENSE_RELATIONSHIP_ID}\n`
    : '# ads.txt pending: set ADSENSE_PUBLISHER_ID in Vercel, then redeploy\n';

  return new NextResponse(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600',
    },
  });
}
