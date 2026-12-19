import { CalendarDays } from "lucide-react";

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export default function JobDate({ createdAt }: { createdAt: string }) {
  if (typeof createdAt !== "string" || !createdAt.trim()) {
    return null;
  }

  const date = new Date(createdAt);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  const label = `${months[date.getUTCMonth()]} ${date.getUTCDate()}, ${date.getUTCFullYear()}`;

  return (
    <span className="inline-flex items-center gap-1.5">
      <CalendarDays className="size-4 shrink-0" aria-hidden="true" />
      Posted <time dateTime={date.toISOString()}>{label}</time>
    </span>
  );
}
