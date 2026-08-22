"use client";

import { useEffect, useState } from "react";
import { AgentModeToggle } from "./AgentModeToggle";
import { SelfRagButton } from "./SelfRagButton";
import { KnowledgeBaseToggle } from "./KnowledgeBaseToggle";
import { useSelfRag } from "./self-rag-context";
import { getRagStatus } from "@/lib/apis/rag-client";

export function MessageInput({
  agentMode,
  onAgentModeChange,
  useKnowledgeBase,
  onUseKnowledgeBaseChange,
  isKnowledgeBaseSwitchHighlighted,
  onSend,
  disabled,
}: {
  agentMode: boolean;
  onAgentModeChange: (next: boolean) => void;
  useKnowledgeBase: boolean;
  onUseKnowledgeBaseChange: (next: boolean) => void;
  isKnowledgeBaseSwitchHighlighted: boolean;
  onSend: (text: string) => void;
  disabled: boolean;
}) {
  const [text, setText] = useState("");
  const selfRag = useSelfRag();
  const [ragStatus, setRagStatus] = useState({ hasKnowledgeBase: false, isBuilding: false });

  // Read once on mount, and again whenever the panel closes — that is when
  // a build has most likely just been started or finished.
  useEffect(() => {
    getRagStatus()
      .then((status) =>
        setRagStatus({
          hasKnowledgeBase: status.hasKnowledgeBase,
          isBuilding: status.activeJob !== null,
        })
      )
      .catch(() => {});
  }, [selfRag.isOpen]);

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setText("");
  }

  return (
    <form onSubmit={handleSubmit} className="border-t border-border bg-background p-4">
      <div className="mx-auto flex max-w-3xl flex-col gap-2 rounded-2xl border border-border bg-background p-2 shadow-sm">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSubmit(e);
            }
          }}
          placeholder="Message AgenticBot…"
          rows={2}
          className="resize-none bg-transparent px-2 py-1 text-sm text-foreground outline-none placeholder:text-muted"
        />
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <AgentModeToggle isOn={agentMode} onChange={onAgentModeChange} />
            <SelfRagButton
              onClick={selfRag.toggle}
              hasKnowledgeBase={ragStatus.hasKnowledgeBase}
              isBuilding={ragStatus.isBuilding}
            />
            {/* Only meaningful once there is something to search — until then
                the switch would be a control over nothing. */}
            {ragStatus.hasKnowledgeBase && (
              <KnowledgeBaseToggle
                isOn={useKnowledgeBase}
                onChange={onUseKnowledgeBaseChange}
                isHighlighted={isKnowledgeBaseSwitchHighlighted}
              />
            )}
          </div>
          <button
            type="submit"
            disabled={disabled || !text.trim()}
            className="rounded-lg bg-accent px-3.5 py-1.5 text-sm font-medium text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-40"
          >
            Send
          </button>
        </div>
      </div>
    </form>
  );
}
