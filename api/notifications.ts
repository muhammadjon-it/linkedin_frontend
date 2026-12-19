// Imports
import api from "@/lib/axios";
import type { NotificationsResponse } from "@/types/notification";

// Get notifications and unread count
export async function getNotifications(signal?: AbortSignal) {
  const res = await api.get<NotificationsResponse>("/notifications", { signal });
  return res.data;
}

export async function markNotificationAsRead(id: string) {
  await api.put(`/notifications/${encodeURIComponent(id)}/read`);
}

// Mark all as read
export async function markAllAsRead() {
  const res = await api.put<{ message: string; unreadCount: number }>(
    "/notifications/read-all",
  );
  return res.data;
}
