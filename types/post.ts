// Types
export interface PostAuthor {
  id: string;
  firstName: string;
  lastName: string;
  headline: string;
  avatarUrl: string;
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
}

export interface LikeResponse {
  liked: boolean;
  likesCount: number;
}