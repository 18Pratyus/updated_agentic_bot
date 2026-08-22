import type { ChatMessage, Conversation } from "@/lib/types/chat";
import { backendFetch, BackendError } from "./backend-client";

type BackendConversation = {
  conversation_id: string;
  title: string | null;
  agent_mode_default: boolean;
};

type BackendMessage = {
  message_id: string;
  role: "human" | "assistant";
  content: string;
  created_at: string;
  is_edited: boolean;
  screenshots?: string[];
};

export async function listConversations(): Promise<Conversation[]> {
  try {
    const conversations = await backendFetch<BackendConversation[]>("/conversations");
    return conversations.map((c) => ({
      conversationId: c.conversation_id,
      title: c.title ?? "New chat",
      messages: [],
    }));
  } catch {
    return [];
  }
}

export async function getConversationWithMessages(conversationId: string): Promise<Conversation | undefined> {
  try {
    const [conversation, messages] = await Promise.all([
      backendFetch<BackendConversation>(`/conversations/${conversationId}`),
      backendFetch<BackendMessage[]>(`/conversations/${conversationId}/messages`),
    ]);
    return {
      conversationId: conversation.conversation_id,
      title: conversation.title ?? "New chat",
      messages: messages.map(toChatMessage),
      agentModeDefault: conversation.agent_mode_default,
    };
  } catch (error) {
    if (error instanceof BackendError && error.status === 404) return undefined;
    return undefined;
  }
}

function toChatMessage(m: BackendMessage): ChatMessage {
  return {
    messageId: m.message_id,
    role: m.role,
    content: m.content,
    createdAt: m.created_at,
    isEdited: m.is_edited,
    ...(m.screenshots?.length ? { screenshots: m.screenshots } : {}),
  };
}
