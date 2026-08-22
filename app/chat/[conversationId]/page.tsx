import { getConversationWithMessages } from "@/lib/apis/conversations";
import { ChatWindow } from "@/components/chat/ChatWindow";

export default async function ConversationPage({
  params,
}: {
  params: Promise<{ conversationId: string }>;
}) {
  const { conversationId } = await params;
  // Not created server-side yet (e.g. a freshly clicked "New chat") → empty conversation.
  const conversation = await getConversationWithMessages(conversationId);

  return <ChatWindow conversationId={conversationId} initialConversation={conversation} />;
}
