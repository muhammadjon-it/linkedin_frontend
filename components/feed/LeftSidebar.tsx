"use client";

// Imports
import Link from "next/link";
import { Bookmark } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { useAuthStore } from "@/store/authStore";
import { getImageUrl, getInitials } from "./helpers";

export default function LeftSidebar() {
  const user = useAuthStore((state) => state.user);

  if (!user) {
    return null;
  }

  return (
    <Card>
      <CardContent className="flex flex-col items-center gap-2 text-center">
        <Avatar size="lg">
          {user.avatarUrl && <AvatarImage src={getImageUrl(user.avatarUrl)} alt="" />}
          <AvatarFallback className="bg-primary/10 text-primary">
            {getInitials(user.firstName, user.lastName)}
          </AvatarFallback>
        </Avatar>

        <Link
          href={`/profile/${encodeURIComponent(user.id)}`}
          className="text-sm font-semibold hover:underline"
        >
          {user.firstName} {user.lastName}
        </Link>

        {user.headline && (
          <p className="text-xs break-words text-muted-foreground">{user.headline}</p>
        )}
        {user.location && (
          <p className="text-xs text-muted-foreground">{user.location}</p>
        )}

        <Link href="/saved" className="mt-2 flex w-full items-center gap-2 rounded-lg border-t border-border px-2 py-2 text-left text-sm font-medium hover:bg-muted">
          <Bookmark className="size-4 text-primary" aria-hidden="true" /> Saved posts
        </Link>
      </CardContent>
    </Card>
  );
}
