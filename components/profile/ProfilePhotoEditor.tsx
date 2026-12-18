"use client";

import { Camera, ImageIcon, Upload } from "lucide-react";
import { useEffect, useId, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { useUploadProfilePhoto } from "@/hooks/useProfile";
import { getApiError } from "@/lib/axios";
import { getProfilePhotoUrl } from "@/lib/utils";

const maxSize = 5 * 1024 * 1024;
const imageTypes = ["image/jpeg", "image/png", "image/webp"];

interface Selection {
  file: File;
  url: string;
  ready: boolean;
}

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
  const [selection, setSelection] = useState<Selection | null>(null);
  const [error, setError] = useState("");
  const upload = useUploadProfilePhoto();
  const isAvatar = kind === "avatar";
  const title = isAvatar ? "Change avatar" : "Change cover photo";
  const src = selection?.url || getProfilePhotoUrl(photoUrl);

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

  function handleOpenChange(nextOpen: boolean) {
    if (upload.isPending) return;
    if (!nextOpen) clearSelection();
    setError("");
    setOpen(nextOpen);
  }

  function selectPhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file || upload.isPending) return;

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

  // Save
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selection?.ready || upload.isPending) return;

    setError("");
    try {
      await upload.mutateAsync({ kind, file: selection.file });
      clearSelection();
      setOpen(false);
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
        showCloseButton={!upload.isPending}
      >
        <DialogHeader className="pr-7">
          <DialogTitle className="text-xl font-semibold">{title}</DialogTitle>
          <DialogDescription id={inputId + "-help"}>JPG, JPEG, PNG or WEBP. Up to 5 MB.</DialogDescription>
        </DialogHeader>
        <form onSubmit={save} className="grid gap-4" aria-busy={upload.isPending}>
          <div className="grid min-h-32 place-items-center rounded-xl bg-muted p-3">
            <div className={
              "relative grid place-items-center overflow-hidden bg-accent text-primary/60 " +
              (isAvatar ? "size-28 rounded-full sm:size-36" : "aspect-[3/1] w-full rounded-lg")
            }>
              <ImageIcon aria-hidden="true" className="size-8" />
              {src && (
                <img
                  key={src}
                  src={src}
                  alt={isAvatar ? "Avatar preview" : "Cover photo preview"}
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 size-full object-cover"
                  onLoad={() => {
                    setSelection((current) => current?.url === src ? { ...current, ready: true } : current);
                  }}
                  onError={(event) => {
                    event.currentTarget.hidden = true;
                    if (previewUrl.current !== src) return;
                    clearSelection();
                    setError("This image could not be opened. Choose another file.");
                  }}
                />
              )}
            </div>
          </div>

          <div className="relative flex flex-wrap items-center gap-2">
            <input
              id={inputId}
              name={kind}
              type="file"
              accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
              aria-describedby={inputId + "-help" + (error ? " " + inputId + "-error" : "")}
              aria-invalid={Boolean(error)}
              className="peer sr-only"
              disabled={upload.isPending}
              onChange={selectPhoto}
            />
            <Label
              htmlFor={inputId}
              className="flex min-h-11 cursor-pointer gap-2 rounded-lg border px-3 text-primary hover:bg-muted peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-disabled:cursor-not-allowed peer-disabled:opacity-50"
            >
              <Upload aria-hidden="true" className="size-4" />
              Choose file
            </Label>
            {selection && (
              <p className="min-w-0 text-sm text-muted-foreground wrap-anywhere" role="status">
                {selection.ready ? selection.file.name : "Loading preview…"}
              </p>
            )}
          </div>
          {error && (
            <p id={inputId + "-error"} role="alert" className="rounded-lg bg-destructive/5 p-3 text-sm text-destructive">
              {error}
            </p>
          )}
          <div className="flex flex-wrap justify-end gap-2">
            <Button type="button" variant="outline" disabled={upload.isPending} onClick={() => handleOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={!selection?.ready || upload.isPending}>
              {upload.isPending ? "Saving…" : "Save"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
