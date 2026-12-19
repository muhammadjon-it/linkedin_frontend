"use client";

// Imports
import { useId, useState } from "react";
import Link from "next/link";
import { Bookmark, MessageCircle, Pencil, Repeat2, ThumbsUp, Trash2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter,
  DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useDeletePost, useEditPost, useSavePost, useToggleLike } from "@/hooks/usePosts";
import { usePostMedia } from "@/hooks/usePostMedia";
import { getApiError } from "@/lib/axios";
import { postSchema, type PostFormValues } from "@/schemas/post.schema";
import { useAuthStore } from "@/store/authStore";
import type { Post, Repost } from "@/types/post";
import Comments from "./Comments";
import PostMedia from "./PostMedia";
import PostMediaPicker from "./PostMediaPicker";
import RepostMenu, { RepostOriginal } from "./RepostMenu";
import { formatDate, getImageUrl, getInitials } from "./helpers";

const actionClass = "h-9 min-w-0 gap-1 px-0.5 text-xs sm:px-2 sm:text-sm";

export default function PostCard({ post, repost }: { post: Post; repost?: Repost }) {
  const formId = useId();
  const user = useAuthStore((state) => state.user);
  const [showComments, setShowComments] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [removeLegacy, setRemoveLegacy] = useState(false);
  const [progress, setProgress] = useState<number>();
  const draft = usePostMedia(post.media);
  const likeMutation = useToggleLike();
  const editMutation = useEditPost();
  const deleteMutation = useDeletePost();
  const saveMutation = useSavePost();

  const {
    register, handleSubmit, reset, setError,
    formState: { errors },
  } = useForm<PostFormValues>({
    resolver: zodResolver(postSchema),
    defaultValues: { text: post.text },
  });

  // Edit
  function changeEdit(nextOpen: boolean) {
    if (editMutation.isPending) return;
    reset({ text: post.text });
    draft.reset(post.media);
    setRemoveLegacy(false);
    setProgress(undefined);
    editMutation.reset();
    setEditOpen(nextOpen);
  }

  function handleEdit(values: PostFormValues) {
    if (editMutation.isPending) return;

    const hasLegacyImage = Boolean(post.imageUrl && !removeLegacy);
    if (!values.text && !draft.items.length && !hasLegacyImage) {
      setError("text", { message: "Write something or attach a photo or video." });
      return;
    }

    setProgress(undefined);
    editMutation.mutate({
      id: post.id,
      text: values.text,
      files: draft.files,
      mediaType: draft.kind,
      keepMediaIds: draft.files.length === 0 && (draft.changed || removeLegacy)
        ? draft.retainedMediaIds
        : undefined,
      onProgress: setProgress,
    }, {
      onSuccess: () => {
        setEditOpen(false);
        draft.reset();
      },
    });
  }

  // Delete
  function handleDelete() {
    if (window.confirm("Delete this post?")) deleteMutation.mutate(post.id);
  }

  const isMine = user?.id === post.authorId && !repost;
  const authorName = post.author
    ? `${post.author.firstName} ${post.author.lastName}`
    : "Unknown user";
  const repostUser = repost?.user;

  return (
    <Card>
      <CardContent className="min-w-0 space-y-3">
        {repost ? (
          <>
            <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-muted-foreground">
              <Repeat2 className="size-4 shrink-0" aria-hidden="true" />
              {repostUser ? (
                <Link href={`/profile/${encodeURIComponent(repostUser.id)}`} className="font-semibold text-foreground hover:underline">
                  {repostUser.firstName} {repostUser.lastName}
                </Link>
              ) : <span className="font-semibold">Unknown user</span>}
              <span>reposted · {formatDate(repost.createdAt)}</span>
            </div>
            {repost.text && <p className="text-sm wrap-break-word whitespace-pre-wrap">{repost.text}</p>}
            <RepostOriginal post={post} />
          </>
        ) : (
          <>
            <div className="flex items-start gap-3">
              <Avatar>
                {post.author?.avatarUrl && <AvatarImage src={getImageUrl(post.author.avatarUrl)} alt="" />}
                <AvatarFallback className="bg-primary/10 text-primary">
                  {post.author ? getInitials(post.author.firstName, post.author.lastName) : "?"}
                </AvatarFallback>
              </Avatar>

              <div className="min-w-0 flex-1">
                {post.author ? (
                  <Link href={`/profile/${encodeURIComponent(post.author.id)}`} className="block truncate text-sm font-semibold hover:underline">
                    {authorName}
                  </Link>
                ) : <p className="text-sm font-semibold">{authorName}</p>}
                {post.author?.headline && <p className="truncate text-xs text-muted-foreground">{post.author.headline}</p>}
                <p className="text-xs text-muted-foreground">
                  {formatDate(post.createdAt)}
                  {post.updatedAt !== post.createdAt && " · edited"}
                </p>
              </div>

              {isMine && (
                <div className="flex gap-1">
                  <Button type="button" variant="ghost" size="icon" aria-label="Edit post" onClick={() => changeEdit(true)}>
                    <Pencil className="size-4" />
                  </Button>
                  <Button
                    type="button" variant="ghost" size="icon" aria-label="Delete post"
                    disabled={deleteMutation.isPending} onClick={handleDelete}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              )}
            </div>
            {deleteMutation.isError && (
              <p role="alert" className="text-sm text-destructive">{getApiError(deleteMutation.error)}</p>
            )}
            {post.text && <p className="text-sm wrap-break-word whitespace-pre-wrap">{post.text}</p>}
            <PostMedia media={post.media} imageUrl={post.imageUrl} />
          </>
        )}

        {/* Actions */}
        <p className="text-xs text-muted-foreground">
          {post.likesCount} likes · {post.commentsCount} comments · {post.repostCount ?? 0} reposts
        </p>
        <div className="grid grid-cols-4 gap-x-1 gap-y-2 border-t border-border pt-2">
          <Button
            type="button" variant="ghost" size="sm" disabled={likeMutation.isPending}
            aria-pressed={post.likedByMe} onClick={() => likeMutation.mutate(post.id)}
            className={`${actionClass} ${post.likedByMe ? "text-primary" : "text-muted-foreground"}`}
          >
            <ThumbsUp className={post.likedByMe ? "fill-current" : ""} aria-hidden="true" />
            {post.likedByMe ? "Liked" : "Like"}
          </Button>
          <Button
            type="button" variant="ghost" size="sm" aria-expanded={showComments}
            onClick={() => setShowComments(!showComments)} className={`${actionClass} text-muted-foreground`}
          >
            <MessageCircle aria-hidden="true" /> Comment
          </Button>
          <RepostMenu post={post} className={actionClass} />
          <Button
            type="button" variant="ghost" size="sm" disabled={saveMutation.isPending}
            aria-pressed={Boolean(post.savedByMe)}
            onClick={() => saveMutation.mutate({ id: post.id, saved: Boolean(post.savedByMe) })}
            className={`${actionClass} ${post.savedByMe ? "text-primary" : "text-muted-foreground"}`}
          >
            <Bookmark className={post.savedByMe ? "fill-current" : ""} aria-hidden="true" />
            {post.savedByMe ? "Saved" : "Save"}
          </Button>
        </div>
        {likeMutation.isError && <p role="alert" className="text-sm text-destructive">{getApiError(likeMutation.error)}</p>}
        {saveMutation.isError && <p role="alert" className="text-sm text-destructive">{getApiError(saveMutation.error)}</p>}
        {showComments && <Comments postId={post.id} />}
      </CardContent>

      {isMine && (
        <Dialog open={editOpen} onOpenChange={changeEdit}>
          <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-xl" showCloseButton={!editMutation.isPending}>
            <DialogHeader className="pr-8">
              <DialogTitle>Edit post</DialogTitle>
              <DialogDescription>Update your text, photos, or video.</DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSubmit(handleEdit)} className="space-y-4" noValidate aria-busy={editMutation.isPending}>
              <div className="space-y-2">
                <Label htmlFor={formId + "-text"}>Post text</Label>
                <Textarea
                  id={formId + "-text"}
                  rows={3}
                  placeholder="What do you want to talk about?"
                  disabled={editMutation.isPending}
                  aria-invalid={Boolean(errors.text)}
                  aria-describedby={errors.text ? formId + "-text-error" : undefined}
                  {...register("text")}
                />
                {errors.text && (
                  <p role="alert" id={formId + "-text-error"} className="text-sm text-destructive">{errors.text.message}</p>
                )}
              </div>

              <PostMediaPicker draft={draft} disabled={editMutation.isPending} progress={progress} />

              {post.imageUrl && !draft.files.length && (
                <div className="space-y-2">
                  {!removeLegacy && <PostMedia imageUrl={post.imageUrl} />}
                  <Button
                    type="button" variant="outline" size="sm"
                    disabled={editMutation.isPending} onClick={() => setRemoveLegacy(!removeLegacy)}
                  >
                    {removeLegacy ? "Restore original image" : "Remove original image"}
                  </Button>
                </div>
              )}
              {editMutation.isError && (
                <p role="alert" className="text-sm text-destructive">{getApiError(editMutation.error)}</p>
              )}

              <DialogFooter>
                <Button type="button" variant="outline" disabled={editMutation.isPending} onClick={() => changeEdit(false)}>
                  Cancel
                </Button>
                <Button type="submit" className="rounded-full px-5" disabled={editMutation.isPending}>
                  {editMutation.isPending ? "Saving…" : "Save changes"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      )}
    </Card>
  );
}
