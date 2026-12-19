"use client";

// Imports
import { Search, SearchX, UsersRound } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, type ChangeEvent, type FormEvent } from "react";
import SearchCard from "@/components/search/SearchCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cleanSearchQuery, searchMaxLength, usePeopleSearch, useSearchHistory } from "@/hooks/useSearch";
import { getApiError } from "@/lib/axios";

function SearchPeople() {
  const params = useSearchParams();
  const value = (params.get("q") ?? "").slice(0, searchMaxLength);
  const term = cleanSearchQuery(value);
  const input = useRef<HTMLInputElement>(null);
  const { ready, results } = usePeopleSearch(value);
  const { save } = useSearchHistory();

  useEffect(() => {
    const currentValue = (new URLSearchParams(window.location.search).get("q") ?? "").slice(0, searchMaxLength);
    if (input.current && input.current.value !== currentValue) {
      input.current.value = currentValue;
    }
  }, [value]);

  // Search
  function updateSearch(event: ChangeEvent<HTMLInputElement>) {
    const query = event.currentTarget.value;
    const url = new URL(window.location.href);

    if (query.trim()) {
      url.searchParams.set("q", query);
    } else {
      url.searchParams.delete("q");
    }

    window.history.replaceState(null, "", url.pathname + url.search + url.hash);
  }

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = cleanSearchQuery(input.current?.value ?? "");
    if (query) save.mutate({ query });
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
  } else if (!ready || results.isPending) {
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
        {users.map((user) => <SearchCard key={user.id} user={user} onSelect={() => save.mutate({ query: term, targetUserId: user.id })} />)}
      </ul>
    );
  }

  return (
    <div className="mx-auto grid w-full max-w-5xl gap-5 lg:grid-cols-[minmax(0,1fr)_15rem]">
      <div className="min-w-0 space-y-5">
        <section className="rounded-2xl border border-border bg-accent p-5 sm:p-7">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Search people</h1>
          <form onSubmit={handleSearch} role="search" aria-label="Search all people" className="mt-4 sm:mt-5">
            <label htmlFor="people-search" className="sr-only">Name or headline</label>
            <div className="relative min-w-0 flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 z-10 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <Input
                ref={input}
                id="people-search"
                name="q"
                type="search"
                autoComplete="off"
                defaultValue={value}
                maxLength={searchMaxLength}
                onChange={updateSearch}
                placeholder="Name or headline"
                className="h-11 bg-card pl-9"
              />
            </div>
          </form>
          {save.isError && <p role="alert" className="mt-2 text-sm text-destructive">{getApiError(save.error)}</p>}
        </section>

        <section aria-labelledby="people-results" className="overflow-hidden rounded-2xl border border-border bg-card">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-4">
            <h2 id="people-results" className="text-base font-semibold">People</h2>
            {term && ready && results.isSuccess && (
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
