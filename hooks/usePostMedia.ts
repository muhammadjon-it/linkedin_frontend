"use client";

import { useEffect, useRef, useState } from "react";
import type { MediaType, PostMediaAttachment } from "@/types/post";

const imageTypes = ["image/jpeg", "image/png", "image/webp"];
const videoTypes = ["video/mp4", "video/webm"];
const extensions: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  mp4: "video/mp4",
  webm: "video/webm",
};

type DraftMedia = PostMediaAttachment & { file?: File };

function readFileType(file: File) {
  const dot = file.name.lastIndexOf(".");
  if (dot < 1) return "";

  const extension = file.name.slice(dot + 1).toLowerCase();
  const mimeType = extensions[extension];
  if (!mimeType || (file.type && file.type !== mimeType)) return "";
  return mimeType;
}

function getKind(mimeType: string): MediaType | undefined {
  if (imageTypes.includes(mimeType)) return "image";
  if (videoTypes.includes(mimeType)) return "video";
}

export function usePostMedia(existingMedia: PostMediaAttachment[] = []) {
  const [items, setItems] = useState<DraftMedia[]>(existingMedia);
  const [error, setError] = useState("");
  const [changed, setChanged] = useState(false);
  const previews = useRef(new Set<string>());

  useEffect(() => {
    const urls = previews.current;
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, []);

  function addFiles(selection: FileList | File[], expectedKind?: MediaType) {
    const files = Array.from(selection);
    if (!files.length) return;

    const mimeTypes = files.map(readFileType);
    const pending = items.filter((item) => item.file);
    const kind = pending[0]?.type ?? getKind(mimeTypes[0]);
    if (!kind || mimeTypes.some((mime) => !getKind(mime))) {
      setError("Choose JPG, JPEG, PNG, WebP, MP4, or WebM files.");
      return;
    }

    if ((expectedKind && kind !== expectedKind) || mimeTypes.some((mime) => getKind(mime) !== kind)) {
      setError("Choose photos or one video. Remove the current media to switch.");
      return;
    }

    if (pending.length + files.length > (kind === "image" ? 10 : 1)) {
      setError(kind === "image" ? "Add up to 10 photos." : "Add only one video.");
      return;
    }

    const maxBytes = (kind === "image" ? 5 : 50) * 1024 * 1024;
    if (files.some((file) => file.size === 0 || file.size > maxBytes)) {
      setError(kind === "image"
        ? "Choose non-empty photos of 5 MiB or less each."
        : "Choose a non-empty video of 50 MiB or less.");
      return;
    }

    const added = files.map((file, index) => {
      const mimeType = mimeTypes[index];
      const upload = file.type ? file : new File([file], file.name, { type: mimeType, lastModified: file.lastModified });
      const url = URL.createObjectURL(upload);
      previews.current.add(url);
      return { id: url, url, type: kind, mimeType, size: upload.size, file: upload };
    });

    setItems((current) => [...current.filter((item) => item.file), ...added]);
    setChanged(true);
    setError("");
  }

  function remove(id: string) {
    const item = items.find((entry) => entry.id === id);
    if (!item) return;

    if (item.file) {
      URL.revokeObjectURL(item.url);
      previews.current.delete(item.url);
    }

    setItems((current) => current.filter((entry) => entry.id !== id));
    setChanged(true);
    setError("");
  }

  function reset(media: PostMediaAttachment[] = []) {
    previews.current.forEach((url) => URL.revokeObjectURL(url));
    previews.current.clear();
    setItems(media);
    setChanged(false);
    setError("");
  }

  return {
    items,
    error,
    changed,
    kind: items[0]?.type,
    files: items.flatMap((item) => item.file ? [item.file] : []),
    retainedMediaIds: items.filter((item) => !item.file).map((item) => item.id),
    addFiles,
    remove,
    reset,
  };
}
