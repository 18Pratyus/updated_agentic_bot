"use client";

import type { ChatMessage } from "@/lib/types/chat";

type SendMessageResult = {
  humanMessage: ChatMessage;
  assistantMessage: ChatMessage;
};

type EditMessageResult = {
  editedMessage: ChatMessage;
  assistantMessage: ChatMessage;
};

function toChatMessage(
  raw: {
    message_id: string;
    role: "human" | "assistant";
    content: string;
    created_at: string;
    is_edited?: boolean;
  },
  screenshots?: string[],
  usedKnowledgeBase?: boolean,
  knowledgeBaseAccessRequested?: boolean
): ChatMessage {
  return {
    messageId: raw.message_id,
    role: raw.role,
    content: raw.content,
    createdAt: raw.created_at,
    isEdited: raw.is_edited,
    // Screenshots arrive as a TOP-LEVEL field on the response, not on the
    // message: tool calls run before the assistant message exists, so the
    // backend logs them against the human message that triggered them. They
    // are attached to the assistant reply here because that is the bubble the
    // user reads as the answer.
    ...(screenshots?.length ? { screenshots } : {}),
    ...(usedKnowledgeBase ? { usedKnowledgeBase: true } : {}),
    ...(knowledgeBaseAccessRequested ? { knowledgeBaseAccessRequested: true } : {}),
  };
}

/**
 * Point 6 (time travel): the backend branches the conversation at this
 * message and hard-deletes everything that followed, then regenerates.
 * Callers must therefore drop all messages after this one from the UI.
 */
export async function editMessage(messageId: string, content: string): Promise<EditMessageResult> {
  const response = await fetch(`/api/chat/messages/${messageId}/edit`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content }),
  });

  const body = await response.json();
  if (!response.ok) {
    throw new Error(body.error ?? "Failed to edit message");
  }

  return {
    editedMessage: toChatMessage(body.edited_message),
    assistantMessage: toChatMessage(body.assistant_message),
  };
}

export async function sendMessage(
  conversationId: string,
  content: string,
  agentModeEnabled: boolean,
  /** The Self-RAG switch for this message. undefined = let the phrasing decide. */
  useRag?: boolean
): Promise<SendMessageResult> {
  const response = await fetch("/api/chat/send", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ conversationId, content, agentModeEnabled, useRag }),
  });

  const body = await response.json();
  if (!response.ok) {
    throw new Error(body.error ?? "Failed to send message");
  }

  return {
    humanMessage: toChatMessage(body.human_message),
    assistantMessage: toChatMessage(
      body.assistant_message,
      body.screenshots,
      body.used_knowledge_base,
      body.knowledge_base_access_requested
    ),
  };
}
