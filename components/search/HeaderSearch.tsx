"use client";

import { Clock3, Search, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { cleanSearchQuery, searchHref, searchMaxLength, usePeopleSearch, useSearchHistory } from "@/hooks/useSearch";
import { getApiError } from "@/lib/axios";
import type { SearchHistoryEntry, SearchUser } from "@/types/search";

const statuses = {
  none: "",
  accepted: "Connected",
  pending: "Pending",
  incoming: "Incoming request",
  declined: "Declined",
};

function PersonAvatar({ person }: { person: NonNullable<SearchHistoryEntry["targetUser"]> }) {
  return (
    <Avatar aria-hidden="true" className="size-8 shrink-0">
      {person.avatarUrl && <AvatarImage src={person.avatarUrl} alt="" />}
      <AvatarFallback>{(person.firstName.charAt(0) + person.lastName.charAt(0)).toUpperCase()}</AvatarFallback>
    </Avatar>
  );
}

export default function HeaderSearch() {
  const router = useRouter();
  const id = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [confirmClear, setConfirmClear] = useState(false);
  const query = cleanSearchQuery(value);
  const { ready, results } = usePeopleSearch(value, open);
  const { history, save, remove } = useSearchHistory(open && !query);
  const people = ready ? (results.data ?? []).slice(0, 6) : [];
  const selected = people[activeIndex];
  const entries = (history.data ?? []).filter((entry) => !remove.isPending || (remove.variables && entry.id !== remove.variables));
  const listId = id + "-results";

  useEffect(() => {
    if (!open || confirmClear) return;

    function handleOutside(event: PointerEvent) {
      if (event.target instanceof Node && !formRef.current?.contains(event.target)) {
        setOpen(false);
        setActiveIndex(-1);
      }
    }

    document.addEventListener("pointerdown", handleOutside);
    return () => document.removeEventListener("pointerdown", handleOutside);
  }, [open, confirmClear]);

  function close() {
    setOpen(false);
    setActiveIndex(-1);
  }

  function record(term: string, targetUserId?: string) {
    save.mutate({ query: term, targetUserId });
    close();
  }

  function profileHref(person: SearchUser) {
    return "/profile/" + encodeURIComponent(person.id);
  }

  function completeSearch() {
    if (!query) return;

    if (open && selected) {
      record(query, selected.id);
      router.push(profileHref(selected));
      return;
    }

    record(query);
    router.push(searchHref(query));
  }

  function moveSelection(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing) return;

    if (event.key === "Enter") {
      event.preventDefault();
      completeSearch();
      return;
    }

    if (event.key === "Escape" && open) {
      event.preventDefault();
      close();
      return;
    }

    if (!open || !people.length || (event.key !== "ArrowDown" && event.key !== "ArrowUp")) return;

    event.preventDefault();
    const step = event.key === "ArrowDown" ? 1 : -1;
    const nextIndex = selected ? (activeIndex + step + people.length) % people.length : step === 1 ? 0 : people.length - 1;
    setActiveIndex(nextIndex);
    document.getElementById(listId + "-" + nextIndex)?.scrollIntoView({ block: "nearest" });
  }

  return (
    <form
      ref={formRef}
      role="search"
      aria-label="Search people"
      className="col-start-2 row-start-1 w-full max-w-sm sm:relative"
      onSubmit={(event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        completeSearch();
      }}
      onBlur={(event) => {
        const target = event.relatedTarget;
        if (!confirmClear && target instanceof HTMLElement &&
            !event.currentTarget.contains(target) && !target.closest("[data-search-history-dialog]")) {
          close();
        }
      }}
    >
      <div className="relative">
        <label htmlFor={id} className="sr-only">Search</label>
        <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          ref={inputRef}
          id={id}
          type="search"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={Boolean(open && query)}
          aria-controls={open && query ? listId : undefined}
          aria-activedescendant={open && selected ? listId + "-" + activeIndex : undefined}
          autoComplete="off"
          placeholder="Search"
          maxLength={searchMaxLength}
          className="h-10 rounded-md bg-muted pl-9"
          value={value}
          onFocus={() => setOpen(true)}
          onClick={() => setOpen(true)}
          onChange={(event) => {
            setValue(event.target.value);
            setActiveIndex(-1);
            setOpen(true);
          }}
          onKeyDown={moveSelection}
        />
      </div>

      {open && (
        <div className="absolute inset-x-3 top-14 z-50 rounded-xl border border-border bg-popover text-popover-foreground shadow-lg sm:inset-x-auto sm:top-full sm:left-0 sm:mt-2 sm:w-96">
          {save.isError && <p role="alert" className="px-3 pt-3 text-sm text-destructive">{getApiError(save.error)}</p>}
          {query ? (
            <>
              {(!ready || results.isPending) && <p role="status" className="p-3 text-sm text-muted-foreground">Searching people…</p>}
              {ready && results.isError && <p role="alert" className="p-3 text-sm text-destructive">{getApiError(results.error)}</p>}
              {ready && results.isSuccess && people.length === 0 && <p role="status" className="p-3 text-sm text-muted-foreground">No results found.</p>}
              <ul id={listId} role="listbox" aria-label="People" aria-busy={!ready || results.isPending} className="max-h-[55dvh] overflow-y-auto">
                {people.map((person, index) => {
                  const status = person.connectionStatus ? statuses[person.connectionStatus] : "";
                  return (
                    <li key={person.id} role="presentation">
                      <Link
                        id={listId + "-" + index}
                        href={profileHref(person)}
                        role="option"
                        tabIndex={-1}
                        aria-selected={index === activeIndex}
                        className={"flex items-center gap-2 p-3 outline-offset-[-2px] hover:bg-muted focus-visible:outline-2 focus-visible:outline-primary " + (index === activeIndex ? "bg-muted" : "")}
                        onClick={() => record(query, person.id)}
                      >
                        <PersonAvatar person={person} />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold">{person.firstName} {person.lastName}</span>
                          {person.headline && <span className="block truncate text-xs text-muted-foreground">{person.headline}</span>}
                        </span>
                        {status && <span className="shrink-0 text-xs text-muted-foreground">{status}</span>}
                      </Link>
                    </li>
                  );
                })}
              </ul>
              <Link href={searchHref(query)} onClick={() => record(query)} className="block rounded-b-xl border-t border-border p-3 text-center text-sm font-semibold text-primary outline-offset-[-2px] hover:bg-muted focus-visible:outline-2 focus-visible:outline-primary">
                See all results
              </Link>
            </>
          ) : (
            <section aria-labelledby={id + "-recent"}>
              <div className="flex min-h-10 items-center justify-between gap-2 px-3 py-1">
                <h2 id={id + "-recent"} className="text-sm font-semibold">Recent searches</h2>
                <Dialog open={confirmClear} onOpenChange={setConfirmClear}>
                  {entries.length > 0 && (
                    <DialogTrigger render={<Button type="button" size="sm" variant="ghost" disabled={remove.isPending} />}>
                      Clear all
                    </DialogTrigger>
                  )}
                  <DialogContent finalFocus={inputRef} data-search-history-dialog>
                      <DialogHeader>
                        <DialogTitle>Clear search history?</DialogTitle>
                        <DialogDescription>This removes all recent searches from your account.</DialogDescription>
                      </DialogHeader>
                      <DialogFooter>
                        <DialogClose render={<Button type="button" variant="outline">Cancel</Button>} />
                        <Button type="button" variant="destructive" onClick={() => {
                          remove.mutate(undefined);
                          setConfirmClear(false);
                        }}>
                          Clear all
                        </Button>
                      </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
              {remove.isError && <p role="alert" className="px-3 text-sm text-destructive">{getApiError(remove.error)}</p>}
              {history.isPending && <p role="status" className="p-3 text-sm text-muted-foreground">Loading search history…</p>}
              {history.isError && <p role="alert" className="p-3 text-sm text-destructive">{getApiError(history.error)}</p>}
              {history.isSuccess && entries.length === 0 && <p role="status" className="p-3 text-sm text-muted-foreground">No recent searches.</p>}
              <ul className="max-h-[55dvh] overflow-y-auto pb-1">
                {entries.map((entry) => (
                  <li key={entry.id} className="flex items-center gap-1 px-2 focus-within:bg-muted hover:bg-muted">
                    <Link
                      href={searchHref(entry.query)}
                      onClick={() => record(entry.query, entry.targetUser?.id)}
                      className="flex min-w-0 flex-1 items-center gap-2 rounded-md px-1 py-2 outline-offset-[-2px] focus-visible:outline-2 focus-visible:outline-primary"
                    >
                      {entry.targetUser ? <PersonAvatar person={entry.targetUser} /> : <Clock3 aria-hidden="true" className="mx-2 size-4 shrink-0 text-muted-foreground" />}
                      <span className="min-w-0">
                        <span className="block truncate text-sm">{entry.targetUser ? entry.targetUser.firstName + " " + entry.targetUser.lastName : entry.query}</span>
                        <time className="block truncate text-xs text-muted-foreground" dateTime={entry.createdAt}>{new Date(entry.createdAt).toLocaleString()}</time>
                      </span>
                    </Link>
                    <Button type="button" variant="ghost" size="icon-sm" aria-label={"Remove search " + entry.query} disabled={remove.isPending} onClick={() => {
                      inputRef.current?.focus();
                      remove.mutate(entry.id);
                    }}>
                      <X aria-hidden="true" className="size-4" />
                    </Button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}
    </form>
  );
}
