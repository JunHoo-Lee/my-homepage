/*
 * Comments: short notes with a nickname, no accounts. One list per thread
 * ("explore" for the signs on the voxel island, "dsf:<ruin>" for the ruins of
 * What I Cannot Create, "survivors:<code>" for a shared decision letter).
 *
 * Stored in Redis over the Upstash REST API, which is what Vercel KV is:
 * set KV_REST_API_URL / KV_REST_API_TOKEN (Vercel's Upstash integration adds
 * them) or UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN. Without them,
 * development keeps comments in memory and production reports "off".
 *
 * Server only.
 */

import { createHash, randomUUID } from "node:crypto";

export type Anchor = { x: number; y: number; z: number };

export type Comment = {
  id: string;
  thread: string;
  nick: string;
  text: string;
  /** ms since epoch */
  at: number;
  /** a place in the game world, for comments that live somewhere (signs) */
  anchor?: Anchor;
};

export const LIMITS = { nick: 24, text: 280, perThread: 400, read: 200, postsPerMinute: 4, postsPerDay: 40 } as const;

const THREAD = /^(explore|dsf:[a-z]{2,16}|survivors:[a-z0-9.-]{3,80})$/;
export const validThread = (thread: unknown): thread is string => typeof thread === "string" && THREAD.test(thread);

/** Trims, folds runs of whitespace and drops control and invisible formatting characters. */
const clean = (value: unknown, max: number, multiline: boolean) => {
  if (typeof value !== "string") return "";
  let text = value.normalize("NFC").replace(/[\u0000-\u0009\u000B-\u001F\u007F-\u009F​-‏‪-‮⁠-⁯﻿]/g, "");
  text = multiline ? text.replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n") : text.replace(/\s+/g, " ");
  text = text.trim();
  return Array.from(text).length > max ? "" : text;
};

const anchorOf = (value: unknown): Anchor | undefined => {
  if (!value || typeof value !== "object") return undefined;
  const { x, y, z } = value as Record<string, unknown>;
  const ok = (n: unknown, max: number) => typeof n === "number" && Number.isFinite(n) && n >= 0 && n <= max;
  if (!ok(x, 512) || !ok(y, 256) || !ok(z, 512)) return undefined;
  const round = (n: number) => Math.round(n * 10) / 10;
  return { x: round(x as number), y: round(y as number), z: round(z as number) };
};

export type Draft = { thread: string; nick: string; text: string; anchor?: Anchor };

/** Checks a posted body; returns the draft or the reason it was refused. */
export function parseDraft(body: unknown): Draft | { error: string } {
  if (!body || typeof body !== "object") return { error: "Bad request." };
  const raw = body as Record<string, unknown>;
  if (!validThread(raw.thread)) return { error: "Unknown thread." };
  const nick = clean(raw.nick, LIMITS.nick, false);
  if (!nick) return { error: `A nickname of 1 to ${LIMITS.nick} characters, please.` };
  const text = clean(raw.text, LIMITS.text, true);
  if (!text) return { error: `A message of 1 to ${LIMITS.text} characters, please.` };
  const anchor = anchorOf(raw.anchor);
  if (raw.thread === "explore" && !anchor) return { error: "A sign needs a place." };
  return { thread: raw.thread, nick, text, anchor };
}

// ------------------------------------------------------------ storage

type Store = {
  list(thread: string, count: number): Promise<Comment[]>;
  add(comment: Comment): Promise<void>;
  remove(thread: string, id: string): Promise<boolean>;
  /** counts one more post from this key in this window and returns the total */
  hit(key: string, seconds: number): Promise<number>;
};

const REST_URL = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
const REST_TOKEN = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
const key = (thread: string) => `comments:${thread}`;

async function redis<T>(...command: (string | number)[]): Promise<T> {
  const response = await fetch(REST_URL!, {
    method: "POST",
    headers: { Authorization: `Bearer ${REST_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify(command),
    cache: "no-store",
  });
  const data = (await response.json()) as { result?: T; error?: string };
  if (!response.ok || data.error) throw new Error(`redis ${command[0]}: ${data.error ?? response.status}`);
  return data.result as T;
}

const parse = (raw: string[]) =>
  raw.flatMap((item) => {
    try {
      return [JSON.parse(item) as Comment];
    } catch {
      return [];
    }
  });

const redisStore: Store = {
  list: async (thread, count) => parse(await redis<string[]>("LRANGE", key(thread), 0, count - 1)),
  add: async (comment) => {
    await redis("LPUSH", key(comment.thread), JSON.stringify(comment));
    await redis("LTRIM", key(comment.thread), 0, LIMITS.perThread - 1);
  },
  remove: async (thread, id) => {
    const raw = await redis<string[]>("LRANGE", key(thread), 0, -1);
    const hit = raw.find((item) => item.includes(`"id":"${id}"`));
    return hit ? (await redis<number>("LREM", key(thread), 1, hit)) > 0 : false;
  },
  hit: async (name, seconds) => {
    const count = await redis<number>("INCR", name);
    if (count === 1) await redis("EXPIRE", name, seconds);
    return count;
  },
};

type Memory = { threads: Map<string, Comment[]>; hits: Map<string, { n: number; until: number }> };
const memory = ((globalThis as { __comments?: Memory }).__comments ??= { threads: new Map(), hits: new Map() });

const memoryStore: Store = {
  list: async (thread, count) => (memory.threads.get(thread) ?? []).slice(0, count),
  add: async (comment) => {
    memory.threads.set(comment.thread, [comment, ...(memory.threads.get(comment.thread) ?? [])].slice(0, LIMITS.perThread));
  },
  remove: async (thread, id) => {
    const list: Comment[] = memory.threads.get(thread) ?? [];
    memory.threads.set(
      thread,
      list.filter((item) => item.id !== id),
    );
    return list.some((item) => item.id === id);
  },
  hit: async (name, seconds) => {
    const now = Date.now();
    const entry = memory.hits.get(name);
    const next = entry && entry.until > now ? { n: entry.n + 1, until: entry.until } : { n: 1, until: now + seconds * 1000 };
    memory.hits.set(name, next);
    return next.n;
  },
};

export const store: Store | null = REST_URL && REST_TOKEN ? redisStore : process.env.NODE_ENV !== "production" ? memoryStore : null;

// ------------------------------------------------------------ operations

/** A stable, salted stand-in for the poster's address, so nothing personal is kept. */
export const fingerprint = (ip: string) =>
  createHash("sha256")
    .update(`${process.env.COMMENTS_SALT ?? "junhoo.me/comments"}:${ip}`)
    .digest("hex")
    .slice(0, 16);

export async function allowed(who: string) {
  if (!store) return false;
  const minute = await store.hit(`comments:rate:m:${who}`, 60);
  if (minute > LIMITS.postsPerMinute) return false;
  const day = await store.hit(`comments:rate:d:${who}`, 86400);
  return day <= LIMITS.postsPerDay;
}

export async function post(draft: Draft): Promise<Comment> {
  const comment: Comment = { id: randomUUID().slice(0, 12), at: Date.now(), ...draft };
  await store!.add(comment);
  return comment;
}
