"use client";

// Imports
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useAddComment, useComments } from "@/hooks/usePosts";
import { getApiError } from "@/lib/axios";
import { commentSchema, type CommentFormValues } from "@/schemas/post.schema";
import { formatDate, getImageUrl, getInitials } from "./helpers";

export default function Comments({ postId }: { postId: string }) {
  const { data: comments, isLoading, isError, error } = useComments(postId, true);
  const addMutation = useAddComment(postId);

  // Form
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CommentFormValues>({
    resolver: zodResolver(commentSchema),
    defaultValues: { text: "" },
  });

  // Create
  function handleAdd(values: CommentFormValues) {
    addMutation.mutate(values.text, {
      onSuccess: () => reset(),
    });
  }

  return (
    <div className="space-y-3 border-t border-border pt-3">
      {/* Add comment */}
      <form onSubmit={handleSubmit(handleAdd)} className="flex gap-2">
        <Input placeholder="Add a comment..." {...register("text")} />
        <Button type="submit" size="sm" disabled={addMutation.isPending}>
          {addMutation.isPending ? "..." : "Send"}
        </Button>
      </form>
      {errors.text && (
        <p className="text-sm text-destructive">{errors.text.message}</p>
      )}
      {addMutation.isError && (
        <p className="text-sm text-destructive">{getApiError(addMutation.error)}</p>
      )}

      {/* Loading */}
      {isLoading && (
        <div className="space-y-2">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      )}

      {/* Error */}
      {isError && (
        <p className="text-sm text-destructive">{getApiError(error)}</p>
      )}

      {/* Empty */}
      {comments && comments.length === 0 && (
        <p className="text-sm text-muted-foreground">No comments yet. Be the first!</p>
      )}

      {/* List */}
      {comments &&
        comments.map((comment) => (
          <div key={comment.id} className="flex gap-2">
            <Avatar size="sm">
              {comment.author?.avatarUrl && (
                <AvatarImage src={getImageUrl(comment.author.avatarUrl)} alt="" />
              )}
              <AvatarFallback className="bg-primary/10 text-primary">
                {comment.author
                  ? getInitials(comment.author.firstName, comment.author.lastName)
                  : "?"}
              </AvatarFallback>
            </Avatar>

            <div className="min-w-0 flex-1 rounded-lg bg-muted px-3 py-2">
              <p className="text-sm font-semibold">
                {comment.author
                  ? `${comment.author.firstName} ${comment.author.lastName}`
                  : "Unknown user"}
              </p>
              <p className="text-sm break-words whitespace-pre-wrap">{comment.text}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {formatDate(comment.createdAt)}
              </p>
            </div>
          </div>
        ))}
    </div>
  );
}