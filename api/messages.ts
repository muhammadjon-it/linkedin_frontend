// Imports
import api from "@/lib/axios";
import type { Conversation, Message, MessagesResponse } from "@/types/message";

// Conversations
export async function getConversations(signal?: AbortSignal) {
  const res = await api.get<{ conversations: Conversation[] }>("/conversations", { signal });
  return res.data.conversations;
}

// Messages
export async function getMessages(userId: string, markRead: boolean, signal?: AbortSignal) {
  const res = await api.get<MessagesResponse>(
    "/conversations/" + encodeURIComponent(userId) + "/messages",
    { params: { read: markRead ? "1" : "0" }, signal },
  );
  return res.data;
}

// Send
export async function sendMessage(userId: string, text: string) {
  const res = await api.post<{ message: Message }>(
    "/conversations/" + encodeURIComponent(userId) + "/messages",
    { text },
  );
  return res.data.message;
}
