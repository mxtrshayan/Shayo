import { getAdminId } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function authorizedAdmin() {
  const id = await getAdminId();
  if (!id) return null;
  return (
    (await prisma.adminUser.findUnique({ where: { id }, select: { id: true } }))
      ?.id ?? null
  );
}
export function validOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;

  try {
    const originUrl = new URL(origin);
    const requestUrl = new URL(request.url);
    const forwardedHost = request.headers
      .get("x-forwarded-host")
      ?.split(",", 1)[0]
      ?.trim();
    const requestHost = (
      process.env.WEBSITE_HOSTNAME ??
      forwardedHost ??
      request.headers.get("host") ??
      requestUrl.host
    ).toLowerCase();

    // Azure terminates HTTPS before forwarding requests to the app, so the
    // browser's https origin can differ from request.url's internal scheme.
    // Compare the public host and require HTTPS in production instead.
    return (
      originUrl.host.toLowerCase() === requestHost &&
      (process.env.NODE_ENV !== "production" || originUrl.protocol === "https:")
    );
  } catch {
    return false;
  }
}
export async function readBody(request: Request) {
  try {
    return await request.json();
  } catch {
    return null;
  }
}
