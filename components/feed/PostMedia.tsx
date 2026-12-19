"use client";

import { useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Maximize2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import type { PostMediaAttachment } from "@/types/post";
import { getImageUrl } from "./helpers";

function Photo({ src, alt, expanded = false }: { src: string; alt: string; expanded?: boolean }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return <p role="status" className="rounded-md bg-muted p-3 text-sm text-muted-foreground">Image unavailable.</p>;
  }

  return (
    <Image
      src={src}
      alt={alt}
      width={800}
      height={450}
      unoptimized
      referrerPolicy="no-referrer"
      className={expanded ? "h-full max-h-full w-full object-contain" : "h-auto max-h-96 w-full rounded-md object-contain"}
      onError={() => setFailed(true)}
    />
  );
}

function Video({ src }: { src: string }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return <p role="status" className="rounded-md bg-muted p-3 text-sm text-muted-foreground">Video unavailable.</p>;
  }

  return (
    <video
      src={src}
      aria-label="Post video"
      controls
      playsInline
      preload="metadata"
      className="max-h-96 w-full rounded-md bg-neutral-950"
      onError={() => setFailed(true)}
    />
  );
}

interface PostMediaProps {
  media?: PostMediaAttachment[];
  imageUrl?: string;
}

export default function PostMedia({ media = [], imageUrl }: PostMediaProps) {
  const [index, setIndex] = useState(0);
  const video = media.find((item) => item.type === "video");
  if (video) return <Video key={video.id} src={getImageUrl(video.url)} />;

  const photos = media.filter((item) => item.type === "image");
  if (!photos.length) {
    return imageUrl ? <Photo key={imageUrl} src={getImageUrl(imageUrl)} alt="Post image" /> : null;
  }

  const selected = Math.min(index, photos.length - 1);
  const photo = photos[selected];
  const source = getImageUrl(photo.url);
  const label = "Post photo " + (selected + 1);

  function changePhoto(step: number) {
    setIndex((selected + step + photos.length) % photos.length);
  }

  function controls() {
    if (photos.length === 1) return null;

    return (
      <div role="group" aria-label="Photo navigation" className="flex items-center justify-center gap-3 py-2">
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label="Previous photo"
          onClick={() => changePhoto(-1)}
        >
          <ChevronLeft aria-hidden="true" className="size-4" />
        </Button>
        <span role="status" className="text-sm tabular-nums">{selected + 1} / {photos.length}</span>
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label="Next photo"
          onClick={() => changePhoto(1)}
        >
          <ChevronRight aria-hidden="true" className="size-4" />
        </Button>
      </div>
    );
  }

  return (
    <Dialog>
      <div>
        <div className="relative overflow-hidden rounded-md bg-muted">
          <Photo key={photo.id} src={source} alt={label} />
          <DialogTrigger render={
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="absolute top-2 right-2"
              aria-label="View photos full screen"
              disabled={!source}
            />
          }>
            <Maximize2 aria-hidden="true" className="size-4" />
          </DialogTrigger>
        </div>
        {controls()}
      </div>

      <DialogContent
        className="top-0 left-0 flex h-dvh w-dvw max-w-none translate-x-0 translate-y-0 flex-col gap-0 rounded-none bg-card px-4 pt-12 pb-3 ring-0 sm:max-w-none"
        onKeyDown={(event) => {
          if (photos.length < 2) return;
          if (event.key === "ArrowLeft") {
            event.preventDefault();
            changePhoto(-1);
          }
          if (event.key === "ArrowRight") {
            event.preventDefault();
            changePhoto(1);
          }
        }}
      >
        <DialogTitle className="sr-only">Post photos</DialogTitle>
        <DialogDescription className="sr-only">Browse the photos in this post.</DialogDescription>
        <div className="min-h-0 flex-1 overflow-hidden rounded-md bg-neutral-950">
          <Photo key={photo.id} src={source} alt={label} expanded />
        </div>
        {controls()}
      </DialogContent>
    </Dialog>
  );
}
