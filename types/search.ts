import type { ConnectionStatus } from "@/types/connection";
import type { User } from "@/types/user";

export interface SearchUser extends User {
  connectionStatus?: ConnectionStatus["status"];
}

export interface SearchHistoryEntry {
  id: string;
  query: string;
  createdAt: string;
  targetUser: Pick<User, "id" | "firstName" | "lastName" | "avatarUrl"> | null;
}

export interface SearchHistoryInput {
  query: string;
  targetUserId?: string;
}
