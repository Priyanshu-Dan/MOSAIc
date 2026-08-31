import { NextRequest, NextResponse } from "next/server";

/**
 * Proxy for POST /api/upload → FastAPI backend.
 * Keeps MOSAIC_ADMIN_KEY server-side (never sent to the browser).
 *
 * Required env vars (set in .env.local):
 *   MOSAIC_API_URL   — e.g. http://localhost:8000  (default)
 *   MOSAIC_ADMIN_KEY — Bearer token expected by the engine
 */
const BACKEND_URL = process.env.MOSAIC_API_URL ?? "http://localhost:8000";
const ADMIN_KEY = process.env.MOSAIC_ADMIN_KEY ?? "";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();

    const backendRes = await fetch(`${BACKEND_URL}/api/upload`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${ADMIN_KEY}`,
      },
      body: formData,
    });

    const data = await backendRes.json().catch(() => ({}));

    return NextResponse.json(data, { status: backendRes.status });
  } catch (err) {
    console.error("[upload proxy]", err);
    return NextResponse.json(
      { detail: "Could not connect to mosAIc engine. Is the backend running?" },
      { status: 502 }
    );
  }
}
