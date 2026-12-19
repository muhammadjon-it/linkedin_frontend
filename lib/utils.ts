// Validation
export function normalizeImageUrl(value: string) {
  const url = value.trim();
  if (url === "") {
    return "";
  }

  if (!/^https?:\/\/[^/?#]/i.test(url) || /[\s\\]/u.test(url)) {
    return null;
  }

  try {
    const parsed = new URL(url);
    if ((parsed.protocol !== "http:" && parsed.protocol !== "https:") || !parsed.hostname || parsed.username || parsed.password) {
      return null;
    }
    return parsed.href;
  } catch {
    return null;
  }
}

// Photos
export function getProfilePhotoUrl(path: string) {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;

  if (!path.startsWith("/uploads/")) {
    return normalizeImageUrl(path) ?? "";
  }

  if (!apiUrl) {
    return path;
  }

  try {
    return new URL(path, apiUrl).href;
  } catch {
    return path;
  }
}
