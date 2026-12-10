import { NextResponse } from "next/server";

export async function GET() {
  const backendUrl = process.env.BACKEND_URL || "http://localhost:8000";
  
  try {
    const response = await fetch(`${backendUrl}/api/health`, {
      method: "GET",
      headers: {
        "Cache-Control": "no-cache",
      },
      next: { revalidate: 0 },
      signal: AbortSignal.timeout(800),
    });

    if (response.ok) {
      const json = await response.json();
      if (json.status === "ready") {
        return NextResponse.json({ status: "ready" });
      }
    }
    
    return NextResponse.json({ status: "loading" });
  } catch (error) {
    return NextResponse.json({ status: "loading" });
  }
}

