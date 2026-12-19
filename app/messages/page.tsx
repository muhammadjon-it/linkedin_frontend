
"use client";

// Imports
import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import ChatBox from "@/components/messages/ChatBox";
import ConversationList from "@/components/messages/ConversationList";
import { useConversations } from "@/hooks/useMessages";

function MessagesContent() {
  const router = useRouter();
  const params = useSearchParams();
  const ids = params.getAll("userId");
  const selectedId = ids.length === 1 ? ids[0] : null;

  const {
    data: conversations,
    isLoading,
    isError,
    error,
  } = useConversations(false);

  // Selection
  const selected = conversations?.find(
    (item) => item.user.id === selectedId,
  );

  const unavailable =
    ids.length > 0 && conversations !== undefined && !selected;

  function selectConversation(userId: string | null) {
    const href = userId
      ? `/messages?${new URLSearchParams({ userId })}`
      : "/messages";

    router.replace(href, { scroll: false });
  }

  return (
    <div className="fixed inset-x-0 bottom-0 top-[64px] flex min-h-0 flex-col overflow-hidden bg-white">
      {unavailable && (
        <div className="flex shrink-0 flex-wrap items-center gap-2 border-b border-border p-3">
          <p role="alert" className="text-sm text-muted-foreground">
            This conversation is unavailable.
          </p>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => selectConversation(null)}
          >
            Back to conversations
          </Button>
        </div>
      )}

      <Card className="grid min-h-0 flex-1 grid-rows-[minmax(0,1fr)] gap-0 overflow-hidden rounded-none border-0 p-0 shadow-none md:grid-cols-[20rem_minmax(0,1fr)]">
        {/* Conversations */}
        <div
          className={`${selected ? "hidden md:block" : ""
            } min-h-0 overflow-hidden border-r border-border`}
        >
          <ConversationList
            conversations={conversations}
            isLoading={isLoading}
            isError={isError}
            error={error}
            selectedId={selectedId}
            onSelect={selectConversation}
          />
        </div>

        {/* Chat */}
        <div
          className={`${selected ? "flex" : "hidden md:flex"
            } min-h-0 min-w-0 flex-col overflow-hidden`}
        >
          {selected ? (
            <ChatBox
              key={selected.user.id}
              user={selected.user}
              onBack={() => selectConversation(null)}
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-muted-foreground">
              <MessageSquare className="size-8" />
              <p className="text-sm">Select a conversation</p>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}

export default function MessagesPage() {
  return (
    <Suspense
      fallback={
        <p role="status" className="p-6 text-sm text-muted-foreground">
          Loading messages…
        </p>
      }
    >
      <MessagesContent />
    </Suspense>
  );
}
