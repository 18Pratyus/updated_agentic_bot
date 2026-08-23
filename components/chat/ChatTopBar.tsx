"use client";

import { LlmProviderSwitcher } from "./LlmProviderSwitcher";

export function ChatTopBar({
  onOpenFeaturesGuide,
}: {
  onOpenFeaturesGuide: () => void;
}) {
  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-border px-4">
      <span className="text-sm font-semibold text-foreground">AgenticBot</span>
      <div className="flex items-center gap-2">
        <LlmProviderSwitcher />

        {/* The Tools panel lists the raw MCP tools the browser server exposes —
            useful while building, but it is engine-room detail for a first-time
            visitor, who needs to know what this thing DOES before what it is
            made of. Kept here, not deleted, so it can come back behind a
            developer setting.

        <button
          type="button"
          onClick={onToggleTools}
          className={`rounded-md border border-border px-2.5 py-1.5 text-xs font-medium transition-colors ${
            isToolsPanelOpen ? "bg-surface-hover text-foreground" : "text-muted hover:bg-surface-hover hover:text-foreground"
          }`}
        >
          Tools
        </button>
        */}

        <button
          type="button"
          onClick={onOpenFeaturesGuide}
          className="flex items-center gap-1.5 rounded-md border border-border px-2.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-surface-hover"
        >
          <span aria-hidden>📖</span>
          Features Guide
        </button>
      </div>
    </header>
  );
}
