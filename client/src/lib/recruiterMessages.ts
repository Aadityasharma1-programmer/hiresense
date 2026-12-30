export type RecruiterMessageSender = "candidate" | "recruiter";

export type RecruiterMessage = {
  id: string;
  sender: RecruiterMessageSender;
  text: string;
  sentAt: string;
};

export type RecruiterConversation = {
  id: string;
  candidateId: string;
  messages: RecruiterMessage[];
};

export const RECRUITER_MESSAGES_STORAGE_KEY = "hiresense-recruiter-demo-messages";

export const seedRecruiterConversations: RecruiterConversation[] = [
  {
    id: "jordan-lee",
    candidateId: "jordan-lee",
    messages: [
      {
        id: "jordan-message-1",
        sender: "candidate",
        text: "Thanks for the update on my application. I’d be happy to share more about the design system project.",
        sentAt: "Today · 10:42 AM",
      },
      {
        id: "jordan-message-2",
        sender: "recruiter",
        text: "Thanks, Jordan. We’d love to hear how you partnered with engineering on the component library.",
        sentAt: "Today · 10:48 AM",
      },
      {
        id: "jordan-message-3",
        sender: "candidate",
        text: "Absolutely — I can walk through the handoff process and what changed for the product teams.",
        sentAt: "Today · 11:03 AM",
      },
    ],
  },
  {
    id: "miles-chen",
    candidateId: "miles-chen",
    messages: [
      {
        id: "miles-message-1",
        sender: "candidate",
        text: "I’m looking forward to speaking with the team on Thursday. Is there anything I should prepare?",
        sentAt: "Yesterday · 4:16 PM",
      },
      {
        id: "miles-message-2",
        sender: "recruiter",
        text: "A project example showing how you approached accessibility and performance tradeoffs would be useful.",
        sentAt: "Yesterday · 4:31 PM",
      },
    ],
  },
  {
    id: "amara-kim",
    candidateId: "amara-kim",
    messages: [
      {
        id: "amara-message-1",
        sender: "candidate",
        text: "I can share a few more details about the customer discovery work if that would be helpful.",
        sentAt: "Monday · 2:05 PM",
      },
    ],
  },
];

function cloneSeedConversations(): RecruiterConversation[] {
  return seedRecruiterConversations.map((conversation) => ({
    ...conversation,
    messages: conversation.messages.map((message) => ({ ...message })),
  }));
}

function isRecruiterMessage(value: unknown): value is RecruiterMessage {
  if (!value || typeof value !== "object") return false;
  const message = value as Partial<RecruiterMessage>;
  return (
    typeof message.id === "string" &&
    (message.sender === "candidate" || message.sender === "recruiter") &&
    typeof message.text === "string" &&
    typeof message.sentAt === "string"
  );
}

function isRecruiterConversation(value: unknown): value is RecruiterConversation {
  if (!value || typeof value !== "object") return false;
  const conversation = value as Partial<RecruiterConversation>;
  return (
    typeof conversation.id === "string" &&
    typeof conversation.candidateId === "string" &&
    Array.isArray(conversation.messages) &&
    conversation.messages.every(isRecruiterMessage)
  );
}

export function parseRecruiterConversations(serialized: string | null): RecruiterConversation[] {
  if (!serialized) return cloneSeedConversations();
  try {
    const parsed: unknown = JSON.parse(serialized);
    return Array.isArray(parsed) && parsed.every(isRecruiterConversation)
      ? parsed
      : cloneSeedConversations();
  } catch {
    return cloneSeedConversations();
  }
}

export function appendRecruiterMessage(
  conversations: RecruiterConversation[],
  conversationId: string,
  message: RecruiterMessage,
): RecruiterConversation[] {
  if (!message.text.trim()) return conversations;
  return conversations.map((conversation) =>
    conversation.id === conversationId
      ? { ...conversation, messages: [...conversation.messages, { ...message, text: message.text.trim() }] }
      : conversation,
  );
}
