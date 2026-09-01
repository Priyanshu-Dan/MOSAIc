import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";

const BACKEND_URL = process.env.MOSAIC_API_URL ?? "http://localhost:8000";

export async function POST(request: NextRequest) {
  try {
    const { getToken } = await auth();
    const token = await getToken();
    
    const body = await request.json();

    const backendRes = await fetch(`${BACKEND_URL}/api/from-url`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(body),
    });

    const data = await backendRes.json().catch(() => ({}));
    return NextResponse.json(data, { status: backendRes.status });
  } catch (err) {
    console.error("[url proxy]", err);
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
