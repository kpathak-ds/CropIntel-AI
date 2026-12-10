import { NextResponse } from 'next/server';

export async function GET() {
  const targetUrl = (
    process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
  ).replace(/\/+$/, "");
  try {
    const res = await fetch(`${targetUrl}/`, {
      method: 'GET',
      cache: 'no-store'
    });
    
    if (res.ok) {
      return NextResponse.json({ ready: true });
    }
    return NextResponse.json({ ready: false }, { status: 503 });
  } catch (error) {
    return NextResponse.json({ ready: false }, { status: 503 });
  }
}
