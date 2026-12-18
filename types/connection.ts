// Types
export interface Connection {
  id: string;
  senderId: string;
  receiverId: string;
  status: "pending" | "accepted" | "declined";
  createdAt: string;
}

export interface ConnectionResponse {
  connection: Connection;
  warning?: string;
}
