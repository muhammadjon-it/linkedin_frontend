"use client";

// Imports
import { useId, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ImageIcon, Pencil, Video } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { usePostMedia } from "@/hooks/usePostMedia";
import { useAddPost } from "@/hooks/usePosts";
import { getApiError } from "@/lib/axios";
import { postSchema, type PostFormValues } from "@/schemas/post.schema";
import { useAuthStore } from "@/store/authStore";
import type { MediaType } from "@/types/post";
import { getImageUrl, getInitials } from "./helpers";
import PostMediaPicker from "./PostMediaPicker";

export default function CreatePost() {
  const formId = useId();
  const user = useAuthStore((state) => state.user);
  const addMutation = useAddPost();
  const draft = usePostMedia();
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<MediaType>();
  const [progress, setProgress] = useState<number>();

  // Form
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<PostFormValues>({
    resolver: zodResolver(postSchema),
    defaultValues: { text: "" },
  });

  function close() {
    reset();
    draft.reset();
    setProgress(undefined);
    addMutation.reset();
    setOpen(false);
  }

  function handleOpenChange(nextOpen: boolean) {
    if (addMutation.isPending) return;
    if (nextOpen) setOpen(true);
    else close();
  }

  // Create
  function handleAdd(values: PostFormValues) {
    if (addMutation.isPending) return;

    if (!values.text && !draft.files.length) {
      setError("text", { message: "Write a post or add photos or a video." });
      return;
    }

    setProgress(undefined);
    addMutation.mutate({
      text: values.text,
      files: draft.files,
      mediaType: draft.kind,
      onProgress: setProgress,
    }, { onSuccess: close });
  }

  if (!user) return null;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <Card>
        <CardContent className="flex items-start gap-3">
          <Avatar>
            {user.avatarUrl && <AvatarImage src={getImageUrl(user.avatarUrl)} alt="" />}
            <AvatarFallback className="bg-primary/10 text-primary">
              {getInitials(user.firstName, user.lastName)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1 space-y-2">
            <DialogTrigger render={
              <Button
                type="button"
                variant="outline"
                className="h-10 w-full justify-start rounded-full px-4"
                onClick={() => setKind(undefined)}
              />
            }>
              <Pencil aria-hidden="true" className="size-4" /> Write a post
            </DialogTrigger>
            <div className="flex flex-wrap gap-2">
              <DialogTrigger render={
                <Button type="button" variant="ghost" onClick={() => setKind("image")} />
              }>
                <ImageIcon aria-hidden="true" className="size-4 text-primary" /> Photo
              </DialogTrigger>
              <DialogTrigger render={
                <Button type="button" variant="ghost" onClick={() => setKind("video")} />
              }>
                <Video aria-hidden="true" className="size-4 text-primary" /> Video
              </DialogTrigger>
            </div>
          </div>
        </CardContent>
      </Card>

      <DialogContent
        className="max-h-[calc(100dvh-2rem)] overflow-y-auto overscroll-contain sm:max-w-lg"
        showCloseButton={!addMutation.isPending}
      >
        <DialogHeader className="pr-7">
          <DialogTitle>Create a post</DialogTitle>
          <DialogDescription className="sr-only">Write a post, add photos, or upload a video.</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(handleAdd)} className="space-y-3" noValidate aria-busy={addMutation.isPending}>
          <Label htmlFor={formId + "-text"} className="sr-only">Post text</Label>
          <Textarea
            id={formId + "-text"}
            placeholder="What's on your mind?"
            rows={3}
            disabled={addMutation.isPending}
            aria-invalid={Boolean(errors.text)}
            aria-describedby={errors.text ? formId + "-text-error" : undefined}
            {...register("text")}
          />
          {errors.text && (
            <p role="alert" id={formId + "-text-error"} className="text-sm text-destructive">{errors.text.message}</p>
          )}

          <PostMediaPicker draft={draft} kind={kind} disabled={addMutation.isPending} progress={progress} />

          {addMutation.isError && (
            <p role="alert" className="text-sm text-destructive">{getApiError(addMutation.error)}</p>
          )}

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" disabled={addMutation.isPending} onClick={close}>Cancel</Button>
            <Button type="submit" disabled={addMutation.isPending}>
              {addMutation.isPending ? "Posting..." : "Post"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
