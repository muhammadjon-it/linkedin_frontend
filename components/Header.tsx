"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell, BriefcaseBusiness, ChevronDown, House, LogOut, MessageSquare,
  UserRound, UsersRound,
} from "lucide-react";
import NotificationBadge from "@/components/notifications/NotificationBadge";
import MessagingBadge from "@/components/messages/MessagingBadge";
import HeaderSearch from "@/components/search/HeaderSearch";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useLogout } from "@/hooks/useAuth";
import { useAuthStore } from "@/store/authStore";

// Navigation
const links = [
  { href: "/feed", label: "Home", icon: House },
  { href: "/network", label: "My Network", icon: UsersRound },
  { href: "/jobs", label: "Jobs", icon: BriefcaseBusiness },
  { href: "/messages", label: "Messaging", icon: MessageSquare },
  { href: "/notifications", label: "Notifications", icon: Bell },
];

export default function Header() {
  const pathname = usePathname();
  const user = useAuthStore((state) => state.user);
  const handleLogout = useLogout();

  if (!user) {
    return null;
  }

  const name = `${user.firstName} ${user.lastName}`.trim();
  const initials = `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase();
  const profileHref = `/profile/${encodeURIComponent(user.id)}`;

  // Header
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card">
      <div className="mx-auto grid max-w-7xl grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 px-4 sm:px-6 lg:grid-cols-[auto_minmax(12rem,1fr)_auto_auto] lg:gap-x-5">
        <Link
          href="/feed"
          aria-label="LinkedIn Clone home"
          className="col-start-1 row-start-1 my-2.5 inline-flex items-center gap-2 rounded-md outline-offset-4"
        >
          <span
            aria-hidden="true"
            className="grid size-9 place-items-center rounded-md bg-primary text-[22px] leading-none font-bold tracking-tight text-primary-foreground"
          >
            in
          </span>
          <span className="hidden text-sm font-semibold whitespace-nowrap xl:inline">
            LinkedIn Clone
          </span>
        </Link>

        <HeaderSearch key={user.id} />

        <nav
          aria-label="Main navigation"
          className="col-span-full row-start-2 grid grid-cols-5 border-t border-border lg:col-span-1 lg:col-start-3 lg:row-start-1 lg:flex lg:border-t-0"
        >
          {links.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || pathname.startsWith(`${href}/`);

            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-13 flex-col items-center justify-center gap-0.5 border-b-2 px-0.5 text-center text-[10px] font-medium whitespace-nowrap outline-offset-[-3px] hover:bg-muted sm:px-2 sm:text-xs lg:min-h-16 lg:min-w-17 ${active ? "border-primary text-primary" : "border-transparent text-muted-foreground"}`}
              >
                <span className="relative">
                  <Icon className="size-5" aria-hidden="true" />
                  {href === "/messages" && <MessagingBadge />}
                  {href === "/notifications" && <NotificationBadge />}
                </span>
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Profile */}
        <div className="col-start-3 row-start-1 lg:col-start-4 lg:border-l lg:border-border lg:pl-4">
          <DropdownMenu>
            <DropdownMenuTrigger
              aria-label="Profile menu"
              className="flex min-h-11 items-center gap-1.5 rounded-md px-1 text-sm font-medium outline-offset-2 hover:bg-muted"
            >
              <Avatar>
                {user.avatarUrl && <AvatarImage src={user.avatarUrl} alt="" />}
                <AvatarFallback className="bg-primary/10 text-primary">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <span className="hidden max-w-25 truncate lg:inline">{user.firstName}</span>
              <ChevronDown className="size-3.5 text-muted-foreground" aria-hidden="true" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" sideOffset={8} className="w-52 p-1.5">
              <div className="px-2 py-1.5">
                <p className="truncate text-sm font-semibold">{name}</p>
                {user.headline && (
                  <p className="truncate text-xs text-muted-foreground">{user.headline}</p>
                )}
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                render={<Link href={profileHref} />}
                aria-current={pathname === profileHref ? "page" : undefined}
                className="min-h-9 gap-2 px-2"
              >
                <UserRound aria-hidden="true" />
                Profile
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={handleLogout}
                className="min-h-9 gap-2 px-2"
              >
                <LogOut aria-hidden="true" />
                Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
