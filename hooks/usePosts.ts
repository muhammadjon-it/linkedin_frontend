// Imports
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  addComment, addPost, deletePost, editPost,
  getComments, getPosts, getSavedPosts, repostPost, savePost,
  toggleLike, undoRepost, unsavePost,
} from "@/api/posts";
import { useAuthStore } from "@/store/authStore";
import type { PostInput } from "@/types/post";

// Get posts
export function usePosts() {
  const userId = useAuthStore((state) => state.user?.id);
  return useQuery({
    queryKey: ["posts", "feed", userId],
    queryFn: ({ signal }) => getPosts(signal),
    enabled: Boolean(userId),
  });
}

// Saved
export function useSavedPosts() {
  const userId = useAuthStore((state) => state.user?.id);
  return useQuery({
    queryKey: ["posts", "saved", userId],
    queryFn: ({ signal }) => getSavedPosts(signal),
    enabled: Boolean(userId),
  });
}

export function useSavePost() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, saved }: { id: string; saved: boolean }) =>
      saved ? unsavePost(id) : savePost(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["posts"] }),
  });
}

// Repost
export function useRepost() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, text, undo }: { id: string; text?: string; undo?: boolean }) =>
      undo ? undoRepost(id) : repostPost(id, text ?? ""),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["posts"] }),
  });
}

// Create post
export function useAddPost() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: addPost,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["posts"] });
    },
  });
}

// Edit post
export function useEditPost() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, ...data }: PostInput & { id: string }) =>
      editPost(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["posts"] });
    },
  });
}

// Delete post
export function useDeletePost() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deletePost,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["posts"] });
    },
  });
}

// Like or unlike
export function useToggleLike() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: toggleLike,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["posts"] });
    },
  });
}

// Get comments (only when comments are opened)
export function useComments(postId: string, enabled: boolean) {
  return useQuery({
    queryKey: ["comments", postId],
    queryFn: () => getComments(postId),
    enabled,
  });
}

// Add comment
export function useAddComment(postId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (text: string) => addComment(postId, text),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["comments", postId] });
      queryClient.invalidateQueries({ queryKey: ["posts"] });
    },
  });
}
