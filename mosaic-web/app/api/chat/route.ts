import { NextRequest, NextResponse } from "next/server";

/**
 * Proxy for POST /api/chat → FastAPI backend.
 *
 * Required env vars (set in .env.local):
 *   MOSAIC_API_URL — e.g. http://localhost:8000  (default)
 */
const BACKEND_URL = process.env.MOSAIC_API_URL ?? "http://localhost:8000";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const backendRes = await fetch(`${BACKEND_URL}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    const data = await backendRes.json().catch(() => ({ message: "Chat endpoint not available" }));
    return NextResponse.json(data, { status: backendRes.status });
  } catch (err) {
    console.error("[chat proxy]", err);
    return NextResponse.json(
      { message: "Could not connect to mosAIc engine. Is the backend running?" },
      { status: 502 }
    );
  }
}
