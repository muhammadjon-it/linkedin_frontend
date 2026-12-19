export { getProfilePhotoUrl as getImageUrl } from "@/lib/utils";

// Initials for avatar fallback
export function getInitials(firstName: string, lastName: string) {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
}

// Date for post and comment
export function formatDate(date: string) {
  return new Date(date).toLocaleString();
}
