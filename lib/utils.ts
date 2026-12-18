// Photos
export function getProfilePhotoUrl(path: string) {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;

  if (!path.startsWith("/uploads/") || !apiUrl) {
    return path;
  }

  try {
    return new URL(path, apiUrl).href;
  } catch {
    return path;
  }
}
