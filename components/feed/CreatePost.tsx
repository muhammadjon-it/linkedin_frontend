"use client";

// Imports
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAddPost } from "@/hooks/usePosts";
import { getApiError } from "@/lib/axios";
import { postSchema, type PostFormValues } from "@/schemas/post.schema";
import { useAuthStore } from "@/store/authStore";
import { getImageUrl, getInitials } from "./helpers";

export default function CreatePost() {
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
        <form onSubmit={handleSubmit(handleAdd)} className="flex gap-3">
          <Avatar>
            {user.avatarUrl && <AvatarImage src={getImageUrl(user.avatarUrl)} alt="" />}
            <AvatarFallback className="bg-primary/10 text-primary">
              {getInitials(user.firstName, user.lastName)}
            </AvatarFallback>
          </Avatar>

          <div className="min-w-0 flex-1 space-y-2">
            <Textarea
              placeholder="What's on your mind?"
              rows={3}
              {...register("text")}
            />
            {errors.text && (
              <p className="text-sm text-destructive">{errors.text.message}</p>
            )}

            <Input
              type="url"
              placeholder="Image URL (optional)"
              {...register("imageUrl")}
            />
            {errors.imageUrl && (
              <p className="text-sm text-destructive">{errors.imageUrl.message}</p>
            )}

            {addMutation.isError && (
              <p className="text-sm text-destructive">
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