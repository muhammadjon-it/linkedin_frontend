// Image URL: full link stays, /uploads/... gets backend address
export function getImageUrl(url: string) {
  if (!url) {
    return "";
  }

  if (url.startsWith("http://") || url.startsWith("https://")) {
    return url;
  }

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "";
  const serverUrl = apiUrl.replace(/\/api\/?$/, "");

  return `${serverUrl}${url}`;
}

// Initials for avatar fallback
export function getInitials(firstName: string, lastName: string) {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
}

// Date for post and comment
export function formatDate(date: string) {
  return new Date(date).toLocaleString();
}