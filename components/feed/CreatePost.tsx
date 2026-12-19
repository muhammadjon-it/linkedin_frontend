"use client";

// Imports
import { useId } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAddPost } from "@/hooks/usePosts";
import { getApiError } from "@/lib/axios";
import { postSchema, type PostFormValues } from "@/schemas/post.schema";
import { useAuthStore } from "@/store/authStore";
import { getImageUrl, getInitials } from "./helpers";

export default function CreatePost() {
  const formId = useId();
  const user = useAuthStore((state) => state.user);
  const addMutation = useAddPost();

  // Form
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PostFormValues>({
    resolver: zodResolver(postSchema),
    defaultValues: { text: "", imageUrl: "" },
  });

  // Create
  function handleAdd(values: PostFormValues) {
    addMutation.mutate(values, {
      onSuccess: () => reset(),
    });
  }

  if (!user) {
    return null;
  }

  return (
    <Card>
      <CardContent>
        <form onSubmit={handleSubmit(handleAdd)} className="flex gap-3" noValidate aria-busy={addMutation.isPending}>
          <Avatar>
            {user.avatarUrl && <AvatarImage src={getImageUrl(user.avatarUrl)} alt="" />}
            <AvatarFallback className="bg-primary/10 text-primary">
              {getInitials(user.firstName, user.lastName)}
            </AvatarFallback>
          </Avatar>

          <div className="min-w-0 flex-1 space-y-2">
            <Label htmlFor={formId + "-text"} className="sr-only">Post text</Label>
            <Textarea
              id={formId + "-text"}
              placeholder="What's on your mind?"
              rows={3}
              aria-invalid={Boolean(errors.text)}
              aria-describedby={errors.text ? formId + "-text-error" : undefined}
              {...register("text")}
            />
            {errors.text && (
              <p role="alert" id={formId + "-text-error"} className="text-sm text-destructive">{errors.text.message}</p>
            )}

            <Label htmlFor={formId + "-image"} className="sr-only">Image URL (optional)</Label>
            <Input
              id={formId + "-image"}
              type="url"
              placeholder="Image URL (optional)"
              aria-invalid={Boolean(errors.imageUrl)}
              aria-describedby={errors.imageUrl ? formId + "-image-error" : undefined}
              {...register("imageUrl")}
            />
            {errors.imageUrl && (
              <p role="alert" id={formId + "-image-error"} className="text-sm text-destructive">{errors.imageUrl.message}</p>
            )}

            {addMutation.isError && (
              <p role="alert" className="text-sm text-destructive">
                {getApiError(addMutation.error)}
              </p>
            )}

            <div className="flex justify-end">
              <Button type="submit" disabled={addMutation.isPending}>
                {addMutation.isPending ? "Posting..." : "Post"}
              </Button>
            </div>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
