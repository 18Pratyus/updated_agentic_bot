"use client";

import { useState } from "react";
import type { Conversation } from "@/lib/types/chat";
import { Sidebar } from "./Sidebar";
import { ChatTopBar } from "./ChatTopBar";
import { FeaturesGuide } from "./FeaturesGuide";
import { SelfRagPanel } from "./SelfRagPanel";
import { WelcomeModal } from "./WelcomeModal";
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
  const [isFeaturesGuideOpen, setIsFeaturesGuideOpen] = useState(false);
  // Lives here rather than in ChatWindow so the panel survives switching
  // conversations — a build in progress must not be unmounted by navigation.
  const [isSelfRagOpen, setIsSelfRagOpen] = useState(false);

  return (
    <SelfRagContext.Provider value={{ isOpen: isSelfRagOpen, toggle: () => setIsSelfRagOpen((prev) => !prev) }}>
      <div className="flex h-dvh w-full">
        <Sidebar username={username} conversations={conversations} />
        <div className="flex min-w-0 flex-1 flex-col">
          <ChatTopBar onOpenFeaturesGuide={() => setIsFeaturesGuideOpen(true)} />
          <div className="flex min-h-0 flex-1">
            {children}
            {isSelfRagOpen && <SelfRagPanel onClose={() => setIsSelfRagOpen(false)} />}
          </div>
        </div>
      </div>

      <WelcomeModal username={username} onOpenFeaturesGuide={() => setIsFeaturesGuideOpen(true)} />

      {isFeaturesGuideOpen && <FeaturesGuide onClose={() => setIsFeaturesGuideOpen(false)} />}
    </SelfRagContext.Provider>
  );
}
