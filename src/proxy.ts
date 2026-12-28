import { NextResponse, type NextRequest } from "next/server";
import { ACCESS_COOKIE, cookieOptions, hasAccess } from "@/lib/access";

/**
 * Sends devices that haven't opened the private link to the locked page, and
 * keeps the cookie fresh on the ones that have. Pages and actions check access
 * again themselves.
 */
export function proxy(request: NextRequest) {
  const access = request.cookies.get(ACCESS_COOKIE)?.value;
  if (!hasAccess(access)) return NextResponse.redirect(new URL("/locked", request.url));

  const response = NextResponse.next();
  if (request.method === "GET") {
    response.cookies.set(ACCESS_COOKIE, access!, cookieOptions);
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/|k/|locked|icon.svg).*)"],
};
