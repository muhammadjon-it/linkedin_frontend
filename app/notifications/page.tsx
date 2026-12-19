"use client";

// Imports
import { CheckCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import NotificationCard from "@/components/notifications/NotificationCard";
import { useMarkAllAsRead, useNotifications } from "@/hooks/useNotifications";
import { getApiError } from "@/lib/axios";

export default function NotificationsPage() {
  const { data, isLoading, isError, error, refetch } = useNotifications(false);
  const markMutation = useMarkAllAsRead();

  const notifications = data?.notifications;
  const unreadCount = data?.unreadCount ?? 0;

  // Mark all as read
  function handleMarkAll() {
    markMutation.mutate();
  }

  return (
    <section aria-labelledby="notifications-heading" className="mx-auto max-w-2xl px-4 py-6">
      <Card className="p-0">
        {/* Title and button */}
        <div className="flex items-center justify-between gap-2 border-b border-border p-3">
          <h1 id="notifications-heading" className="text-base font-semibold">Notifications</h1>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={unreadCount === 0 || markMutation.isPending}
            onClick={handleMarkAll}
          >
            <CheckCheck className="size-4" />
            Mark all as read
          </Button>
        </div>

        {markMutation.isError && (
          <p role="alert" className="p-3 text-sm text-destructive">{getApiError(markMutation.error)}</p>
        )}

        {/* Loading */}
        {isLoading && (
          <div role="status" className="space-y-2 p-3">
            <span className="sr-only">Loading notifications…</span>
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        )}

        {/* Error */}
        {isError && (
          <CardContent className="space-y-3 text-center">
            <p role="alert" className="text-sm text-destructive">{getApiError(error)}</p>
            <Button type="button" variant="outline" onClick={() => refetch()}>
              Try again
            </Button>
          </CardContent>
        )}

        {/* Empty */}
        {notifications && notifications.length === 0 && (
          <p className="p-6 text-center text-sm text-muted-foreground">
            No notifications yet.
          </p>
        )}

        {/* List */}
        {notifications &&
          notifications.map((item) => <NotificationCard key={item.id} item={item} />)}
      </Card>
    </section>
  );
}
