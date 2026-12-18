// Types
export interface AuthUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  headline: string;
  location: string;
  about: string;
  avatarUrl: string;
  coverUrl: string;
  experience: unknown[];
  education: unknown[];
  skills: string[];
  createdAt: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput extends LoginInput {
  firstName: string;
  lastName: string;
  headline?: string;
}

export interface CurrentUserResponse {
  user: AuthUser;
}

export interface AuthResponse extends CurrentUserResponse {
  token: string;
}
