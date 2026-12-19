"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { PencilLine, Repeat2, Undo2 } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter,
  DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useRepost } from "@/hooks/usePosts";
import { getApiError } from "@/lib/axios";
import { postSchema } from "@/schemas/post.schema";
import type { Post } from "@/types/post";
import PostMedia from "./PostMedia";
import { formatDate, getImageUrl, getInitials } from "./helpers";

// Original
export function RepostOriginal({ post, preview = false }: { post: Post; preview?: boolean }) {
  const author = post.author;

  return (
    <div className="min-w-0 space-y-3 rounded-xl border bg-background p-3">
      <div className="flex items-center gap-2">
        <Avatar size="sm">
          {author?.avatarUrl && <AvatarImage src={getImageUrl(author.avatarUrl)} alt="" />}
          <AvatarFallback className="bg-primary/10 text-primary">
            {author ? getInitials(author.firstName, author.lastName) : "?"}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          {author ? (
            <Link
              href={`/profile/${encodeURIComponent(author.id)}`}
              className="block truncate text-sm font-semibold hover:underline"
            >
              {author.firstName} {author.lastName}
            </Link>
          ) : <p className="text-sm font-semibold">Unknown user</p>}
          {author?.headline && <p className="truncate text-xs text-muted-foreground">{author.headline}</p>}
          <p className="text-xs text-muted-foreground">{formatDate(post.createdAt)}</p>
        </div>
      </div>
      {post.text && (
        <p className={`text-sm wrap-break-word whitespace-pre-wrap ${preview ? "line-clamp-4" : ""}`}>
          {post.text}
        </p>
      )}
      <PostMedia media={post.media} imageUrl={post.imageUrl} />
    </div>
  );
}

export default function RepostMenu({ post, className }: { post: Post; className: string }) {
  const fieldId = useId();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const repost = useRepost();

  function changeDialog(nextOpen: boolean) {
    if (repost.isPending) return;
    repost.reset();
    setText("");
    setError("");
    setOpen(nextOpen);
  }

  function shareWithThoughts() {
    const result = postSchema.safeParse({ text });
    if (!result.success) {
      setError(result.error.issues[0].message);
      return;
    }
    if (!result.data.text) {
      setError("Write your thoughts or choose Repost.");
      return;
    }
    repost.mutate({ id: post.id, text: result.data.text }, {
      onSuccess: () => {
        setOpen(false);
        setText("");
      },
    });
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger render={
          <Button type="button" variant="ghost" size="sm"
            disabled={repost.isPending}
            className={`${className} ${post.repostedByMe ? "text-primary" : "text-muted-foreground"}`}
          />
        }>
          <Repeat2 aria-hidden="true" />
          Repost
          {post.repostedByMe && <span className="sr-only"> (reposted)</span>}
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-auto min-w-52">
          {post.repostedByMe ? (
            <DropdownMenuItem className="gap-3 p-2" onClick={() => repost.mutate({ id: post.id, undo: true })}>
              <Undo2 /> Undo repost
            </DropdownMenuItem>
          ) : (
            <>
              <DropdownMenuItem className="gap-3 p-2" onClick={() => repost.mutate({ id: post.id })}>
                <Repeat2 /> Repost
              </DropdownMenuItem>
              <DropdownMenuItem className="gap-3 p-2" onClick={() => changeDialog(true)}>
                <PencilLine /> Repost with your thoughts
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      {!open && repost.isError && (
        <p role="alert" className="col-span-4 text-sm text-destructive">{getApiError(repost.error)}</p>
      )}

      <Dialog open={open} onOpenChange={changeDialog}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-xl" showCloseButton={!repost.isPending}>
          <DialogHeader className="pr-8">
            <DialogTitle>Repost with your thoughts</DialogTitle>
            <DialogDescription>Share the original post with your own message.</DialogDescription>
          </DialogHeader>
          <form noValidate onSubmit={(event) => {
            event.preventDefault();
            if (!repost.isPending) shareWithThoughts();
          }} className="space-y-4" aria-busy={repost.isPending}>
            <div className="space-y-2">
              <Label htmlFor={fieldId}>Your thoughts</Label>
              <Textarea
                id={fieldId}
                rows={3}
                placeholder="What would you like to add?"
                disabled={repost.isPending}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? `${fieldId}-error` : undefined}
                value={text}
                onChange={(event) => {
                  setText(event.target.value);
                  setError("");
                }}
              />
              {error && <p id={`${fieldId}-error`} role="alert" className="text-sm text-destructive">{error}</p>}
            </div>
            <RepostOriginal post={post} preview />
            {repost.isError && <p role="alert" className="text-sm text-destructive">{getApiError(repost.error)}</p>}
            <DialogFooter>
              <Button type="button" variant="outline" disabled={repost.isPending} onClick={() => changeDialog(false)}>
                Cancel
              </Button>
              <Button type="submit" className="rounded-full px-5" disabled={repost.isPending}>
                {repost.isPending ? "Reposting…" : "Repost"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
