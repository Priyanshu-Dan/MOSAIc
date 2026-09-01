import { NextRequest, NextResponse } from "next/server";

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
      { 
        error: {
            code: "BACKEND_UNREACHABLE",
            message: "mosAIc engine is unavailable. The backend cannot currently reach its database or is offline. Please make sure PostgreSQL is running and try again."
        }
      },
      { status: 502 }
    );
  }
}
