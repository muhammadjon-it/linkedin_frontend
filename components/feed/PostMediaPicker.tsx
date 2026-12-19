"use client";

import { useId, useState } from "react";
import Image from "next/image";
import { Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import type { usePostMedia } from "@/hooks/usePostMedia";
import type { MediaType } from "@/types/post";
import { getImageUrl } from "./helpers";

const imageAccept = "image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp";
const videoAccept = "video/mp4,video/webm,.mp4,.webm";

interface PostMediaPickerProps {
  draft: ReturnType<typeof usePostMedia>;
  kind?: MediaType;
  disabled?: boolean;
  progress?: number;
}

function MediaPreview({ source, label, kind }: { source: string; label: string; kind: MediaType }) {
  const [failed, setFailed] = useState(false);

  if (!source || failed) {
    return <p className="p-2 text-xs text-muted-foreground">Preview unavailable.</p>;
  }

  if (kind === "image") {
    return <Image src={source} alt={label} fill unoptimized sizes="160px" className="object-cover" onError={() => setFailed(true)} />;
  }

  return <video src={source} aria-label={label} controls playsInline preload="metadata" className="size-full object-contain" onError={() => setFailed(true)} />;
}

export default function PostMediaPicker({ draft, kind, disabled = false, progress }: PostMediaPickerProps) {
  const id = useId();
  const accept = kind === "image" ? imageAccept : kind === "video" ? videoAccept : imageAccept + "," + videoAccept;

  const replacing = draft.retainedMediaIds.length > 0;

  return (
    <div className="min-w-0 space-y-2">
      <div
        className="rounded-lg border border-dashed border-border bg-muted/40 p-3 text-center"
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault();
          if (!disabled) draft.addFiles(event.dataTransfer.files, kind);
        }}
      >
        <input
          id={id}
          className="peer sr-only"
          type="file"
          accept={accept}
          multiple={kind !== "video"}
          disabled={disabled}
          aria-describedby={id + "-help" + (draft.error ? " " + id + "-error" : "")}
          onChange={(event) => {
            const files = event.currentTarget.files;
            if (files) draft.addFiles(files, kind);
            event.currentTarget.value = "";
          }}
        />
        <Label
          htmlFor={id}
          className="inline-flex min-h-10 cursor-pointer rounded-md border border-border bg-card px-3 text-primary hover:bg-accent peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-disabled:cursor-not-allowed peer-disabled:opacity-50"
        >
          <Upload aria-hidden="true" className="size-4" />
          {replacing ? "Choose replacement media" : kind === "image" ? "Choose photos" : kind === "video" ? "Choose a video" : "Choose media"}
        </Label>
        <p id={id + "-help"} className="mt-2 text-xs text-muted-foreground">
          {kind === "image"
            ? "Or drop up to 10 JPG, PNG, or WebP photos, 5 MiB each."
            : kind === "video"
              ? "Or drop one MP4 or WebM video, up to 50 MiB."
              : "Drop up to 10 photos (5 MiB each) or one MP4 or WebM video (50 MiB)."}
        </p>
      </div>

      {disabled && draft.files.length > 0 && (
        <div className="space-y-1">
          <progress aria-label="Upload progress" max={100} value={progress} className="block w-full accent-primary" />
          <p role="status" className="text-xs text-muted-foreground">
            {progress === 100 ? "Processing media..." : progress === undefined ? "Uploading media..." : "Uploading media: " + progress + "%"}
          </p>
        </div>
      )}

      {draft.error && <p id={id + "-error"} role="alert" className="text-sm text-destructive">{draft.error}</p>}

      {draft.items.length > 0 && (
        <ul aria-label="Selected media" className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {draft.items.map((item, index) => {
            const source = item.file ? item.url : getImageUrl(item.url);
            const label = item.file?.name ?? (item.type === "image" ? "Photo " : "Video ") + (index + 1);

            return (
              <li key={item.id} className="min-w-0 rounded-md border border-border bg-card">
                <div className="relative aspect-video overflow-hidden rounded-t-md bg-muted">
                  <MediaPreview source={source} label={label} kind={item.type} />
                </div>
                <div className="flex min-w-0 items-center gap-1 px-2 py-1">
                  <p className="min-w-0 flex-1 truncate text-xs text-muted-foreground" title={label}>{label}</p>
                  <Button
                    type="button"
                    size="icon-sm"
                    variant="ghost"
                    disabled={disabled}
                    aria-label={"Remove " + label}
                    onClick={() => draft.remove(item.id)}
                  >
                    <X aria-hidden="true" className="size-4" />
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
