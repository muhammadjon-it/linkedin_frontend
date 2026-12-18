"use client";

// Imports
import Link from "next/link";
import { Bell, MessageCircle, ThumbsUp, UserPlus } from "lucide-react";
import { formatDate, getImageUrl, getInitials } from "@/components/feed/helpers";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { Notification } from "@/types/notification";

// Text and link for each notification type
function getInfo(item: Notification) {
  const fromId = encodeURIComponent(item.fromUserId);

  if (item.type === "like") {
    return { text: "liked your post", href: "/feed", Icon: ThumbsUp };
  }

  if (item.type === "comment") {
    return { text: "commented on your post", href: "/feed", Icon: MessageCircle };
  }

  if (item.type === "request") {
    return { text: "sent you a connection request", href: "/network", Icon: UserPlus };
  }

  if (item.type === "accepted") {
    return {
      text: "accepted your connection request",
      href: `/profile/${fromId}`,
      Icon: UserPlus,
    };
  }

  return { text: "sent you a notification", href: "/feed", Icon: Bell };
}

export default function NotificationCard({ item }: { item: Notification }) {
  const info = getInfo(item);
  const Icon = info.Icon;

  const name = item.fromUser
    ? `${item.fromUser.firstName} ${item.fromUser.lastName}`
    : "Someone";

  return (
    <Link
      href={info.href}
      className={`flex items-center gap-3 border-b border-border p-3 last:border-b-0 hover:bg-muted ${
        item.read ? "" : "bg-primary/5"
      }`}
    >
      <Avatar>
        {item.fromUser?.avatarUrl && (
          <AvatarImage src={getImageUrl(item.fromUser.avatarUrl)} alt="" />
        )}
        <AvatarFallback className="bg-primary/10 text-primary">
          {item.fromUser
            ? getInitials(item.fromUser.firstName, item.fromUser.lastName)
            : "?"}
        </AvatarFallback>
      </Avatar>

      <div className="min-w-0 flex-1">
        <p className="text-sm break-words">
          <span className="font-semibold">{name}</span> {info.text}
        </p>
        <p className="text-xs text-muted-foreground">{formatDate(item.createdAt)}</p>
      </div>

      <Icon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />

      {/* Blue dot for unread */}
      {!item.read && (
        <span
          aria-label="Unread"
          className="size-2.5 shrink-0 rounded-full bg-primary"
        />
      )}
    </Link>
  );
}