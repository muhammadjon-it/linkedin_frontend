"use client";

// Imports
import { useState } from "react";
import { MessageSquare } from "lucide-react";
import { Card } from "@/components/ui/card";
import ChatBox from "@/components/messages/ChatBox";
import ConversationList from "@/components/messages/ConversationList";
import { useConversations } from "@/hooks/useMessages";

export default function MessagesPage() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const { data: conversations, isLoading, isError, error } = useConversations();

  // Find selected user from conversations
  const selected = conversations?.find((item) => item.user.id === selectedId);

  return (
    <main className="mx-auto max-w-6xl px-4 py-6">
      <Card className="grid h-[70vh] min-h-[28rem] overflow-hidden p-0 md:grid-cols-[20rem_minmax(0,1fr)]">
        {/* Conversation list (on small screens hidden when a chat is open) */}
        <div className={`${selected ? "hidden md:block" : ""} min-h-0 border-r border-border`}>
          <ConversationList
            conversations={conversations}
            isLoading={isLoading}
            isError={isError}
            error={error}
            selectedId={selectedId}
            onSelect={setSelectedId}
          />
        </div>

        {/* Chat (on small screens hidden when nothing is selected) */}
        <div className={`${selected ? "" : "hidden md:flex"} min-h-0`}>
          {selected ? (
            <ChatBox
              key={selected.user.id}
              user={selected.user}
              onBack={() => setSelectedId(null)}
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-muted-foreground">
              <MessageSquare className="size-8" />
              <p className="text-sm">Select a conversation</p>
            </div>
          )}
        </div>
      </Card>
    </main>
  );
}