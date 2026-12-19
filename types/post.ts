// Types
export interface PostAuthor {
  id: string;
  firstName: string;
  lastName: string;
  headline: string;
  avatarUrl: string;
}

export type MediaType = "image" | "video";

export interface PostMediaAttachment {
  id: string;
  type: MediaType;
  url: string;
  mimeType: string;
  size: number;
}

export interface Repost {
  id: string;
  userId: string;
  text: string;
  createdAt: string;
  user: PostAuthor | null;
}

export interface Post {
  id: string;
  authorId: string;
  text: string;
  imageUrl: string;
  likes: string[];
  createdAt: string;
  updatedAt: string;
  author: PostAuthor | null;
  likesCount: number;
  likedByMe: boolean;
  commentsCount: number;
  media?: PostMediaAttachment[];
  reposts?: Repost[];
  repostCount?: number;
  repostedByMe?: boolean;
  savedByMe?: boolean;
}

export interface PostComment {
  id: string;
  postId: string;
  authorId: string;
  text: string;
  createdAt: string;
  author: PostAuthor | null;
}

export interface PostInput {
  text: string;
  imageUrl?: string;
  keepMediaIds?: string[];
  files?: File[];
  mediaType?: MediaType;
  onProgress?: (percent: number) => void;
}

export interface LikeResponse {
  liked: boolean;
  likesCount: number;
}
