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
  // Browsers send Origin on cross-site mutations; when it is missing, fall back
  // to Fetch Metadata and reject anything a browser marks as cross-site.
  if (!origin) return request.headers.get("sec-fetch-site") !== "cross-site";

  try {
    const originUrl = new URL(origin);
    const requestUrl = new URL(request.url);
    const forwardedHost = request.headers
      .get("x-forwarded-host")
      ?.split(",")
      .map((host) => host.trim());
    const allowedHosts = [
      process.env.WEBSITE_HOSTNAME,
      ...(forwardedHost ?? []),
      request.headers.get("host"),
      requestUrl.host,
    ]
      .filter((host): host is string => Boolean(host))
      .map((host) => {
        try {
          return new URL(`${originUrl.protocol}//${host}`).host.toLowerCase();
        } catch {
          return "";
        }
      });

    // Azure terminates HTTPS before forwarding requests to the app, so the
    // browser's https origin can differ from request.url's internal scheme.
    // Compare the public host and require HTTPS in production instead.
    return (
      allowedHosts.includes(originUrl.host.toLowerCase()) &&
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
