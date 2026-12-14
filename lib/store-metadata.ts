import type { Metadata } from "next";
import type { PublicStore } from "./store";
export function storeMetadata(
  store?: Pick<PublicStore, "name" | "description" | "logo"> | null,
): Metadata {
  const name = store?.name.trim() || "Pharmacy website";
  const logo = store?.logo?.trim();
  const description =
    store?.description?.trim() ||
    (store
      ? `Medicine availability, opening hours and contact details for ${name}.`
      : "Medicine availability and pharmacy information.");
  return {
    title: { absolute: name },
    description,
    icons: {
      icon: logo || "/icon.svg",
      shortcut: logo || "/favicon.ico",
      apple: logo || "/apple-touch-icon.png",
    },
    openGraph: { title: name, description },
  };
}
