"use client";

// Imports
import { getImageUrl, getInitials } from "@/components/feed/helpers";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { getApiError } from "@/lib/axios";
import type { Conversation } from "@/types/message";

interface ConversationListProps {
  conversations: Conversation[] | undefined;
  isLoading: boolean;
  isError: boolean;
  error: unknown;
  selectedId: string | null;
  onSelect: (userId: string) => void;
}

export default function ConversationList({
  conversations,
  isLoading,
  isError,
  error,
  selectedId,
  onSelect,
}: ConversationListProps) {
  return (
    <div className="flex h-full min-h-0 flex-col">
      <h1 className="border-b border-border p-3 text-base font-semibold">Messaging</h1>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {/* Loading */}
        {isLoading && (
          <div className="space-y-2 p-3">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        )}

        {/* Error */}
        {isError && (
          <p className="p-3 text-sm text-destructive">{getApiError(error)}</p>
        )}

        {/* Empty */}
        {conversations && conversations.length === 0 && (
          <p className="p-3 text-sm text-muted-foreground">
            No conversations yet. You can message only your connections.
          </p>
        )}

        {/* List */}
        {conversations &&
          conversations.map((item) => (
            <button
              key={item.user.id}
              type="button"
              onClick={() => onSelect(item.user.id)}
              className={`flex w-full items-center gap-3 p-3 text-left hover:bg-muted ${
                selectedId === item.user.id ? "bg-muted" : ""
              }`}
            >
              <Avatar>
                {item.user.avatarUrl && (
                  <AvatarImage src={getImageUrl(item.user.avatarUrl)} alt="" />
                )}
                <AvatarFallback className="bg-primary/10 text-primary">
                  {getInitials(item.user.firstName, item.user.lastName)}
                </AvatarFallback>
              </Avatar>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">
                  {item.user.firstName} {item.user.lastName}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {item.lastMessage ? item.lastMessage.text : "No messages yet"}
                </p>
              </div>

              {item.unreadCount > 0 && (
                <Badge aria-label={item.unreadCount + " unread messages"}>
                  {item.unreadCount > 99 ? "99+" : item.unreadCount}
                </Badge>
              )}
            </button>
          ))}
      </div>
    </div>
  );
}