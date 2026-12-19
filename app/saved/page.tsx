"use client";

import Link from "next/link";
import { ArrowLeft, Bookmark } from "lucide-react";
import PostCard from "@/components/feed/PostCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useSavedPosts } from "@/hooks/usePosts";
import { getApiError } from "@/lib/axios";

export default function SavedPage() {
  const { data: posts, isLoading, isError, error, refetch } = useSavedPosts();

  return (
    <section className="mx-auto w-full max-w-2xl space-y-4">
      <Link href="/feed" className="inline-flex items-center gap-2 rounded-sm text-sm font-medium text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" aria-hidden="true" /> Back to feed
      </Link>

      <Card>
        <CardContent className="flex items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
            <Bookmark className="size-5" aria-hidden="true" />
          </span>
          <div>
            <h1 className="text-lg font-semibold sm:text-xl">Saved posts</h1>
            <p className="text-sm text-muted-foreground">Only you can see the posts you save.</p>
          </div>
        </CardContent>
      </Card>

      {isLoading && (
        <div className="space-y-4" role="status">
          <span className="sr-only">Loading saved posts…</span>
          <Skeleton className="h-44 w-full" />
          <Skeleton className="h-44 w-full" />
        </div>
      )}
      {isError && (
        <Card>
          <CardContent className="space-y-3 text-center">
            <p role="alert" className="text-sm text-destructive">{getApiError(error)}</p>
            <Button type="button" variant="outline" onClick={() => refetch()}>Try again</Button>
          </CardContent>
        </Card>
      )}
      {!isError && posts?.length === 0 && (
        <Card>
          <CardContent className="py-8 text-center">
            <h2 className="font-semibold">No saved posts</h2>
            <p className="mt-1 text-sm text-muted-foreground">Save a post from the feed to find it here later.</p>
          </CardContent>
        </Card>
      )}
      {posts?.map((post) => <PostCard key={post.id} post={post} />)}
    </section>
  );
}
