"use client";

// Imports
import { useNotifications } from "@/hooks/useNotifications";

export default function NotificationBadge() {
  const { data } = useNotifications();
  const count = data?.unreadCount ?? 0;

  // Nothing to show
  if (count === 0) {
    return null;
  }

  return (
    <span
      aria-label={`${count} unread notifications`}
      className="absolute -top-1.5 -right-2.5 grid min-w-4 place-items-center rounded-full bg-destructive px-1 text-[10px] leading-4 font-semibold text-white"
    >
      {count > 99 ? "99+" : count}
    </span>
  );
}