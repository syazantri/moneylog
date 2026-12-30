import { createHash, createHmac, timingSafeEqual } from "node:crypto";

// Typing LINK_CODE on the locked screen leaves a cookie on the device, and
// every page and action checks that cookie. The cookie holds a value derived
// from the code, so changing LINK_CODE locks out every device at once.

export const ACCESS_COOKIE = "moneylog";
export const PERSON_COOKIE = "moneylog_who";

export const cookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: 60 * 60 * 24 * 400, // the longest browsers allow
} as const;

function linkCode() {
  const code = process.env.LINK_CODE;
  // Any code will do, but with none set nobody gets in.
  if (!code) throw new Error("LINK_CODE is missing.");
  return code;
}

const sameText = (a: string, b: string) =>
  timingSafeEqual(
    createHash("sha256").update(a).digest(),
    createHash("sha256").update(b).digest(),
  );

export const accessToken = () =>
  createHmac("sha256", linkCode()).update("moneylog access").digest("hex");

export const isLinkCode = (code: string) => sameText(code, linkCode());

export const hasAccess = (cookie: string | undefined) =>
  cookie !== undefined && sameText(cookie, accessToken());
