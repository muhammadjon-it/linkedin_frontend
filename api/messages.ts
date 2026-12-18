// Imports
import api from "@/lib/axios";
import type { Conversation, Message } from "@/types/message";

// Get conversations
export async function getConversations() {
  const res = await api.get<{ conversations: Conversation[] }>("/conversations");
  return res.data.conversations;
}

// Get messages of one chat
export async function getMessages(userId: string) {
  const res = await api.get<{ messages: Message[] }>(
    `/conversations/${encodeURIComponent(userId)}/messages`,
  );
  return res.data.messages;
}

// Send message
export async function sendMessage(userId: string, text: string) {
  const res = await api.post<{ message: Message }>(
    `/conversations/${encodeURIComponent(userId)}/messages`,
    { text },
  );
  return res.data.message;
}