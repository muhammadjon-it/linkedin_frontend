// Imports
import api from "@/lib/axios";
import type { LikeResponse, Post, PostComment, PostInput } from "@/types/post";

// Get all posts
export async function getPosts(signal?: AbortSignal) {
  const res = await api.get<Post[]>("/posts", { signal });
  return res.data;
}

// Upload
function postRequest(data: PostInput) {
  const { files, mediaType, onProgress, ...fields } = data;

  if (!files?.length || !mediaType) return { body: fields };

  const form = new FormData();
  form.append("text", data.text);
  for (const file of files) form.append("media", file);

  return {
    body: form,
    config: {
      params: { mediaType },
      onUploadProgress({ loaded, total }: { loaded: number; total?: number }) {
        if (total) onProgress?.(Math.min(100, Math.floor((loaded / total) * 100)));
      },
    },
  };
}

// Create post
export async function addPost(data: PostInput) {
  const { body, config } = postRequest(data);
  const res = await api.post<Post>("/posts", body, config);
  return res.data;
}

// Edit post
export async function editPost(id: string, data: PostInput) {
  const { body, config } = postRequest(data);
  const res = await api.put<Post>(`/posts/${id}`, body, config);
  return res.data;
}

// Repost
export async function repostPost(id: string, text: string) {
  const res = await api.post<Post>(`/posts/${id}/repost`, { text });
  return res.data;
}

export async function undoRepost(id: string) {
  const res = await api.delete<Post>(`/posts/${id}/repost`);
  return res.data;
}

// Saved
export async function getSavedPosts(signal?: AbortSignal) {
  const res = await api.get<Post[]>("/posts/saved", { signal });
  return res.data;
}

export async function savePost(id: string) {
  const res = await api.put<Post>(`/posts/${id}/save`);
  return res.data;
}

export async function unsavePost(id: string) {
  const res = await api.delete<Post>(`/posts/${id}/save`);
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
