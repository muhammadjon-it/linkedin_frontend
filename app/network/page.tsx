"use client";

import { ArrowRight, Inbox, Search, UserRoundPlus, UsersRound, X } from "lucide-react";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import ConnectionCard, { SuggestionCard } from "@/components/network/ConnectionCard";
import ConnectionRequest from "@/components/network/ConnectionRequest";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useConnectionRequests, useConnections, useSuggestions } from "@/hooks/useConnections";
import { getApiError } from "@/lib/axios";
import { useAuthStore } from "@/store/authStore";

interface NetworkSectionProps {
  id: string;
  title: string;
  loading: boolean;
  error: unknown;
  retry: () => void;
  empty: boolean;
  emptyMessage: string;
  children: ReactNode;
}

// Section
function NetworkSection({
  id, title, loading, error, retry, empty, emptyMessage, children,
}: NetworkSectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="scroll-mt-32 overflow-hidden rounded-2xl border border-border bg-card lg:scroll-mt-24"
    >
      <div className="border-b border-border px-4 py-4 sm:px-6">
        <h2 id={`${id}-title`} className="text-lg font-semibold tracking-tight">{title}</h2>
      </div>

      {loading ? (
        <div className="flex items-center gap-3 p-4 sm:px-6" role="status">
          <span className="sr-only">Loading {title.toLowerCase()}…</span>
          <Skeleton className="size-11 shrink-0 rounded-full" />
          <div className="min-w-0 flex-1 space-y-2">
            <Skeleton className="h-3 w-28" />
            <Skeleton className="h-3 w-3/5 max-w-52" />
          </div>
        </div>
      ) : error ? (
        <div className="flex flex-wrap items-center justify-between gap-3 p-4 sm:px-6">
          <p className="min-w-0 text-sm text-destructive" role="alert">{getApiError(error)}</p>
          <Button type="button" variant="outline" onClick={retry} className="h-10">Try again</Button>
        </div>
      ) : empty ? (
        <p className="p-4 text-sm text-muted-foreground sm:px-6">{emptyMessage}</p>
      ) : (
        children
      )}
    </section>
  );
}

export default function NetworkPage() {
  const userId = useAuthStore((state) => state.user?.id);
  const requests = useConnectionRequests();
  const connections = useConnections();
  const suggestions = useSuggestions();
  const [feedback, setFeedback] = useState<{ message: string; warning: boolean } | null>(null);

  function handleFeedback(message: string, warning = false) {
    setFeedback({ message, warning });
  }

  const sections = [
    { id: "incoming-requests", label: "Incoming requests", icon: Inbox, count: requests.data?.length },
    { id: "connections", label: "Connections", icon: UsersRound, count: connections.data?.length },
    { id: "suggestions", label: "Suggestions", icon: UserRoundPlus, count: suggestions.data?.length },
  ];

  return (
    <div className="space-y-5 sm:space-y-7">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-primary/15 bg-accent px-5 py-5 sm:px-7 sm:py-6">
        <div className="flex min-w-0 items-center gap-3 sm:gap-4">
          <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground sm:size-14">
            <UsersRound className="size-6 sm:size-7" aria-hidden />
          </span>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">My Network</h1>
        </div>
        <Link
          href="/search"
          className={buttonVariants({ variant: "outline", className: "h-10 gap-2 border-primary/20 bg-card px-4 text-accent-foreground" })}
        >
          <Search className="size-4" aria-hidden />
          Find people
        </Link>
      </div>

      {feedback && (
        <div className={`flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${feedback.warning ? "border-amber-200 bg-amber-50 text-amber-950" : "border-primary/20 bg-accent text-accent-foreground"}`}>
          <p className="min-w-0 break-words" role="status">{feedback.message}</p>
          <button
            type="button"
            className="-m-1 shrink-0 rounded-md p-1 hover:bg-black/5"
            onClick={() => setFeedback(null)}
            aria-label="Dismiss status"
          >
            <X className="size-4" aria-hidden />
          </button>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-[15rem_minmax(0,1fr)] lg:items-start lg:gap-7">
        <aside className="rounded-2xl border border-border bg-card p-2 sm:p-3 lg:sticky lg:top-24">
          <nav aria-label="Network sections" className="grid grid-cols-3 gap-1 lg:grid-cols-1">
            {sections.map(({ id, label, icon: Icon, count }) => (
              <a
                key={id}
                href={`#${id}`}
                className="flex min-w-0 flex-col items-center gap-1 rounded-lg px-1.5 py-2.5 text-center text-xs font-medium hover:bg-accent hover:text-accent-foreground sm:px-2 lg:flex-row lg:gap-2 lg:px-3 lg:text-left lg:text-sm"
              >
                <Icon className="size-4 shrink-0 text-primary" aria-hidden />
                <span>{label}</span>
                {count !== undefined && <span className="text-muted-foreground tabular-nums lg:ml-auto">{count}</span>}
              </a>
            ))}
          </nav>
        </aside>

        <div className="min-w-0 space-y-5">
          <NetworkSection
            id="incoming-requests"
            title="Incoming requests"
            loading={requests.isPending}
            error={requests.error}
            retry={() => void requests.refetch()}
            empty={!requests.data?.length}
            emptyMessage="You have no pending invitations."
          >
            <div className="divide-y divide-border">
              {requests.data?.map((request) => (
                <ConnectionRequest key={request.id} request={request} onFeedback={handleFeedback} />
              ))}
            </div>
          </NetworkSection>

          <NetworkSection
            id="connections"
            title="Connections"
            loading={connections.isPending}
            error={connections.error}
            retry={() => void connections.refetch()}
            empty={!connections.data?.length}
            emptyMessage="Accepted invitations will appear here."
          >
            <div className="divide-y divide-border">
              {userId && connections.data?.map((connection) => (
                <ConnectionCard key={connection.id} connection={connection} viewerId={userId} onFeedback={handleFeedback} />
              ))}
            </div>
          </NetworkSection>

          <NetworkSection
            id="suggestions"
            title="Suggestions"
            loading={suggestions.isPending}
            error={suggestions.error}
            retry={() => void suggestions.refetch()}
            empty={!suggestions.data?.length}
            emptyMessage="No suggestions right now."
          >
            <div className="grid gap-3 p-4 sm:grid-cols-2 sm:p-6">
              {suggestions.data?.map((user) => (
                <SuggestionCard key={user.id} user={user} onFeedback={handleFeedback} />
              ))}
            </div>
          </NetworkSection>
        </div>
      </div>
    </div>
  );
}
