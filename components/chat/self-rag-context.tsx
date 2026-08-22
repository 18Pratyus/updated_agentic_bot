"use client";

import { createContext, useContext } from "react";

/**
 * Lets the Self-RAG button (down in the message input) open the panel (up in
 * ChatShell) without threading a callback through ChatWindow and MessageInput,
 * neither of which has anything to do with the feature.
 *
 * The panel's open state lives in ChatShell on purpose: a build in progress
 * must survive switching conversations, and anything owned by ChatWindow is
 * unmounted when the route changes.
 */
export const SelfRagContext = createContext<{ isOpen: boolean; toggle: () => void }>({
  isOpen: false,
  toggle: () => {},
});

export function useSelfRag() {
  return useContext(SelfRagContext);
}
