// Types
export type NotificationType = "like" | "comment" | "request" | "accepted" | "message" | "repost";

export interface NotificationUser {
  id: string;
  firstName: string;
  lastName: string;
  headline: string;
  avatarUrl: string;
}

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  fromUserId: string;
  postId?: string;
  messageId?: string;
  conversationId?: string;
  read: boolean;
  createdAt: string;
  fromUser: NotificationUser | null;
}

export interface NotificationsResponse {
  notifications: Notification[];
  unreadCount: number;
}
