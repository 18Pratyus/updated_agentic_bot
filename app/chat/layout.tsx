import { getCurrentUser } from "@/lib/business-logic/auth/get-current-user";
import { listConversations } from "@/lib/apis/conversations";
import { ChatShell } from "@/components/chat/ChatShell";

export default async function ChatLayout({ children }: { children: React.ReactNode }) {
  // proxy.ts already guarantees an authenticated session for every /chat/* route.
  const user = await getCurrentUser();
  const username = user?.username ?? "Guest";
  const conversations = await listConversations();

  return (
    <ChatShell username={username} conversations={conversations}>
      {children}
    </ChatShell>
  );
}
