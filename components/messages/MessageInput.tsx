"use client";

// Imports
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSendMessage } from "@/hooks/useMessages";
import { getApiError } from "@/lib/axios";
import { messageSchema, type MessageFormValues } from "@/schemas/post.schema";

export default function MessageInput({ userId }: { userId: string }) {
  const sendMutation = useSendMessage(userId);

  // Form
  const { register, handleSubmit, reset } = useForm<MessageFormValues>({
    resolver: zodResolver(messageSchema),
    defaultValues: { text: "" },
  });

  // Send
  function handleSend(values: MessageFormValues) {
    sendMutation.mutate(values.text, {
      onSuccess: () => reset(),
    });
  }

  return (
    <div className="border-t border-border p-3">
      {sendMutation.isError && (
        <p className="mb-2 text-sm text-destructive">{getApiError(sendMutation.error)}</p>
      )}

      <form onSubmit={handleSubmit(handleSend)} className="flex gap-2">
        <Input
          placeholder="Type a message..."
          autoComplete="off"
          {...register("text")}
        />
        <Button type="submit" size="icon" aria-label="Send message" disabled={sendMutation.isPending}>
          <Send className="size-4" />
        </Button>
      </form>
    </div>
  );
}