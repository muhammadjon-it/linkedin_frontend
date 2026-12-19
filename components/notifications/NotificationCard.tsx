"use client";

// Imports
import Link from "next/link";
import { Bell, MessageCircle, MessageSquare, Repeat2, ThumbsUp, UserPlus } from "lucide-react";
import { formatDate, getImageUrl, getInitials } from "@/components/feed/helpers";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { Notification } from "@/types/notification";

// Text and link for each notification type
function getInfo(item: Notification) {
  const fromId = encodeURIComponent(item.fromUserId);
  const postHref = item.postId ? `/feed#post-${encodeURIComponent(item.postId)}` : "/feed";

  if (item.type === "like") {
    return { text: "liked your post", href: postHref, Icon: ThumbsUp };
  }

  if (item.type === "comment") {
    return { text: "commented on your post", href: postHref, Icon: MessageCircle };
  }

  if (item.type === "repost") {
    return { text: "reposted your post", href: postHref, Icon: Repeat2 };
  }

  if (item.type === "request") {
    return { text: "sent you a connection request", href: "/network#incoming-requests", Icon: UserPlus };
  }

  if (item.type === "accepted") {
    return {
      text: "accepted your connection request",
      href: `/profile/${fromId}`,
      Icon: UserPlus,
    };
  }

  if (item.type === "message") {
    return { text: "sent you a message", href: `/messages?userId=${fromId}`, Icon: MessageSquare };
  }

  return { text: "sent you a notification", href: "/feed", Icon: Bell };
}

interface NotificationCardProps {
  item: Notification;
  sending: boolean;
  onOpen: (item: Notification, href: string, navigate?: boolean) => void;
}

export default function NotificationCard({ item, sending, onOpen }: NotificationCardProps) {
  const info = getInfo(item);
  const Icon = info.Icon;

  const name = item.fromUser
    ? `${item.fromUser.firstName} ${item.fromUser.lastName}`
    : "Someone";

  return (
    <Link
      href={info.href}
      aria-busy={sending}
      onClick={(event) => {
        if (!item.read && (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)) {
          onOpen(item, info.href, false);
        }
      }}
      onAuxClick={(event) => {
        if (event.button === 1 && !item.read) onOpen(item, info.href, false);
      }}
      onNavigate={(event) => {
        if (!item.read) {
          event.preventDefault();
          onOpen(item, info.href);
        }
      }}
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
