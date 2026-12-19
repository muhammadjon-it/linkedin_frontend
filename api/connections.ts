// Imports
import api from "@/lib/axios";
import type { Connection, ConnectionResponse, ConnectionStatus } from "@/types/connection";

// Read
export async function getConnections(signal?: AbortSignal) {
  const res = await api.get<{ connections: Connection[] }>("/connections", { signal });
  return res.data.connections;
}

export async function getConnectionRequests(signal?: AbortSignal) {
  const res = await api.get<{ requests: Connection[] }>("/connections/requests", { signal });
  return res.data.requests;
}

export async function getConnectionStatus(userId: string, signal?: AbortSignal) {
  const res = await api.get<ConnectionStatus>(`/connections/status/${encodeURIComponent(userId)}`, { signal });
  return res.data;
}

// Requests
export async function sendConnectionRequest(id: string) {
  const res = await api.post<ConnectionResponse>(`/connections/${encodeURIComponent(id)}`);
  return res.data;
}

export async function acceptConnectionRequest(id: string) {
  const res = await api.put<ConnectionResponse>(`/connections/${encodeURIComponent(id)}/accept`);
  return res.data;
}

export async function declineConnectionRequest(id: string) {
  const res = await api.put<ConnectionResponse>(`/connections/${encodeURIComponent(id)}/decline`);
  return res.data;
}

export async function removeConnection(id: string) {
  const res = await api.delete<{ message: string }>(`/connections/${encodeURIComponent(id)}`);
  return res.data;
}
