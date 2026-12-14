import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const hasClerkKeys = Boolean(
  process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY
);

const isProtectedRoute = createRouteMatcher([
  "/workspace(.*)",
  "/api/chat(.*)",
]);

const authenticatedMiddleware = clerkMiddleware(async (auth, request) => {
  if (isProtectedRoute(request)) {
    await auth.protect();
  }
});

function setupRequiredMiddleware(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith("/api/chat")) {
    return NextResponse.json(
      { error: "Authentication is not configured yet. Add the Clerk keys in Vercel to enable the assistant." },
      { status: 503 }
    );
  }

  if (request.nextUrl.pathname.startsWith("/workspace")) {
    return NextResponse.redirect(new URL("/sign-in?setup=required", request.url));
  }

  return NextResponse.next();
}

export default hasClerkKeys
  ? authenticatedMiddleware
  : setupRequiredMiddleware;

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
