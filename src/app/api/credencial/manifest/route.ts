import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get('c');
  if (!code || code !== process.env.CREDENCIAL_CODIGO) {
    return new NextResponse(null, { status: 404 });
  }
  const baseRes = await fetch(new URL('/manifest.webmanifest', request.url), { cache: 'no-store' });
  if (!baseRes.ok) {
    return new NextResponse(null, { status: 500 });
  }
  const base = await baseRes.json();
  return new NextResponse(JSON.stringify({ ...base, start_url: `/fidelidad/alta/${encodeURIComponent(code)}` }), {
    headers: { 'Content-Type': 'application/manifest+json', 'Cache-Control': 'no-store' },
  });
}
