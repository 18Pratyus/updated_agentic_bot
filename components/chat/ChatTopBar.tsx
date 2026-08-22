"use client";

import { LlmProviderSwitcher } from "./LlmProviderSwitcher";

export function ChatTopBar({
  isToolsPanelOpen,
  onToggleTools,
}: {
  isToolsPanelOpen: boolean;
  onToggleTools: () => void;
}) {
  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-border px-4">
      <span className="text-sm font-semibold text-foreground">AgenticBot</span>
      <div className="flex items-center gap-2">
        <LlmProviderSwitcher />
        <button
          type="button"
          onClick={onToggleTools}
          className={`rounded-md border border-border px-2.5 py-1.5 text-xs font-medium transition-colors ${
            isToolsPanelOpen ? "bg-surface-hover text-foreground" : "text-muted hover:bg-surface-hover hover:text-foreground"
          }`}
        >
          Tools
        </button>
      </div>
    </header>
  );
}
