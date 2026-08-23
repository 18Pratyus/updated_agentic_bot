"use client";

import { useState } from "react";
import type { ChatMessage, Conversation } from "@/lib/types/chat";
import { editMessage, sendMessage } from "@/lib/apis/chat-client";
import { MessageBubble } from "./MessageBubble";
import { MessageInput } from "./MessageInput";
import { TypingIndicator } from "./TypingIndicator";
import { LiveBrowserView } from "./LiveBrowserView";
import { ContextUsageIndicator } from "./ContextUsageIndicator";

export function ChatWindow({
  conversationId,
  initialConversation,
}: {
  conversationId: string;
  initialConversation?: Conversation;
}) {
  const [messages, setMessages] = useState<ChatMessage[]>(initialConversation?.messages ?? []);
  const [agentMode, setAgentMode] = useState(initialConversation?.agentModeDefault ?? false);
  const [isReplying, setIsReplying] = useState(false);
  // The knowledge-base switch. Starts off: a user who has documents still
  // asked a general question most of the time, and the assistant can be
  // asked for them in words whenever it matters.
  const [useKnowledgeBase, setUseKnowledgeBase] = useState(false);
  // Set when the assistant has just asked for access, cleared as soon as the
  // user responds either way.
  const [isSwitchHighlighted, setIsSwitchHighlighted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const conversationExists = messages.length > 0;

  function handleAgentModeChange(next: boolean) {
    setAgentMode(next);
    // Nothing to persist yet for a brand-new chat — it's sent per-message
    // regardless, and there's no conversation row until the first send.
    if (!conversationExists) return;
    fetch(`/api/conversations/${conversationId}/agent-mode`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ enabled: next }),
    }).catch(() => {});
  }

  async function handleSend(text: string) {
    const optimisticHuman: ChatMessage = {
      messageId: crypto.randomUUID(),
      role: "human",
      content: text,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, optimisticHuman]);
    setIsReplying(true);
    setError(null);

    try {
      const result = await sendMessage(conversationId, text, agentMode, useKnowledgeBase);
      setMessages((prev) => [...prev.slice(0, -1), result.humanMessage, result.assistantMessage]);

      // The assistant asked to look at their documents and could not. Draw
      // attention to the switch — but never flip it here. It is the user's
      // answer to give, and granting access on their behalf would make the
      // question the assistant just asked meaningless.
      setIsSwitchHighlighted(Boolean(result.assistantMessage.knowledgeBaseAccessRequested));
    } catch (err) {
      // Drop the optimistic bubble — the message never landed, so leaving it
      // would show the user a message the backend has no record of.
      setMessages((prev) => prev.slice(0, -1));
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setIsReplying(false);
    }
  }

  async function handleEdit(messageId: string, newContent: string) {
    const editIndex = messages.findIndex((m) => m.messageId === messageId);
    if (editIndex === -1) return;

    const previousMessages = messages;
    // The backend hard-deletes every descendant of the edited message
    // (point 6), so the UI has to drop them too — keeping them would show
    // replies to a question that no longer exists.
    setMessages(messages.slice(0, editIndex));
    setIsReplying(true);
    setError(null);

    try {
      const result = await editMessage(messageId, newContent);
      setMessages((prev) => [...prev, result.editedMessage, result.assistantMessage]);
    } catch (err) {
      setMessages(previousMessages);
      setError(err instanceof Error ? err.message : "Failed to edit message");
    } finally {
      setIsReplying(false);
    }
  }

  return (
    <div className="flex h-full flex-1 flex-col">
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto flex max-w-3xl flex-col gap-4 px-4 py-6">
          {messages.length === 0 && (
            <p className="mx-auto mt-24 text-sm text-muted">Start the conversation below.</p>
          )}
          {messages.map((message) => (
            <MessageBubble
              key={message.messageId}
              message={message}
              onEdit={handleEdit}
              disabled={isReplying}
            />
          ))}
          {isReplying && <TypingIndicator agentMode={agentMode} />}
          {/* Only in agent mode: a plain chat reply never opens a browser, so
              polling for one would be requests that can only ever return 204. */}
          {isReplying && agentMode && <LiveBrowserView />}
          {error && <p className="text-sm text-red-500">{error}</p>}
        </div>
      </div>
      <div className="mx-auto flex w-full max-w-3xl justify-end px-4">
        {conversationExists && (
          <ContextUsageIndicator conversationId={conversationId} refreshKey={messages.length} />
        )}
      </div>
      <MessageInput
        agentMode={agentMode}
        onAgentModeChange={handleAgentModeChange}
        useKnowledgeBase={useKnowledgeBase}
        onUseKnowledgeBaseChange={(next) => {
          setUseKnowledgeBase(next);
          setIsSwitchHighlighted(false);
        }}
        isKnowledgeBaseSwitchHighlighted={isSwitchHighlighted}
        onSend={handleSend}
        disabled={isReplying}
      />
    </div>
  );
}
