// Imports
import api from "@/lib/axios";
import type { LikeResponse, Post, PostComment, PostInput } from "@/types/post";

// Get all posts
export async function getPosts() {
  const res = await api.get<Post[]>("/posts");
  return res.data;
}

// Create post
export async function addPost(data: PostInput) {
  const res = await api.post<Post>("/posts", data);
  return res.data;
}

// Edit post
export async function editPost(id: string, data: PostInput) {
  const res = await api.put<Post>(`/posts/${id}`, data);
  return res.data;
}

// Delete post
export async function deletePost(id: string) {
  const res = await api.delete<{ message: string }>(`/posts/${id}`);
  return res.data;
}

// Like or unlike
export async function toggleLike(id: string) {
  const res = await api.post<LikeResponse>(`/posts/${id}/like`);
  return res.data;
}

// Get comments
export async function getComments(postId: string) {
  const res = await api.get<PostComment[]>(`/posts/${postId}/comments`);
  return res.data;
}

// Add comment
export async function addComment(postId: string, text: string) {
  const res = await api.post<PostComment>(`/posts/${postId}/comments`, { text });
  return res.data;
}