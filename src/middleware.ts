import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

/**
 * Route-level RBAC. This is a UX convenience (fast redirect before a page
 * even renders) — the real authorization check happens server-side via
 * requireRole() in each layout/page/API route, since middleware can be
 * bypassed by calling API routes directly.
 *
 * /provider/signup is intentionally public (see matcher below) — it's the
 * provider onboarding page, not a dashboard route, even though it lives
 * under /provider for a clean URL.
 */
export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const path = req.nextUrl.pathname;

    if (path.startsWith("/provider/signup")) {
      return NextResponse.next();
    }
    if (path.startsWith("/customer") && token?.role !== "CUSTOMER") {
      return NextResponse.redirect(new URL("/login", req.url));
    }
    if (path.startsWith("/provider") && token?.role !== "PROVIDER") {
      return NextResponse.redirect(new URL("/login", req.url));
    }
    if (path.startsWith("/admin") && token?.role !== "ADMIN") {
      return NextResponse.redirect(new URL("/login", req.url));
    }
    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        if (req.nextUrl.pathname.startsWith("/provider/signup")) return true;
        return !!token;
      },
    },
  }
);

export const config = {
  matcher: ["/customer/:path*", "/provider/:path*", "/admin/:path*"],
};
