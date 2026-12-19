"use client";

// Imports
import { useConversations } from "@/hooks/useMessages";

export default function MessagingBadge() {
  const { data } = useConversations();
  const count = data?.reduce((total, conversation) => total + conversation.unreadCount, 0) ?? 0;
  if (count === 0) return null;

  return (
    <span
      aria-label={count + " unread messages"}
      className="absolute -top-1.5 -right-2.5 grid min-w-4 place-items-center rounded-full bg-destructive px-1 text-[10px] leading-4 font-semibold text-white"
    >
      {count > 99 ? "99+" : count}
    </span>
  );
}
