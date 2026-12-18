// Imports
import api from "@/lib/axios";
import type { EducationInput, ExperienceInput, ProfileInput, User } from "@/types/user";

// Profile
export async function getUserById(id: string, signal?: AbortSignal) {
  const res = await api.get<{ user: User }>("/users/" + encodeURIComponent(id), { signal });
  return res.data.user;
}

export async function updateProfile(data: ProfileInput) {
  const res = await api.put<{ user: User }>("/users/me", data);
  return res.data.user;
}

// Photos
export async function uploadProfilePhoto({ kind, file }: { kind: "avatar" | "cover"; file: File }) {
  const data = new FormData();
  data.append(kind, file);

  const res = await api.put<{ user: User }>("/users/me", data);
  return res.data.user;
}

// Experience
export async function addExperience(data: ExperienceInput) {
  const res = await api.post<{ user: User }>("/users/me/experience", data);
  return res.data.user;
}

export async function updateExperience(id: string, data: ExperienceInput) {
  const res = await api.put<{ user: User }>("/users/me/experience/" + encodeURIComponent(id), data);
  return res.data.user;
}

export async function deleteExperience(id: string) {
  const res = await api.delete<{ user: User }>("/users/me/experience/" + encodeURIComponent(id));
  return res.data.user;
}

// Education
export async function addEducation(data: EducationInput) {
  const res = await api.post<{ user: User }>("/users/me/education", data);
  return res.data.user;
}

export async function deleteEducation(id: string) {
  const res = await api.delete<{ user: User }>("/users/me/education/" + encodeURIComponent(id));
  return res.data.user;
}

// Skills
export async function addSkill(skill: string) {
  const res = await api.post<{ user: User }>("/users/me/skills", { skill });
  return res.data.user;
}

export async function deleteSkill(skill: string) {
  const res = await api.delete<{ user: User }>("/users/me/skills", { data: { skill } });
  return res.data.user;
}

// Discovery
export async function getSuggestions(signal?: AbortSignal) {
  const res = await api.get<{ suggestions: User[] }>("/users/suggestions", { signal });
  return res.data.suggestions;
}

export async function searchUsers(query: string, signal?: AbortSignal) {
  const res = await api.get<{ users: User[] }>("/users/search", {
    params: { q: query },
    signal,
  });
  return res.data.users;
}
