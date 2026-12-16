
import { auth } from "@/lib/auth";
import { toNextJsHandler } from "better-auth/next-js";

const handler = toNextJsHandler(auth);

// Defense in depth: the public BetterAuth update-user endpoint must never
// change role/plan. Strip those fields before BetterAuth sees the request;
// role/plan only change via trusted Express code or backend scripts.
async function sanitizeUpdateUser(req) {
  try {
    const url = new URL(req.url);
    if (!url.pathname.endsWith("/update-user") || req.method !== "POST") return req;
    const body = await req.clone().json().catch(() => null);
    if (!body || typeof body !== "object" || (!("role" in body) && !("plan" in body))) return req;
    delete body.role;
    delete body.plan;
    const headers = new Headers(req.headers);
    headers.delete("content-length");
    return new Request(req.url, { method: "POST", headers, body: JSON.stringify(body) });
  } catch {
    return req;
  }
}

export async function POST(req) {
  return handler.POST(await sanitizeUpdateUser(req));
}

export const GET = handler.GET;
