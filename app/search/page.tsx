"use client";

// Imports
import { useQuery } from "@tanstack/react-query";
import { Search, SearchX, UsersRound } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, type FormEvent } from "react";
import { searchUsers } from "@/api/users";
import SearchCard from "@/components/search/SearchCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getApiError } from "@/lib/axios";
import { useAuthStore } from "@/store/authStore";

function SearchPeople() {
  const router = useRouter();
  const params = useSearchParams();
  const term = (params.get("q") ?? "").trim();
  const userId = useAuthStore((state) => state.user?.id);

  // Query
  const results = useQuery({
    queryKey: ["users", "search", userId, term],
    queryFn: ({ signal }) => searchUsers(term, signal),
    enabled: Boolean(userId && term),
  });

  // Search
  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = new FormData(event.currentTarget).get("q");
    const query = typeof value === "string" ? value.trim() : "";

    if (query) {
      router.push("/search?" + new URLSearchParams({ q: query }));
    } else {
      router.push("/search");
    }
  }

  const users = results.data ?? [];
  let content;

  if (!term) {
    content = (
      <div className="px-5 py-10 text-center">
        <Search className="mx-auto mb-3 size-7 text-primary" aria-hidden="true" />
        <p className="text-sm text-muted-foreground">Enter a name or headline to find people.</p>
      </div>
    );
  } else if (results.isPending) {
    content = <p className="px-5 py-9 text-sm text-muted-foreground" role="status">Finding people…</p>;
  } else if (results.isError) {
    content = (
      <div className="px-5 py-7">
        <p className="text-sm text-destructive" role="alert">{getApiError(results.error)}</p>
        <Button className="mt-3" variant="outline" disabled={results.isFetching} onClick={() => void results.refetch()}>
          Try again
        </Button>
      </div>
    );
  } else if (users.length === 0) {
    content = (
      <div className="px-5 py-10 text-center">
        <SearchX className="mx-auto mb-3 size-7 text-primary" aria-hidden="true" />
        <p className="wrap-break-word text-base font-semibold">No people found for “{term}”</p>
        <p className="mt-1 text-sm text-muted-foreground">Try a different name or headline.</p>
      </div>
    );
  } else {
    content = (
      <ul aria-label="Search results" className="divide-y divide-border px-2 py-1 sm:px-3">
        {users.map((user) => <SearchCard key={user.id} user={user} />)}
      </ul>
    );
  }

  return (
    <div className="mx-auto grid w-full max-w-5xl gap-5 lg:grid-cols-[minmax(0,1fr)_15rem]">
      <div className="min-w-0 space-y-5">
        <section className="rounded-2xl border border-border bg-accent p-5 sm:p-7">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Search people</h1>
          <form key={term} onSubmit={handleSearch} role="search" aria-label="Search people" className="mt-4 flex gap-2 sm:mt-5">
            <label htmlFor="people-search" className="sr-only">Name or headline</label>
            <div className="relative min-w-0 flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 z-10 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <Input
                id="people-search"
                name="q"
                type="search"
                defaultValue={term}
                placeholder="Name or headline"
                className="h-11 bg-card pl-9"
              />
            </div>
            <Button type="submit" className="h-11 shrink-0 px-3 sm:px-5">Search</Button>
          </form>
        </section>

        <section aria-labelledby="people-results" className="overflow-hidden rounded-2xl border border-border bg-card">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-4">
            <h2 id="people-results" className="text-base font-semibold">People</h2>
            {term && results.isSuccess && (
              <span className="text-xs tabular-nums text-muted-foreground" role="status">
                {users.length} {users.length === 1 ? "result" : "results"}
              </span>
            )}
          </div>
          {content}
        </section>
      </div>

      <aside className="self-start rounded-2xl border border-border bg-card p-4 sm:p-5">
        <Link href="/network" className="inline-flex items-center gap-2 rounded-md text-sm font-semibold text-primary outline-offset-4 hover:underline">
          <UsersRound className="size-4" aria-hidden="true" />
          My Network
        </Link>
      </aside>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<p role="status" className="py-8 text-sm text-muted-foreground">Loading search…</p>}>
      <SearchPeople />
    </Suspense>
  );
}
