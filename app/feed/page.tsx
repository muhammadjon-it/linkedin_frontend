"use client";

// Imports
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
        {posts && posts.map((post) => <PostCard key={post.id} post={post} />)}
      </section>

      {/* Right sidebar (hidden on small screens) */}
      <aside className="hidden lg:block">
        <RightSidebar />
      </aside>
    </div>
  );
}
