import { redirect } from "next/navigation";
import { randomUUID } from "node:crypto";

export default function ChatIndexPage() {
  // Same behavior as NewChatButton: give every chat session a real
  // conversationId in the URL immediately, so refresh/first-send never lose it.
  redirect(`/chat/${randomUUID()}`);
}
