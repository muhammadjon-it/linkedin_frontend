"use client";

import { Camera, ImageIcon, Upload } from "lucide-react";
import Image from "next/image";
import { useEffect, useId, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useUpdateProfile, useUploadProfilePhoto } from "@/hooks/useProfile";
import { getApiError } from "@/lib/axios";
import { getProfilePhotoUrl, normalizeImageUrl } from "@/lib/utils";

const maxSize = 5 * 1024 * 1024;
const imageTypes = ["image/jpeg", "image/png", "image/webp"];

interface Selection {
  file: File;
  url: string;
  ready: boolean;
}

type PhotoSource = "upload" | "url";

interface ProfilePhotoEditorProps {
  kind: "avatar" | "cover";
  photoUrl: string;
  className: string;
}

// Validation
function getImageType(file: File) {
  if (file.type) return file.type;
  if (/\.jpe?g$/i.test(file.name)) return "image/jpeg";
  if (/\.png$/i.test(file.name)) return "image/png";
  if (/\.webp$/i.test(file.name)) return "image/webp";
  return "";
}

export default function ProfilePhotoEditor({ kind, photoUrl, className }: ProfilePhotoEditorProps) {
  const inputId = useId();
  const previewUrl = useRef("");
  const [open, setOpen] = useState(false);
  const [source, setSource] = useState<PhotoSource>("upload");
  const [selection, setSelection] = useState<Selection | null>(null);
  const [imageUrl, setImageUrl] = useState("");
  const [urlPreview, setUrlPreview] = useState("");
  const [urlReady, setUrlReady] = useState(false);
  const [error, setError] = useState("");
  const upload = useUploadProfilePhoto();
  const update = useUpdateProfile();
  const saving = upload.isPending || update.isPending;
  const isAvatar = kind === "avatar";
  const title = isAvatar ? "Change avatar" : "Change cover photo";
  const preview = source === "url" ? urlPreview : selection?.url;
  const src = preview || getProfilePhotoUrl(photoUrl);
  const ready = source === "url" ? urlReady : Boolean(selection?.ready);

  // Preview
  useEffect(() => {
    return () => {
      if (previewUrl.current) URL.revokeObjectURL(previewUrl.current);
    };
  }, []);

  function clearSelection() {
    if (previewUrl.current) URL.revokeObjectURL(previewUrl.current);
    previewUrl.current = "";
    setSelection(null);
  }

  function changeSource(nextSource: PhotoSource) {
    if (source === nextSource) return;
    clearSelection();
    setImageUrl("");
    setUrlPreview("");
    setUrlReady(false);
    setError("");
    setSource(nextSource);
  }

  function handleOpenChange(nextOpen: boolean) {
    if (saving) return;
    if (!nextOpen) {
      clearSelection();
      setSource("upload");
      setImageUrl("");
      setUrlPreview("");
      setUrlReady(false);
    }
    setError("");
    setOpen(nextOpen);
  }

  function selectPhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file || saving) return;

    clearSelection();
    setError("");

    const type = getImageType(file);
    if (!imageTypes.includes(type) || file.size === 0) {
      setError("Choose a valid JPG, JPEG, PNG or WEBP image.");
      return;
    }
    if (file.size > maxSize) {
      setError("The image must be 5 MB or smaller.");
      return;
    }

    const selectedFile = file.type ? file : new File([file], file.name, { type, lastModified: file.lastModified });
    const url = URL.createObjectURL(selectedFile);
    previewUrl.current = url;
    setSelection({ file: selectedFile, url, ready: false });
  }

  function changeImageUrl(value: string) {
    setImageUrl(value);
    setUrlPreview("");
    setUrlReady(false);
    setError("");
  }

  function showUrlPreview() {
    const url = normalizeImageUrl(imageUrl);
    if (!url) {
      setError("Use a valid HTTP or HTTPS image URL.");
      return;
    }
    setError("");
    if (url !== urlPreview) {
      setUrlReady(false);
      setUrlPreview(url);
    }
  }

  // Save
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!ready || saving) return;

    setError("");
    try {
      if (source === "url") {
        await update.mutateAsync(isAvatar ? { avatarUrl: urlPreview } : { coverUrl: urlPreview });
      } else if (selection) {
        await upload.mutateAsync({ kind, file: selection.file });
      }
      handleOpenChange(false);
    } catch (error) {
      setError(getApiError(error));
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger render={
        <Button
          type="button"
          size="icon"
          variant="outline"
          aria-label={title}
          className={"z-10 size-11 rounded-full bg-card text-primary shadow-sm " + className}
        />
      }>
        <Camera aria-hidden="true" className="size-5" />
      </DialogTrigger>
      <DialogContent
        className="max-h-[calc(100dvh-2rem)] overflow-y-auto overscroll-contain p-5 sm:max-w-md sm:p-6"
        showCloseButton={!saving}
      >
        <DialogHeader className="pr-7">
          <DialogTitle className="text-xl font-semibold">{title}</DialogTitle>
          <DialogDescription>Upload a photo or use an image URL.</DialogDescription>
        </DialogHeader>
        <form onSubmit={save} className="grid gap-4" aria-busy={saving} noValidate>
          <div role="group" aria-label="Photo source" className="flex flex-wrap gap-2">
            <Button type="button" variant={source === "upload" ? "default" : "outline"} aria-pressed={source === "upload"} disabled={saving} onClick={() => changeSource("upload")}>
              Upload
            </Button>
            <Button type="button" variant={source === "url" ? "default" : "outline"} aria-pressed={source === "url"} disabled={saving} onClick={() => changeSource("url")}>
              Image URL
            </Button>
          </div>
          <div className="grid min-h-32 place-items-center rounded-xl bg-muted p-3">
            <div className={
              "relative grid place-items-center overflow-hidden bg-accent text-primary/60 " +
              (isAvatar ? "size-28 rounded-full sm:size-36" : "aspect-[3/1] w-full rounded-lg")
            }>
              <ImageIcon aria-hidden="true" className="size-8" />
              {src && (
                <Image
                  key={(preview ? "preview:" : "current:") + src}
                  src={src}
                  alt={isAvatar ? "Avatar preview" : "Cover photo preview"}
                  fill
                  unoptimized
                  loading="eager"
                  sizes={isAvatar ? "144px" : "(max-width: 640px) 90vw, 400px"}
                  referrerPolicy="no-referrer"
                  className="object-cover"
                  onLoad={() => {
                    if (source === "url" && urlPreview === src) {
                      setUrlReady(true);
                    } else {
                      setSelection((current) => current?.url === src ? { ...current, ready: true } : current);
                    }
                  }}
                  onError={(event) => {
                    event.currentTarget.hidden = true;
                    if (source === "url" && urlPreview === src) {
                      setUrlPreview("");
                      setUrlReady(false);
                      setError("This image could not be opened. Check the URL.");
                    } else if (previewUrl.current === src) {
                      clearSelection();
                      setError("This image could not be opened. Choose another file.");
                    }
                  }}
                />
              )}
            </div>
          </div>

          {source === "upload" ? (
            <div className="relative flex flex-wrap items-center gap-2">
              <input
                id={inputId}
                name={kind}
                type="file"
                accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
                aria-describedby={inputId + "-help" + (error ? " " + inputId + "-error" : "")}
                aria-invalid={Boolean(error)}
                className="peer sr-only"
                disabled={saving}
                onChange={selectPhoto}
              />
              <Label
                htmlFor={inputId}
                className="flex min-h-11 cursor-pointer gap-2 rounded-lg border px-3 text-primary hover:bg-muted peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-disabled:cursor-not-allowed peer-disabled:opacity-50"
              >
                <Upload aria-hidden="true" className="size-4" />
                Choose file
              </Label>
              <p id={inputId + "-help"} className="text-xs text-muted-foreground">JPG, JPEG, PNG or WEBP. Up to 5 MB.</p>
              {selection && (
                <p className="min-w-0 text-sm text-muted-foreground wrap-anywhere" role="status">
                  {selection.ready ? selection.file.name : "Loading preview…"}
                </p>
              )}
            </div>
          ) : (
            <div className="grid gap-2">
              <Label htmlFor={inputId + "-url"}>Image URL</Label>
              <div className="flex min-w-0 flex-wrap gap-2">
                <Input
                  id={inputId + "-url"}
                  type="url"
                  placeholder="https://example.com/photo.jpg"
                  className="h-10 min-w-0 flex-1"
                  value={imageUrl}
                  disabled={saving}
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? inputId + "-error" : undefined}
                  onChange={(event) => changeImageUrl(event.target.value)}
                />
                <Button type="button" variant="outline" className="h-10" disabled={saving} onClick={showUrlPreview}>
                  Preview
                </Button>
              </div>
              {urlPreview && !urlReady && <p role="status" className="text-sm text-muted-foreground">Loading preview…</p>}
            </div>
          )}
          {error && (
            <p id={inputId + "-error"} role="alert" className="rounded-lg bg-destructive/5 p-3 text-sm text-destructive">
              {error}
            </p>
          )}
          <div className="flex flex-wrap justify-end gap-2">
            <Button type="button" variant="outline" disabled={saving} onClick={() => handleOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={!ready || saving}>
              {saving ? "Saving…" : "Save"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
