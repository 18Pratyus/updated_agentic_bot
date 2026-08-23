"use client";

/**
 * A short hello on the first screen after signing in.
 *
 * Its real job is the button at the bottom: someone arriving at an empty chat
 * box has no way of knowing this assistant can drive a browser or read their
 * documents, and will type "hello" and leave. This is the one moment their
 * attention is not yet on something else.
 *
 * Shown once per sign-in, not once ever — a returning user still gets the
 * pointer to the guide, but moving between conversations does not re-open it.
 */

import { useEffect, useState } from "react";

const SEEN_KEY = "agentbot:welcome-seen";

export function WelcomeModal({
  username,
  onOpenFeaturesGuide,
}: {
  username: string;
  onOpenFeaturesGuide: () => void;
}) {
  // Starts closed and opens from an effect: sessionStorage does not exist
  // during the server render, and reading it while rendering would make the
  // server and client disagree about what to show.
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(SEEN_KEY)) return;
      sessionStorage.setItem(SEEN_KEY, "1");
      setIsOpen(true);
    } catch {
      // Private browsing and blocked storage both throw here. Skipping the
      // greeting is the right failure: showing it on every navigation instead
      // would be worse than not showing it at all.
    }
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setIsOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Welcome, ${username}`}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) setIsOpen(false);
      }}
    >
      <div className="w-full max-w-sm rounded-2xl border border-border bg-background p-6 text-center shadow-2xl">
        <span aria-hidden className="text-3xl">
          👋
        </span>

        <h2 className="mt-3 text-lg font-semibold text-foreground">Welcome, {username}</h2>

        <p className="mt-2 text-sm leading-relaxed text-muted">
          I&apos;m Gitanova Agent. Beyond answering questions, I can browse the web for you and
          learn from your own documents.
        </p>

        <div className="mt-5 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => {
              setIsOpen(false);
              onOpenFeaturesGuide();
            }}
            className="rounded-lg bg-foreground px-4 py-2.5 text-sm font-medium text-background transition-opacity hover:opacity-90"
          >
            Show me what you can do
          </button>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="rounded-lg px-4 py-2 text-sm text-muted transition-colors hover:bg-surface-hover hover:text-foreground"
          >
            Start chatting
          </button>
        </div>
      </div>
    </div>
  );
}
