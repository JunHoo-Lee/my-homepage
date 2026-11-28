"use client";

/*
 * Client side of the comments (see app/lib/comments.ts): load a thread, post
 * to it, and remember the nickname in this browser so it is typed once.
 */

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";

export type Anchor = { x: number; y: number; z: number };
export type Comment = { id: string; thread: string; nick: string; text: string; at: number; anchor?: Anchor };

export const NICK_MAX = 24;
export const TEXT_MAX = 280;
const NICK_KEY = "play-nick";
const NONE: Comment[] = [];

const noSubscribe = () => () => {};
/** The nickname used last time in this browser ("" while rendering on the server). */
export const useSavedNick = () => useSyncExternalStore(noSubscribe, savedNick, () => "");

export function savedNick() {
  try {
    return window.localStorage.getItem(NICK_KEY) ?? "";
  } catch {
    return "";
  }
}

function rememberNick(nick: string) {
  try {
    window.localStorage.setItem(NICK_KEY, nick);
  } catch {
    // private window: typed again next time
  }
}

export type Thread = {
  comments: Comment[];
  status: "loading" | "ready" | "error" | "off";
  /** resolves to null on success, or the reason it failed */
  send(draft: { nick: string; text: string; anchor?: Anchor; website?: string }): Promise<string | null>;
  reload(): void;
};

export function useComments(thread: string | null): Thread {
  const [loaded, setLoaded] = useState<{ thread: string | null; comments: Comment[]; status: Thread["status"] }>({ thread: null, comments: [], status: "loading" });
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!thread) return;
    let alive = true;
    fetch(`/api/comments?thread=${encodeURIComponent(thread)}`, { cache: "no-store" })
      .then((response) => response.json() as Promise<{ comments?: Comment[]; off?: boolean; error?: string }>)
      .then((data) => {
        if (alive) setLoaded({ thread, comments: data.comments ?? [], status: data.off ? "off" : data.comments ? "ready" : "error" });
      })
      .catch(() => {
        if (alive) setLoaded({ thread, comments: [], status: "error" });
      });
    return () => {
      alive = false;
    };
  }, [thread, tick]);

  const current = loaded.thread === thread;
  const comments = current ? loaded.comments : NONE;
  const status = current ? loaded.status : "loading";

  const send = useCallback<Thread["send"]>(
    async (draft) => {
      if (!thread) return "No thread.";
      try {
        const response = await fetch("/api/comments", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ thread, ...draft }),
        });
        const data = (await response.json()) as { comment?: Comment; error?: string };
        if (!data.comment) return data.error ?? "Could not post.";
        rememberNick(data.comment.nick);
        const added = data.comment;
        setLoaded((now) => (now.thread === thread ? { ...now, comments: [added, ...now.comments.filter((item) => item.id !== added.id)] } : now));
        return null;
      } catch {
        return "You seem to be offline.";
      }
    },
    [thread],
  );

  const reload = useCallback(() => setTick((n) => n + 1), []);
  return { comments, status, send, reload };
}

export function ago(at: number, now = Date.now()) {
  const s = Math.max(0, Math.round((now - at) / 1000));
  if (s < 60) return "just now";
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.round(h / 24);
  if (d < 30) return `${d} d ago`;
  return new Date(at).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}
