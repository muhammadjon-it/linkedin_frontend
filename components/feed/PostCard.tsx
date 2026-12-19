"use client";

// Imports
import { useId, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { MessageCircle, Pencil, ThumbsUp, Trash2 } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useDeletePost, useEditPost, useToggleLike } from "@/hooks/usePosts";
import { getApiError } from "@/lib/axios";
import { postSchema, type PostFormValues } from "@/schemas/post.schema";
import { useAuthStore } from "@/store/authStore";
import type { Post } from "@/types/post";
import Comments from "./Comments";
import { formatDate, getImageUrl, getInitials } from "./helpers";

// Image
function PostImage({ src }: { src: string }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return <p role="status" className="rounded-md bg-muted p-3 text-sm text-muted-foreground">Image unavailable.</p>;
  }

  return (
    <Image
      src={src}
      alt="Post image"
      width={800}
      height={450}
      unoptimized
      referrerPolicy="no-referrer"
      className="h-auto max-h-96 w-full rounded-md object-cover"
      onError={() => setFailed(true)}
    />
  );
}

export default function PostCard({ post }: { post: Post }) {
  const formId = useId();
  const user = useAuthStore((state) => state.user);
  const [showComments, setShowComments] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const likeMutation = useToggleLike();
  const editMutation = useEditPost();
  const deleteMutation = useDeletePost();

  // Only the author can edit and delete
  const isMine = user?.id === post.authorId;

  // Edit form
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PostFormValues>({
    resolver: zodResolver(postSchema),
    defaultValues: { text: post.text, imageUrl: post.imageUrl },
  });

  // Like
  function handleLike() {
    likeMutation.mutate(post.id);
  }

  // Edit
  function handleEdit(values: PostFormValues) {
    editMutation.mutate(
      { id: post.id, data: values },
      { onSuccess: () => setIsEditing(false) },
    );
  }

  function handleCancelEdit() {
    reset({ text: post.text, imageUrl: post.imageUrl });
    setIsEditing(false);
  }

  // Delete
  function handleDelete() {
    if (window.confirm("Delete this post?")) {
      deleteMutation.mutate(post.id);
    }
  }

  const authorName = post.author
    ? `${post.author.firstName} ${post.author.lastName}`
    : "Unknown user";

  return (
    <Card>
      <CardContent className="space-y-3">
        {/* Author */}
        <div className="flex items-start gap-3">
          <Avatar>
            {post.author?.avatarUrl && (
              <AvatarImage src={getImageUrl(post.author.avatarUrl)} alt="" />
            )}
            <AvatarFallback className="bg-primary/10 text-primary">
              {post.author
                ? getInitials(post.author.firstName, post.author.lastName)
                : "?"}
            </AvatarFallback>
          </Avatar>

          <div className="min-w-0 flex-1">
            {post.author ? (
              <Link
                href={`/profile/${encodeURIComponent(post.author.id)}`}
                className="block truncate text-sm font-semibold hover:underline"
              >
                {authorName}
              </Link>
            ) : (
              <p className="text-sm font-semibold">{authorName}</p>
            )}
            {post.author?.headline && (
              <p className="truncate text-xs text-muted-foreground">
                {post.author.headline}
              </p>
            )}
            <p className="text-xs text-muted-foreground">
              {formatDate(post.createdAt)}
              {post.updatedAt !== post.createdAt && " · edited"}
            </p>
          </div>

          {/* Edit and delete buttons */}
          {isMine && !isEditing && (
            <div className="flex gap-1">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Edit post"
                onClick={() => setIsEditing(true)}
              >
                <Pencil className="size-4" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Delete post"
                disabled={deleteMutation.isPending}
                onClick={handleDelete}
              >
                <Trash2 className="size-4" />
              </Button>
            </div>
          )}
        </div>

        {deleteMutation.isError && (
          <p role="alert" className="text-sm text-destructive">{getApiError(deleteMutation.error)}</p>
        )}

        {/* Edit mode or normal view */}
        {isEditing ? (
          <form onSubmit={handleSubmit(handleEdit)} className="space-y-2" noValidate aria-busy={editMutation.isPending}>
            <Label htmlFor={formId + "-text"}>Post text</Label>
            <Textarea
              id={formId + "-text"}
              rows={3}
              aria-invalid={Boolean(errors.text)}
              aria-describedby={errors.text ? formId + "-text-error" : undefined}
              {...register("text")}
            />
            {errors.text && (
              <p role="alert" id={formId + "-text-error"} className="text-sm text-destructive">{errors.text.message}</p>
            )}

            <Label htmlFor={formId + "-image"}>Image URL (optional)</Label>
            <Input
              id={formId + "-image"}
              type="url"
              aria-invalid={Boolean(errors.imageUrl)}
              aria-describedby={errors.imageUrl ? formId + "-image-error" : undefined}
              {...register("imageUrl")}
            />
            {errors.imageUrl && (
              <p role="alert" id={formId + "-image-error"} className="text-sm text-destructive">{errors.imageUrl.message}</p>
            )}

            {editMutation.isError && (
              <p role="alert" className="text-sm text-destructive">{getApiError(editMutation.error)}</p>
            )}

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={handleCancelEdit}>
                Cancel
              </Button>
              <Button type="submit" disabled={editMutation.isPending}>
                {editMutation.isPending ? "Saving..." : "Save"}
              </Button>
            </div>
          </form>
        ) : (
          <>
            <p className="text-sm break-words whitespace-pre-wrap">{post.text}</p>
            {post.imageUrl && <PostImage key={post.imageUrl} src={getImageUrl(post.imageUrl)} />}
          </>
        )}

        {/* Counters */}
        <p className="text-xs text-muted-foreground">
          {post.likesCount} likes · {post.commentsCount} comments
        </p>

        {/* Like and comments buttons */}
        <div className="flex gap-2 border-t border-border pt-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={likeMutation.isPending}
            aria-pressed={post.likedByMe}
            onClick={handleLike}
            className={post.likedByMe ? "text-primary" : "text-muted-foreground"}
          >
            <ThumbsUp className={`size-4 ${post.likedByMe ? "fill-current" : ""}`} />
            {post.likedByMe ? "Liked" : "Like"}
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            aria-expanded={showComments}
            onClick={() => setShowComments(!showComments)}
            className="text-muted-foreground"
          >
            <MessageCircle className="size-4" />
            Comments
          </Button>
        </div>

        {likeMutation.isError && (
          <p role="alert" className="text-sm text-destructive">{getApiError(likeMutation.error)}</p>
        )}

        {/* Comments (only when opened) */}
        {showComments && <Comments postId={post.id} />}
      </CardContent>
    </Card>
  );
}
