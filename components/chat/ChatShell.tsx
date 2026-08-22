"use client";

import { useState } from "react";
import type { Conversation } from "@/lib/types/chat";
import { Sidebar } from "./Sidebar";
import { ChatTopBar } from "./ChatTopBar";
import { McpToolsPanel } from "./McpToolsPanel";
import { SelfRagPanel } from "./SelfRagPanel";
import { SelfRagContext } from "./self-rag-context";

export function ChatShell({
  username,
  conversations,
  children,
}: {
  username: string;
  conversations: Conversation[];
  children: React.ReactNode;
}) {
  const [isToolsPanelOpen, setIsToolsPanelOpen] = useState(false);
  // Lives here rather than in ChatWindow so the panel survives switching
  // conversations — a build in progress must not be unmounted by navigation.
  const [isSelfRagOpen, setIsSelfRagOpen] = useState(false);

  return (
    <SelfRagContext.Provider value={{ isOpen: isSelfRagOpen, toggle: () => setIsSelfRagOpen((prev) => !prev) }}>
      <div className="flex h-dvh w-full">
        <Sidebar username={username} conversations={conversations} />
        <div className="flex min-w-0 flex-1 flex-col">
          <ChatTopBar isToolsPanelOpen={isToolsPanelOpen} onToggleTools={() => setIsToolsPanelOpen((prev) => !prev)} />
          <div className="flex min-h-0 flex-1">
            {children}
            {isSelfRagOpen && <SelfRagPanel onClose={() => setIsSelfRagOpen(false)} />}
            {isToolsPanelOpen && <McpToolsPanel />}
          </div>
        </div>
      </div>
    </SelfRagContext.Provider>
  );
}
