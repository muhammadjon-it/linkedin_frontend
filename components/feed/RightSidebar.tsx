"use client";

// Imports
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useSendRequest, useSuggestions } from "@/hooks/useConnections";
import { getApiError } from "@/lib/axios";
import { getImageUrl, getInitials } from "./helpers";

export default function RightSidebar() {
  const { data: suggestions, isLoading, isError, error } = useSuggestions();
  const sendMutation = useSendRequest();

  // Connect
  function handleConnect(userId: string) {
    sendMutation.mutate(userId);
  }

  return (
    <Card>
      <CardContent className="space-y-3">
        <h2 className="text-sm font-semibold">People you may know</h2>

        {/* Loading */}
        {isLoading && (
          <div className="space-y-3">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        )}

        {/* Error */}
        {isError && (
          <p className="text-sm text-destructive">{getApiError(error)}</p>
        )}

        {/* Empty */}
        {suggestions && suggestions.length === 0 && (
          <p className="text-sm text-muted-foreground">No suggestions right now.</p>
        )}

        {/* List (first 5 users) */}
        {suggestions &&
          suggestions.slice(0, 5).map((person) => (
            <div key={person.id} className="flex items-center gap-2">
              <Avatar>
                {person.avatarUrl && (
                  <AvatarImage src={getImageUrl(person.avatarUrl)} alt="" />
                )}
                <AvatarFallback className="bg-primary/10 text-primary">
                  {getInitials(person.firstName, person.lastName)}
                </AvatarFallback>
              </Avatar>

              <div className="min-w-0 flex-1">
                <Link
                  href={`/profile/${encodeURIComponent(person.id)}`}
                  className="block truncate text-sm font-semibold hover:underline"
                >
                  {person.firstName} {person.lastName}
                </Link>
                <p className="truncate text-xs text-muted-foreground">
                  {person.headline}
                </p>
              </div>

              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={sendMutation.isPending && sendMutation.variables === person.id}
                onClick={() => handleConnect(person.id)}
              >
                Connect
              </Button>
            </div>
          ))}

        {sendMutation.isError && (
          <p className="text-sm text-destructive">{getApiError(sendMutation.error)}</p>
        )}
      </CardContent>
    </Card>
  );
}