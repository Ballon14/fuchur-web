import { NextRequest, NextResponse } from "next/server";
import {
  getVisitorStats,
  recordVisitorHeartbeat,
  removeVisitorSession,
} from "@/lib/visitors";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(getVisitorStats());
}

export async function POST(request: NextRequest) {
  try {
    const raw = await request.text();
    const body = raw
      ? (JSON.parse(raw) as {
          sessionId?: string;
          path?: string;
          isNavigation?: boolean;
          isNewVisit?: boolean;
          leave?: boolean;
        })
      : {};
    const sessionId = typeof body.sessionId === "string" ? body.sessionId.trim() : "";

    if (!sessionId) {
      return NextResponse.json({ error: "Missing sessionId" }, { status: 400 });
    }

    if (body.leave || request.nextUrl.searchParams.get("leave") === "1") {
      return NextResponse.json(removeVisitorSession(sessionId));
    }

    const path = typeof body.path === "string" ? body.path : "/";
    const stats = recordVisitorHeartbeat(
      sessionId,
      path,
      Boolean(body.isNavigation),
      Boolean(body.isNewVisit)
    );
    return NextResponse.json(stats);
  } catch {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }
}

export async function DELETE(request: NextRequest) {
  const sessionId = request.nextUrl.searchParams.get("sessionId") ?? "";
  if (!sessionId) {
    return NextResponse.json({ error: "Missing sessionId" }, { status: 400 });
  }
  return NextResponse.json(removeVisitorSession(sessionId));
}
