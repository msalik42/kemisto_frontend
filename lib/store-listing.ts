import { cache } from "react";
import { resolveStore } from "./resolve";
import type { PublicStore } from "./store";
export type StoreListing = {
  store: PublicStore;
  medicines: {
    id: number;
    name: string;
    pack: string;
    inStock: boolean;
    price: string | null;
  }[];
  total: number;
  page: number;
  pageSize: number;
  licences: { id: number; number: string; holder: string; premises: string }[];
  pharmacists: {
    id: number;
    name: string;
    qualification: string;
    registration: string;
    photo: string;
  }[];
};
export type StoreSearch = { q?: string; page?: string };
// React cache is request-scoped. Include host and search so tenants never share a listing.
export const loadStoreListing = cache(
  async (
    host: string,
    q: string,
    page: string,
  ): Promise<{
    status: number;
    data: StoreListing | null;
    unreachable?: boolean;
  }> => {
    const slug = await resolveStore(host);
    if (!slug) return { status: 404, data: null };
    const query = new URLSearchParams({
      q: q.slice(0, 100),
      page: /^\d+$/.test(page) ? page : "1",
    });
    try {
      const response = await fetch(
        (process.env.API_URL || "http://127.0.0.1:4000") +
          "/public/stores/" +
          slug +
          "?" +
          query,
        { cache: "no-store", signal: AbortSignal.timeout(10000) },
      );
      if (!response.ok) return { status: response.status, data: null };
      return { status: 200, data: (await response.json()) as StoreListing };
    } catch {
      return { status: 503, data: null, unreachable: true };
    }
  },
);
