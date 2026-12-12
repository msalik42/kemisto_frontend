const reserved = new Set([
  "www",
  "admin",
  "superadmin",
  "api",
  "app",
  "mail",
  "support",
  "static",
  "assets",
  "localhost",
]);
export function tenantFromHost(host: string, domain: string): string | null {
  if (/[\s/@,]/.test(host)) return null;
  const name = host.toLowerCase().replace(/:\d+$/, "");
  const base = domain.toLowerCase();
  if (!name.endsWith("." + base)) return null;
  const slug = name.slice(0, -base.length - 1);
  return /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(slug) &&
    !reserved.has(slug)
    ? slug
    : null;
}
