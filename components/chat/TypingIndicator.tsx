"use client";

/**
 * What the user watches while the assistant is working.
 *
 * Three dots would be enough for a normal reply, which lands in a second or
 * two. It is not enough for this assistant: a browser task opens a real
 * Chromium, loads pages and runs vision over each screen, and can legitimately
 * take a minute or more. Silence that long reads as "it has frozen", and the
 * user reloads the page mid-task.
 *
 * So the label escalates with elapsed time. It never invents detail about what
 * is happening — it only acknowledges, honestly, that a long thing is still
 * running.
 */

import { useEffect, useState } from "react";

const STAGES = [
  { after: 0, label: "Gitanova Agent is typing" },
  { after: 8, label: "Still working on it" },
  { after: 25, label: "This one is taking a while — hang tight" },
  { after: 60, label: "Long task in progress, still going" },
];

export function TypingIndicator({ agentMode }: { agentMode: boolean }) {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setSeconds((prev) => prev + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  // Last stage whose threshold has passed.
  const stage = STAGES.reduce((current, next) => (seconds >= next.after ? next : current));

  return (
    <div className="flex items-center gap-2.5 self-start rounded-2xl bg-surface-hover px-4 py-3">
      <span className="flex items-center gap-1" aria-hidden>
        {[0, 1, 2].map((index) => (
          <span
            key={index}
            className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted"
            // Staggered so they travel as a wave rather than pulsing together.
            style={{ animationDelay: `${index * 0.15}s`, animationDuration: "1s" }}
          />
        ))}
      </span>

      {/* aria-live so a screen reader announces the change of stage, rather
          than the user being left with no signal at all. */}
      <span className="text-xs text-muted" aria-live="polite">
        {stage.label}
        {/* Agent mode is the case that runs long, so name it — "browsing" tells
            the user why the wait is different from a normal reply. */}
        {agentMode && seconds >= 8 && " · browsing"}
      </span>
    </div>
  );
}
