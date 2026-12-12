import { tenantFromHost } from "./tenant";
export async function resolveStore(host: string) {
  const slug = tenantFromHost(host, process.env.BASE_DOMAIN || "localhost");
  if (slug) return slug;
  const hostname = host.toLowerCase().replace(/:\d+$/, "");
  if (!/^[a-z0-9.-]{1,253}$/.test(hostname)) return null;
  try {
    const response = await fetch(
      (process.env.API_URL || "http://127.0.0.1:4000") +
        "/public/resolve?host=" +
        encodeURIComponent(hostname),
      { cache: "no-store", signal: AbortSignal.timeout(5000) },
    );
    if (response.ok) return (await response.json()).slug as string;
  } catch {}
  return null;
}
