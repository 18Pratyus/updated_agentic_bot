export type MessageRole = "human" | "assistant";

export type ChatMessage = {
  messageId: string;
  role: MessageRole;
  content: string;
  createdAt: string;
  isEdited?: boolean;
  /**
   * Filenames of screenshots the agent captured while producing this reply,
   * in the order they were taken. Rendered inline by MessageBubble via
   * /api/mcp/screenshots/<filename>. Only ever set on assistant messages.
   */
  screenshots?: string[];
  /**
   * True when this reply was answered from the user's own uploaded documents
   * rather than the model's general knowledge. Badged in the bubble, so a
   * person can always tell which answers were grounded in their material.
   */
  usedKnowledgeBase?: boolean;
  /**
   * True when the assistant asked permission to look at the user's documents
   * but had no access. The switch is highlighted, never flipped automatically —
   * the whole point of asking is that the answer is the user's to give.
   */
  knowledgeBaseAccessRequested?: boolean;
};

export type Conversation = {
  conversationId: string;
  title: string;
  messages: ChatMessage[];
  agentModeDefault?: boolean;
};
