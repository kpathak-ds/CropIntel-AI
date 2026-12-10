import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const res = await fetch('http://localhost:3001/', {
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
