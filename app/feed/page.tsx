"use client";

// Imports
import { useEffect, useRef } from "react";
import Link from "next/link";
import { Bookmark } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import CreatePost from "@/components/feed/CreatePost";
import LeftSidebar from "@/components/feed/LeftSidebar";
import PostCard from "@/components/feed/PostCard";
import RightSidebar from "@/components/feed/RightSidebar";
import { usePosts } from "@/hooks/usePosts";
import { getApiError } from "@/lib/axios";

export default function FeedPage() {
  const { data: posts, isLoading, isError, error, refetch } = usePosts();
  const lastPostHash = useRef("");
  const entries = posts?.flatMap((post) => [
    { post, createdAt: post.createdAt, repost: undefined },
    ...(post.reposts ?? []).map((repost) => ({ post, createdAt: repost.createdAt, repost })),
  ]).sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));

  // Scroll after the matching post has loaded.
  useEffect(() => {
    function scrollToPost() {
      const hash = window.location.hash;
      if (!hash.startsWith("#post-")) {
        lastPostHash.current = "";
        return;
      }
      if (lastPostHash.current === hash) return;

      const post = posts?.find((item) => `#post-${encodeURIComponent(item.id)}` === hash);
      if (!post) return;

      const target = document.getElementById(`post-${post.id}`);
      if (target) {
        target.scrollIntoView({ block: "start" });
        lastPostHash.current = hash;
      }
    }

    scrollToPost();
    window.addEventListener("hashchange", scrollToPost);
    return () => window.removeEventListener("hashchange", scrollToPost);
  }, [posts]);

  return (
    <div className="mx-auto grid max-w-6xl gap-6 px-4 py-6 md:grid-cols-[14rem_minmax(0,1fr)] lg:grid-cols-[14rem_minmax(0,1fr)_18rem]">
      <h1 className="sr-only">Feed</h1>
      {/* Left sidebar (hidden on small screens) */}
      <aside className="hidden md:block">
        <LeftSidebar />
      </aside>

      {/* Center: create post and posts */}
      <section className="min-w-0 space-y-4">
        <CreatePost />
        <Link href="/saved" className="inline-flex items-center gap-2 rounded-lg border bg-card px-3 py-2 text-sm font-medium hover:bg-muted md:hidden">
          <Bookmark className="size-4 text-primary" aria-hidden="true" /> Saved posts
        </Link>

        {/* Loading */}
        {isLoading && (
          <div role="status" className="space-y-4">
            <span className="sr-only">Loading posts…</span>
            <Skeleton className="h-40 w-full" />
            <Skeleton className="h-40 w-full" />
          </div>
        )}

        {/* Error */}
        {isError && (
          <Card>
            <CardContent className="space-y-3 text-center">
              <p role="alert" className="text-sm text-destructive">{getApiError(error)}</p>
              <Button type="button" variant="outline" onClick={() => refetch()}>
                Try again
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Empty */}
        {posts && posts.length === 0 && (
          <Card>
            <CardContent className="text-center text-sm text-muted-foreground">
              No posts yet. Write the first post!
            </CardContent>
          </Card>
        )}

        {/* Posts */}
        {entries?.map(({ post, repost }) => (
          <div
            key={repost ? `repost-${repost.id}` : `post-${post.id}`}
            id={repost ? undefined : `post-${post.id}`}
            className="scroll-mt-32"
          >
            <PostCard post={post} repost={repost} />
          </div>
        ))}
      </section>

      {/* Right sidebar (hidden on small screens) */}
      <aside className="hidden lg:block">
        <RightSidebar />
      </aside>
    </div>
  );
}
