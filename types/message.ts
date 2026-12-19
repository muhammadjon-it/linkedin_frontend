// Types
export interface ChatUser {
  id: string;
  firstName: string;
  lastName: string;
  headline: string;
  avatarUrl: string;
}

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  text: string;
  read: boolean;
  createdAt: string;
}

export interface Conversation {
  conversationId: string;
  user: ChatUser;
  lastMessage: Message | null;
  unreadCount: number;
}
export interface MessagesResponse {
  messages: Message[];
  readChanged: boolean;
  warning?: string;
}
