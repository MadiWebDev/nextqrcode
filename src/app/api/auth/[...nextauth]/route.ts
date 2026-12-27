import type { NextRequest } from 'next/server';
import { handlers, isAuthConfigured } from '@/lib/auth';

export const runtime = 'nodejs';

const { GET: authGet, POST: authPost } = handlers;

async function notConfigured() {
  return Response.json({ error: 'Authentication is not configured' }, { status: 503 });
}

export async function GET(req: NextRequest): Promise<Response> {
  if (!isAuthConfigured()) return notConfigured();
  return authGet(req);
}

export async function POST(req: NextRequest): Promise<Response> {
  if (!isAuthConfigured()) return notConfigured();
  return authPost(req);
}
