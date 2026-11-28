/*
 * GET    /api/comments?thread=<id>          newest first
 * POST   /api/comments  {thread, nick, text, anchor?, website?}
 * DELETE /api/comments?thread=<id>&id=<id>  with "Authorization: Bearer <COMMENTS_ADMIN_TOKEN>"
 */

import { LIMITS, allowed, fingerprint, parseDraft, post, store, validThread } from "../../lib/comments";

export const dynamic = "force-dynamic";

const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
const OFF = { error: "Comments are not switched on yet." };

export async function GET(request: Request) {
  const thread = new URL(request.url).searchParams.get("thread");
  if (!validThread(thread)) return json({ error: "Unknown thread." }, 400);
  if (!store) return json({ comments: [], off: true });
  try {
    return json({ comments: await store.list(thread, LIMITS.read) });
  } catch (error) {
    console.error(error);
    return json({ error: "Could not load comments." }, 502);
  }
}

export async function POST(request: Request) {
  if (!store) return json(OFF, 503);
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Bad request." }, 400);
  }
  // a field people never see: only form-filling bots put something in it
  if (body && typeof body === "object" && (body as { website?: unknown }).website) return json({ error: "Bad request." }, 400);
  const draft = parseDraft(body);
  if ("error" in draft) return json(draft, 400);
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "local";
  try {
    if (!(await allowed(fingerprint(ip)))) return json({ error: "That is a lot of messages. Try again in a minute." }, 429);
    return json({ comment: await post(draft) }, 201);
  } catch (error) {
    console.error(error);
    return json({ error: "Could not save the message." }, 502);
  }
}

export async function DELETE(request: Request) {
  const admin = process.env.COMMENTS_ADMIN_TOKEN;
  if (!store || !admin || request.headers.get("authorization") !== `Bearer ${admin}`) return json({ error: "Not allowed." }, 403);
  const params = new URL(request.url).searchParams;
  const thread = params.get("thread");
  const id = params.get("id");
  if (!validThread(thread) || !id || !/^[0-9a-f-]{8,40}$/.test(id)) return json({ error: "Bad request." }, 400);
  return json({ removed: await store.remove(thread, id) });
}
