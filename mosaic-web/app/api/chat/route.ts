import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";

const BACKEND_URL = process.env.MOSAIC_API_URL ?? "http://localhost:8000";

export async function POST(request: NextRequest) {
  try {
    const { getToken } = await auth();
    const token = await getToken();

    const body = await request.json();

    const backendRes = await fetch(`${BACKEND_URL}/api/chat`, {
      method: "POST",
      headers: { 
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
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
