// Imports
import { ChevronRight, MapPin } from "lucide-react";
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { User } from "@/types/user";

export default function SearchCard({ user, onSelect }: { user: User; onSelect?: () => void }) {
  const name = user.firstName + " " + user.lastName;
  const initials = (user.firstName.charAt(0) + user.lastName.charAt(0)).toUpperCase();

  return (
    <li>
      <Link
        href={"/profile/" + encodeURIComponent(user.id)}
        onClick={onSelect}
        aria-label={"View profile of " + name}
        className="group flex items-center gap-3 rounded-xl p-3 outline-offset-2 hover:bg-accent/75 focus-visible:outline-2 focus-visible:outline-primary sm:gap-4 sm:p-4"
      >
        <Avatar className="size-12 sm:size-14">
          {user.avatarUrl && <AvatarImage src={user.avatarUrl} alt="" />}
          <AvatarFallback className="bg-accent font-semibold text-accent-foreground">
            {initials}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <h3 className="wrap-break-word text-base font-semibold text-foreground group-hover:text-primary">
            {name}
          </h3>
          {user.headline && (
            <p className="wrap-break-word text-sm text-muted-foreground">{user.headline}</p>
          )}
          {user.location && (
            <p className="mt-1 flex items-start gap-1.5 text-xs text-muted-foreground">
              <MapPin className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
              <span className="wrap-break-word min-w-0">{user.location}</span>
            </p>
          )}
        </div>
        <span aria-hidden="true" className="hidden text-xs font-semibold text-primary sm:inline">View profile</span>
        <ChevronRight className="size-4 shrink-0 text-primary" aria-hidden="true" />
      </Link>
    </li>
  );
}
