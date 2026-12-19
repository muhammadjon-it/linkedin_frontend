"use client";

// Imports
import { useId } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSendMessage } from "@/hooks/useMessages";
import { getApiError } from "@/lib/axios";
import { messageSchema, type MessageFormValues } from "@/schemas/post.schema";

export default function MessageInput({ userId }: { userId: string }) {
  const inputId = useId();
  const sendMutation = useSendMessage(userId);

  // Form
  const { register, handleSubmit, reset, formState: { errors } } = useForm<MessageFormValues>({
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
        <p role="alert" className="mb-2 text-sm text-destructive">{getApiError(sendMutation.error)}</p>
      )}

      <form onSubmit={handleSubmit(handleSend)} className="flex gap-2" aria-busy={sendMutation.isPending}>
        <Label htmlFor={inputId} className="sr-only">Message</Label>
        <Input
          id={inputId}
          placeholder="Type a message..."
          autoComplete="off"
          aria-invalid={Boolean(errors.text)}
          aria-describedby={errors.text ? inputId + "-error" : undefined}
          {...register("text")}
        />
        <Button type="submit" size="icon" aria-label="Send message" disabled={sendMutation.isPending}>
          <Send className="size-4" />
        </Button>
      </form>
      {errors.text && <p role="alert" id={inputId + "-error"} className="mt-2 text-sm text-destructive">{errors.text.message}</p>}
    </div>
  );
}
