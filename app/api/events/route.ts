import { NextRequest } from "next/server";
import { resolveStore } from "../../../lib/resolve";
export async function POST(request: NextRequest) {
  const slug = await resolveStore(request.headers.get("host") || "");
  if (!slug) return new Response(null, { status: 404 });
  const origin = request.headers.get("origin");
  if (!origin || new URL(origin).host !== request.headers.get("host"))
    return new Response(null, { status: 403 });
  let body;
  try {
    body = await request.json();
  } catch {
    return new Response(null, { status: 400 });
  }
  if (!["visit", "search", "contact"].includes(body?.type))
    return new Response(null, { status: 422 });
  try {
    const response = await fetch(
      (process.env.API_URL || "http://127.0.0.1:4000") +
        "/public/stores/" +
        slug +
        "/events",
      {
        method: "POST",
        headers: { "Content-Type": "application/json", Origin: origin },
        body: JSON.stringify({ type: body.type }),
        signal: AbortSignal.timeout(5000),
      },
    );
    return new Response(null, { status: response.status });
  } catch {
    return new Response(null, { status: 503 });
  }
}
