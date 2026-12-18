"use client";

import { isAxiosError } from "axios";
import { ArrowRight, UsersRound } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import Education from "@/components/profile/Education";
import Experience from "@/components/profile/Experience";
import ProfileCard from "@/components/profile/ProfileCard";
import Skills from "@/components/profile/Skills";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useProfile } from "@/hooks/useProfile";
import { getApiError } from "@/lib/axios";
import { useAuthStore } from "@/store/authStore";

export default function ProfilePage() {
  const { id } = useParams<{ id: string }>();
  const currentUserId = useAuthStore((state) => state.user?.id);
  const profile = useProfile(id);
  const user = profile.data;

  // Loading
  if (profile.isPending) {
    return (
      <div role="status" className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_17rem]">
        <span className="sr-only">Loading profile…</span>
        <Skeleton className="h-72 rounded-2xl" />
        <Skeleton className="hidden h-48 rounded-2xl lg:block" />
      </div>
    );
  }

  // Error
  if (!user) {
    const notFound = isAxiosError(profile.error) && profile.error.response?.status === 404;

    return (
      <section className="rounded-2xl border border-border bg-card p-6 sm:p-8">
        <h1 className="text-2xl font-semibold tracking-tight">{notFound ? "Profile not found" : "Couldn’t load profile"}</h1>
        <p role="alert" className="mt-2 text-sm text-muted-foreground">{getApiError(profile.error)}</p>
        <div className="mt-5 flex flex-wrap gap-2">
          {!notFound && (
            <Button type="button" disabled={profile.isFetching} onClick={() => void profile.refetch()}>Try again</Button>
          )}
          <Link href="/search" className={buttonVariants({ variant: "outline" })}>Find people</Link>
        </div>
      </section>
    );
  }

  const isOwner = currentUserId === user.id;

  return (
    <div className="grid min-w-0 gap-5 lg:grid-cols-[minmax(0,1fr)_17rem] lg:items-start">
      <div className="min-w-0 space-y-4" key={user.id}>
        <ProfileCard user={user} isOwner={isOwner} />
        <section id="about" className="scroll-mt-32 rounded-2xl border border-border bg-card p-5 sm:p-6">
          <h2 className="mb-3 text-lg font-semibold tracking-tight">About</h2>
          {user.about ? (
            <p className="text-sm leading-relaxed whitespace-pre-wrap wrap-anywhere">{user.about}</p>
          ) : (
            <p className="rounded-xl bg-muted/60 p-4 text-sm text-muted-foreground">No summary added yet.</p>
          )}
        </section>
        <Experience entries={user.experience} isOwner={isOwner} />
        <Education entries={user.education} isOwner={isOwner} />
        <Skills entries={user.skills} isOwner={isOwner} />
      </div>

      <aside className="space-y-4 lg:sticky lg:top-20">
        <nav aria-label="Profile sections" className="hidden rounded-2xl border border-border bg-card p-5 lg:block">
          <h2 className="text-sm font-semibold">On this profile</h2>
          <ul className="mt-3 grid gap-1 text-sm">
            {[
              { id: "about", label: "About" },
              { id: "experience", label: "Experience" },
              { id: "education", label: "Education" },
              { id: "skills", label: "Skills" },
            ].map((item) => (
              <li key={item.id}>
                <a href={"#" + item.id} className="block rounded-md px-2 py-1.5 text-muted-foreground hover:bg-accent hover:text-primary">
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <Link
          href="/network"
          className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4 text-sm font-semibold hover:border-primary/30 hover:text-primary"
        >
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent text-primary">
            <UsersRound className="size-4" aria-hidden="true" />
          </span>
          My network
          <ArrowRight className="ml-auto size-4" aria-hidden="true" />
        </Link>
      </aside>
    </div>
  );
}
