import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ACCESS_COOKIE, accessToken, cookieOptions, isLinkCode } from "@/lib/access";

/** The private link. The right code lets this device in. */
export async function GET(_: Request, { params }: RouteContext<"/k/[code]">) {
  const { code } = await params;
  if (!isLinkCode(code)) redirect("/locked");
  (await cookies()).set(ACCESS_COOKIE, accessToken(), cookieOptions);
  redirect("/");
}
