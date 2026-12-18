"use client";

import { UserRound, UserRoundPlus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useRemoveConnection, useSendRequest } from "@/hooks/useConnections";
import { useProfile } from "@/hooks/useProfile";
import { getApiError } from "@/lib/axios";
import type { Connection } from "@/types/connection";
import type { User } from "@/types/user";

export type NetworkFeedback = (message: string, warning?: boolean) => void;

interface MemberInfoProps {
  id: string;
  user?: User;
  loading?: boolean;
}

// Member
export function MemberInfo({ id, user, loading = false }: MemberInfoProps) {
  const name = user ? `${user.firstName} ${user.lastName}` : "View profile";
  const initials = user ? `${user.firstName.charAt(0)}${user.lastName.charAt(0)}` : "";

  return (
    <div className="flex min-w-0 items-center gap-3">
      <Avatar className="size-11 shrink-0">
        {user?.avatarUrl && <AvatarImage src={user.avatarUrl} alt="" />}
        <AvatarFallback className="bg-accent font-semibold text-accent-foreground">
          {initials ? initials.toUpperCase() : <UserRound className="size-5" aria-hidden />}
        </AvatarFallback>
      </Avatar>
      <div className="min-w-0">
        {loading ? (
          <p className="text-sm text-muted-foreground" role="status">Loading profile…</p>
        ) : (
          <Link
            href={`/profile/${encodeURIComponent(id)}`}
            className="block truncate font-semibold text-foreground hover:text-primary hover:underline"
          >
            {name}
          </Link>
        )}
        {user?.headline && <p className="truncate text-sm text-muted-foreground">{user.headline}</p>}
      </div>
    </div>
  );
}

interface SuggestionCardProps {
  user: User;
  onFeedback: NetworkFeedback;
}

// Suggestion
export function SuggestionCard({ user, onFeedback }: SuggestionCardProps) {
  const request = useSendRequest();

  async function handleConnect() {
    try {
      const result = await request.mutateAsync(user.id);
      onFeedback(result.warning ?? "Invitation sent.", Boolean(result.warning));
    } catch {
      // Mutation error
    }
  }

  return (
    <article className="flex min-w-0 flex-col gap-3 rounded-xl border border-border bg-card p-4 sm:p-5">
      <MemberInfo id={user.id} user={user} />
      <Button
        type="button"
        variant="outline"
        className="h-10 w-fit min-w-26 gap-2 border-primary/30 px-4 text-primary hover:bg-accent hover:text-primary"
        onClick={handleConnect}
        disabled={request.isPending || request.isSuccess}
      >
        <UserRoundPlus className="size-4" aria-hidden />
        {request.isPending ? "Sending…" : request.isSuccess ? "Request sent" : "Connect"}
      </Button>
      {request.isError && <p role="alert" className="text-sm text-destructive">{getApiError(request.error)}</p>}
    </article>
  );
}

interface ConnectionCardProps {
  connection: Connection;
  viewerId: string;
  onFeedback: NetworkFeedback;
}

// Connection
export default function ConnectionCard({ connection, viewerId, onFeedback }: ConnectionCardProps) {
  const otherId = connection.senderId === viewerId ? connection.receiverId : connection.senderId;
  const profile = useProfile(otherId);
  const remove = useRemoveConnection();
  const [open, setOpen] = useState(false);

  function handleOpenChange(value: boolean) {
    if (!remove.isPending) {
      remove.reset();
      setOpen(value);
    }
  }

  async function handleRemove() {
    try {
      const result = await remove.mutateAsync(connection.id);
      setOpen(false);
      onFeedback(result.message);
    } catch {
      // Mutation error
    }
  }

  return (
    <article className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
      <div className="min-w-0 flex-1">
        <MemberInfo id={otherId} user={profile.data} loading={profile.isPending} />
        {profile.isError && (
          <button
            type="button"
            onClick={() => void profile.refetch()}
            className="mt-1 ml-14 text-sm text-primary underline-offset-4 hover:underline"
          >
            Retry profile
          </button>
        )}
      </div>
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogTrigger render={<Button variant="outline" className="h-10 px-4" />}>Remove</DialogTrigger>
        <DialogContent showCloseButton={!remove.isPending}>
          <DialogHeader>
            <DialogTitle>Remove connection?</DialogTitle>
            <DialogDescription>
              {profile.data
                ? `${profile.data.firstName} ${profile.data.lastName} will be removed from your connections.`
                : "This person will be removed from your connections."}
            </DialogDescription>
          </DialogHeader>
          {remove.isError && <p role="alert" className="text-sm text-destructive">{getApiError(remove.error)}</p>}
          <DialogFooter>
            <DialogClose render={<Button variant="outline" disabled={remove.isPending} />}>Cancel</DialogClose>
            <Button variant="destructive" type="button" onClick={handleRemove} disabled={remove.isPending}>
              {remove.isPending ? "Removing…" : "Remove connection"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </article>
  );
}
