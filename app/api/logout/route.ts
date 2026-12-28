import { NextResponse } from "next/server";
import { assertSameOrigin, fail } from "@/lib/api";
import { SESSION_COOKIE } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    assertSameOrigin(req);
  } catch (e) {
    return fail(e);
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, "", { path: "/", maxAge: 0 });
  return res;
}
