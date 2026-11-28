"use client";

/*
 * A nickname-and-message thread that any game can drop in. It takes its
 * colours and font from the host through CSS variables (see
 * comments.module.css), so it reads as part of each game.
 */

import { useState, type FormEvent } from "react";

import styles from "./comments.module.css";
import { NICK_MAX, TEXT_MAX, ago, useComments, useSavedNick, type Anchor, type Comment, type Thread } from "./comments";

type FormProps = {
  send: Thread["send"];
  placeholder?: string;
  button?: string;
  anchor?: Anchor;
  maxText?: number;
  autoFocus?: boolean;
  onSent?(): void;
};

/** The form alone, for hosts that show the list their own way (the signs on the island). */
export function CommentForm({ send, placeholder = "Leave a message…", button = "Post", anchor, maxText = TEXT_MAX, autoFocus, onSent }: FormProps) {
  const stored = useSavedNick();
  const [typed, setNick] = useState<string | null>(null);
  const nick = typed ?? stored;
  const [text, setText] = useState("");
  const [website, setWebsite] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (busy || !nick.trim() || !text.trim()) return;
    setBusy(true);
    setError(null);
    const failed = await send({ nick, text, anchor, website });
    setBusy(false);
    if (failed) setError(failed);
    else {
      setText("");
      onSent?.();
    }
  };

  // keys typed here must not walk the player or open menus
  const stop = (event: React.KeyboardEvent) => {
    if (event.key !== "Escape") event.stopPropagation();
  };

  return (
    <form className={styles.form} onSubmit={submit} onKeyDown={stop} onKeyUp={stop}>
      <input
        className={styles.nick}
        value={nick}
        onChange={(event) => setNick(event.target.value)}
        maxLength={NICK_MAX}
        placeholder="Nickname"
        aria-label="Nickname"
        autoComplete="nickname"
        required
      />
      <textarea
        className={styles.text}
        value={text}
        onChange={(event) => setText(event.target.value)}
        maxLength={maxText}
        placeholder={placeholder}
        aria-label="Message"
        rows={2}
        autoFocus={autoFocus}
        required
      />
      <input className={styles.trap} value={website} onChange={(event) => setWebsite(event.target.value)} tabIndex={-1} autoComplete="off" aria-hidden="true" name="website" />
      <div className={styles.formFoot}>
        <span className={styles.count}>
          {Array.from(text).length}/{maxText}
        </span>
        {error ? (
          <span className={styles.error} role="alert">
            {error}
          </span>
        ) : null}
        <button type="submit" className={styles.send} disabled={busy || !nick.trim() || !text.trim()}>
          {busy ? "…" : button}
        </button>
      </div>
    </form>
  );
}

export function CommentItem({ comment }: { comment: Comment }) {
  return (
    <li className={styles.item}>
      <p className={styles.meta}>
        <b>{comment.nick}</b>
        <time dateTime={new Date(comment.at).toISOString()}>{ago(comment.at)}</time>
      </p>
      <p className={styles.body}>{comment.text}</p>
    </li>
  );
}

type Props = {
  thread: string;
  title?: string;
  placeholder?: string;
  button?: string;
  empty?: string;
  className?: string;
};

export default function CommentBox({ thread, title = "Comments", placeholder, button, empty = "No messages yet. Be the first.", className }: Props) {
  const { comments, status, send } = useComments(thread);
  if (status === "off") return null;
  return (
    <section className={`${styles.box} ${className ?? ""}`} aria-label={title}>
      <h3 className={styles.title}>
        {title}
        {comments.length ? <span className={styles.n}>{comments.length}</span> : null}
      </h3>
      <CommentForm send={send} placeholder={placeholder} button={button} />
      {status === "loading" ? <p className={styles.quiet}>Loading…</p> : null}
      {status === "error" ? <p className={styles.quiet}>Messages could not be loaded.</p> : null}
      {status === "ready" && !comments.length ? <p className={styles.quiet}>{empty}</p> : null}
      {comments.length ? (
        <ul className={styles.list}>
          {comments.map((comment) => (
            <CommentItem key={comment.id} comment={comment} />
          ))}
        </ul>
      ) : null}
    </section>
  );
}
