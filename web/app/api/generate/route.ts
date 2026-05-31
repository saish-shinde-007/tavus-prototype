import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const maxDuration = 120;

export async function POST(req: Request) {
  const body = await req.json();
  const upstream = process.env.WAV2LIP_API_URL;
  if (!upstream) {
    return new NextResponse(
      'WAV2LIP_API_URL is not set. Run the Colab notebook and paste the ngrok URL into web/.env.local',
      { status: 500 },
    );
  }

  const res = await fetch(`${upstream.replace(/\/$/, '')}/generate`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'ngrok-skip-browser-warning': 'true',
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const msg = await res.text();
    return new NextResponse(`Wav2Lip upstream: ${msg}`, { status: 502 });
  }

  const buf = await res.arrayBuffer();
  return new NextResponse(buf, {
    status: 200,
    headers: {
      'content-type': 'video/mp4',
      'cache-control': 'no-store',
    },
  });
}
