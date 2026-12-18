// Imports
import api from "@/lib/axios";
import type { NotificationsResponse } from "@/types/notification";

// Get notifications and unread count
export async function getNotifications() {
  const res = await api.get<NotificationsResponse>("/notifications");
  return res.data;
}

// Mark all as read
export async function markAllAsRead() {
  const res = await api.put<{ message: string; unreadCount: number }>(
    "/notifications/read-all",
  );
  return res.data;
}