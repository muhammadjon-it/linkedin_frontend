"use client";

// Imports
import { useEffect, useRef } from "react";
import { isAxiosError } from "axios";
import { ArrowLeft } from "lucide-react";
import { getImageUrl, getInitials } from "@/components/feed/helpers";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useChatMessages } from "@/hooks/useMessages";
import { getApiError } from "@/lib/axios";
import { useAuthStore } from "@/store/authStore";
import type { ChatUser } from "@/types/message";
import MessageInput from "./MessageInput";

interface ChatBoxProps {
  user: ChatUser;
  onBack: () => void;
}

export default function ChatBox({ user, onBack }: ChatBoxProps) {
  const myId = useAuthStore((state) => state.user?.id);
  const { data: messages, isLoading, isError, error } = useChatMessages(user.id);
  const bottomRef = useRef<HTMLDivElement>(null);
  const status = isAxiosError(error) ? error.response?.status : undefined;
  const accessDenied = status === 401 || status === 403 || status === 404;
  const visibleMessages = accessDenied ? undefined : messages;

  // Scroll to the last message when messages change
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [visibleMessages?.length]);

  return (
    <div className="flex h-full min-h-0 flex-col">
      {/* Chat header */}
      <div className="flex items-center gap-3 border-b border-border p-3">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Back to conversations"
          className="md:hidden"
          onClick={onBack}
        >
          <ArrowLeft className="size-4" />
        </Button>

        <Avatar>
          {user.avatarUrl && <AvatarImage src={getImageUrl(user.avatarUrl)} alt="" />}
          <AvatarFallback className="bg-primary/10 text-primary">
            {getInitials(user.firstName, user.lastName)}
          </AvatarFallback>
        </Avatar>

        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">
            {user.firstName} {user.lastName}
          </p>
          <p className="truncate text-xs text-muted-foreground">{user.headline}</p>
        </div>
      </div>

      {/* Messages */}
      <div className="min-h-0 flex-1 space-y-2 overflow-y-auto p-3">
        {/* Loading */}
        {isLoading && (
          <div className="space-y-2">
            <Skeleton className="h-8 w-1/2" />
            <Skeleton className="ml-auto h-8 w-1/2" />
            <Skeleton className="h-8 w-1/3" />
          </div>
        )}

        {/* Error */}
        {isError && (
          <p role="alert" className="text-sm text-destructive">{getApiError(error)}</p>
        )}

        {/* Empty */}
        {visibleMessages && visibleMessages.length === 0 && (
          <p className="text-center text-sm text-muted-foreground">
            No messages yet. Say hello!
          </p>
        )}

        {/* List: my messages on the right, other on the left */}
        {visibleMessages &&
          visibleMessages.map((message) => {
            const isMine = message.senderId === myId;

            return (
              <div
                key={message.id}
                className={`flex ${isMine ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[80%] rounded-lg px-3 py-2 ${
                    isMine ? "bg-primary text-primary-foreground" : "bg-muted"
                  }`}
                >
                  <p className="text-sm break-words whitespace-pre-wrap">{message.text}</p>
                  <p
                    className={`mt-1 text-[10px] ${
                      isMine ? "text-primary-foreground/70" : "text-muted-foreground"
                    }`}
                  >
                    {new Date(message.createdAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              </div>
            );
          })}

        <div ref={bottomRef} />
      </div>

      {visibleMessages && <MessageInput userId={user.id} />}
    </div>
  );
}
