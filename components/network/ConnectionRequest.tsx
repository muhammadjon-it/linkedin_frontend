"use client";

import { Button } from "@/components/ui/button";
import { useRespondToRequest } from "@/hooks/useConnections";
import { useProfile } from "@/hooks/useProfile";
import { getApiError } from "@/lib/axios";
import type { Connection } from "@/types/connection";
import { MemberInfo, type NetworkFeedback } from "./ConnectionCard";

interface ConnectionRequestProps {
  request: Connection;
  onFeedback: NetworkFeedback;
}

// Invitation
export default function ConnectionRequest({ request, onFeedback }: ConnectionRequestProps) {
  const profile = useProfile(request.senderId);
  const response = useRespondToRequest();

  async function handleRequest(action: "accept" | "decline") {
    try {
      const result = await response.mutateAsync({ id: request.id, action });
      const message = action === "accept" ? "Invitation accepted." : "Invitation declined.";
      onFeedback(result.warning ?? message, Boolean(result.warning));
    } catch {
      // Mutation error
    }
  }

  return (
    <article className="px-4 py-4 sm:px-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <MemberInfo id={request.senderId} user={profile.data} loading={profile.isPending} />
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
        <div className="flex shrink-0 flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            className="h-10 px-4"
            disabled={response.isPending}
            onClick={() => void handleRequest("decline")}
          >
            {response.isPending && response.variables?.action === "decline" ? "Declining…" : "Decline"}
          </Button>
          <Button
            type="button"
            className="h-10 px-4"
            disabled={response.isPending}
            onClick={() => void handleRequest("accept")}
          >
            {response.isPending && response.variables?.action === "accept" ? "Accepting…" : "Accept"}
          </Button>
        </div>
      </div>
      {response.isError && <p role="alert" className="mt-2 text-sm text-destructive">{getApiError(response.error)}</p>}
    </article>
  );
}
