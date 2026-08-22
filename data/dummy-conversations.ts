import type { Conversation } from "@/lib/types/chat";

// Placeholder data for the chat UI — no backend/database wiring yet.
export const DUMMY_CONVERSATIONS: Conversation[] = [
  {
    conversationId: "conv-1",
    title: "Plan a trip to Kyoto",
    messages: [
      {
        messageId: "m1",
        role: "human",
        content: "Help me plan a 5-day trip to Kyoto in November.",
        createdAt: "2026-08-18T09:12:00Z",
      },
      {
        messageId: "m2",
        role: "assistant",
        content:
          "Here's a 5-day Kyoto itinerary for November, when the fall foliage is at its peak:\n\nDay 1: Arrival, Fushimi Inari at sunset\nDay 2: Arashiyama bamboo grove, Tenryu-ji\nDay 3: Kinkaku-ji, Ryoan-ji, Nijo Castle\nDay 4: Higashiyama district, Kiyomizu-dera\nDay 5: Nishiki Market, departure",
        createdAt: "2026-08-18T09:12:20Z",
      },
    ],
  },
  {
    conversationId: "conv-2",
    title: "Debug a Python KeyError",
    messages: [
      {
        messageId: "m3",
        role: "human",
        content: "I'm getting a KeyError in my dict comprehension, any idea why?",
        createdAt: "2026-08-19T14:02:00Z",
      },
      {
        messageId: "m4",
        role: "assistant",
        content:
          "A KeyError there usually means you're reading a key before it's written. Can you share the comprehension?",
        createdAt: "2026-08-19T14:02:15Z",
      },
    ],
  },
  {
    conversationId: "conv-3",
    title: "Summarize quarterly report",
    messages: [
      {
        messageId: "m5",
        role: "human",
        content: "Summarize the key takeaways from this quarterly report in 3 bullet points.",
        createdAt: "2026-08-20T11:30:00Z",
      },
      {
        messageId: "m6",
        role: "assistant",
        content:
          "- Revenue grew 12% QoQ, driven mainly by the enterprise segment\n- Customer churn dropped from 4.1% to 3.2%\n- Cloud infra costs rose 18%, flagged as a margin risk for next quarter",
        createdAt: "2026-08-20T11:30:25Z",
      },
    ],
  },
];

export function findDummyConversation(conversationId: string): Conversation | undefined {
  return DUMMY_CONVERSATIONS.find((conversation) => conversation.conversationId === conversationId);
}
