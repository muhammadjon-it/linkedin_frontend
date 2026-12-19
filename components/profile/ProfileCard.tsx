"use client";

import { Check, MapPin, MessageCircle, UserPlus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import EditProfile from "@/components/profile/EditProfile";
import ProfilePhotoEditor from "@/components/profile/ProfilePhotoEditor";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { useConnectionStatus, useSendRequest } from "@/hooks/useConnections";
import { getApiError } from "@/lib/axios";
import { getProfilePhotoUrl } from "@/lib/utils";
import type { ConnectionStatus } from "@/types/connection";
import type { User } from "@/types/user";

// Connection
function ProfileActions({ userId, status, loading, onRefresh }: {
  userId: string;
  status?: ConnectionStatus["status"];
  loading: boolean;
  onRefresh: () => void;
}) {
  const send = useSendRequest();

  return (
    <div className="grid gap-2">
      <div className="flex flex-wrap items-center gap-2">
        {status === "accepted" ? (
          <Badge variant="secondary" className="h-9 rounded-full px-3 text-primary">
            <Check aria-hidden="true" /> Connected
          </Badge>
        ) : status === "incoming" ? (
          <Link
            href="/network"
            className={buttonVariants({ variant: "outline", className: "h-10 rounded-full px-4 text-primary" })}
          >
            Review request
          </Link>
        ) : status === "pending" ? (
          <Badge variant="secondary" className="h-9 rounded-full px-3 text-primary">
            Pending
          </Badge>
        ) : status === "declined" ? (
          <Badge variant="secondary" className="h-9 rounded-full px-3 text-muted-foreground">
            Declined
          </Badge>
        ) : status === "none" ? (
          <Button type="button" className="h-10 rounded-full px-4" disabled={send.isPending} onClick={() => send.mutate(userId, { onError: onRefresh })}>
            <UserPlus aria-hidden="true" />
            {send.isPending ? "Sending…" : "Connect"}
          </Button>
        ) : loading ? (
          <Button variant="outline" className="h-10 rounded-full px-4" disabled>Checking connection…</Button>
        ) : (
          <Button variant="outline" className="h-10 rounded-full px-4" disabled>Connection unavailable</Button>
        )}
        {status === "accepted" && (
          <Link
            href={`/messages?${new URLSearchParams({ userId })}`}
            className={buttonVariants({ variant: "outline", className: "h-10 rounded-full px-4" })}
          >
            <MessageCircle aria-hidden="true" /> Message
          </Link>
        )}
      </div>
      {send.isError && <p role="alert" className="text-sm text-destructive">{getApiError(send.error)}</p>}
      {send.data?.warning && <p role="status" className="text-sm text-muted-foreground">{send.data.warning}</p>}
    </div>
  );
}

export default function ProfileCard({ user, isOwner }: { user: User; isOwner: boolean }) {
  const name = user.firstName + " " + user.lastName;
  const initials = (user.firstName.charAt(0) + user.lastName.charAt(0)).toUpperCase();
  const coverSrc = getProfilePhotoUrl(user.coverUrl);
  const connection = useConnectionStatus(user.id);
  const count = connection.data?.connectionsCount;

  function refreshConnection() {
    void connection.refetch();
  }

  return (
    <section aria-labelledby="profile-name" className="isolate overflow-hidden rounded-2xl border border-border bg-card">
      <div className="relative h-32 overflow-hidden bg-[#e0ecf8] sm:h-44">
        <div aria-hidden="true" className="absolute inset-y-0 right-0 w-2/5 rounded-l-[5rem] bg-[#bed7ef]" />
        <div aria-hidden="true" className="absolute -right-7 -bottom-16 size-56 rounded-full border-[22px] border-[#d2e4f6] sm:size-72" />
        {coverSrc && (
          <Image
            key={coverSrc}
            src={coverSrc}
            alt=""
            fill
            unoptimized
            sizes="(max-width: 1280px) 100vw, 800px"
            referrerPolicy="no-referrer"
            className="object-cover"
            onError={(event) => { event.currentTarget.hidden = true; }}
          />
        )}
        {isOwner && (
          <ProfilePhotoEditor
            kind="cover"
            photoUrl={user.coverUrl}
            className="absolute top-3 right-3 sm:top-4 sm:right-4"
          />
        )}
      </div>
      <div className="relative grid gap-4 px-5 pb-5 sm:px-7 sm:pb-6">
        <div className="-mt-10 flex flex-wrap items-end justify-between gap-3 sm:-mt-13">
          <div className="relative">
            <Avatar className="size-22 bg-card ring-4 ring-card sm:size-28">
              {user.avatarUrl && <AvatarImage src={user.avatarUrl} alt="" referrerPolicy="no-referrer" />}
              <AvatarFallback className="bg-[#d2e4f6] text-3xl font-semibold text-primary">{initials}</AvatarFallback>
            </Avatar>
            {isOwner && (
              <ProfilePhotoEditor
                kind="avatar"
                photoUrl={user.avatarUrl}
                className="absolute -right-2 -bottom-1"
              />
            )}
          </div>
          {isOwner && <EditProfile user={user} />}
        </div>
        <div className="min-w-0 wrap-anywhere">
          <h1 id="profile-name" className="text-2xl font-semibold tracking-tight sm:text-3xl">{name}</h1>
          {user.headline && <p className="mt-1.5 text-base leading-snug">{user.headline}</p>}
          {user.location && (
            <p className="mt-2 flex items-center gap-1.5 text-sm text-muted-foreground">
              <MapPin className="size-4 shrink-0" aria-hidden="true" />
              <span className="min-w-0">{user.location}</span>
            </p>
          )}
          {count !== undefined ? (
            <p className="mt-2 text-sm font-semibold text-primary">
              {count} {count === 1 ? "connection" : "connections"}
            </p>
          ) : connection.isError ? (
            <Button type="button" variant="link" className="mt-2 p-0" onClick={refreshConnection}>
              Retry connection status
            </Button>
          ) : (
            <p className="mt-2 text-sm text-muted-foreground">Loading connections…</p>
          )}
        </div>
        {!isOwner && (
          <ProfileActions
            userId={user.id}
            status={connection.data?.status}
            loading={connection.isPending}
            onRefresh={refreshConnection}
          />
        )}
      </div>
    </section>
  );
}
