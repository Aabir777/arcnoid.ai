import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Supabase sessions are verified by the chat API using the access token.
// The workspace performs a client-side session check before rendering.
export function middleware(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith("/api/chat")) {
    return NextResponse.next();
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/workspace/:path*", "/api/chat"],
};
