"use client";

// Imports
import { Building2, ChevronRight, CircleCheck, MapPin } from "lucide-react";
import Link from "next/link";
import JobDate from "@/components/jobs/JobDate";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { Job } from "@/types/job";

export default function JobCard({ job }: { job: Job }) {
  return (
    <Card className="h-full gap-0 rounded-2xl border border-border p-5 ring-0 sm:p-6">
      <div className="flex gap-4">
        <div className="grid size-12 shrink-0 place-items-center rounded-xl bg-accent text-primary">
          <Building2 className="size-5" aria-hidden="true" />
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="text-lg leading-snug font-semibold break-words">
            <Link
              className="rounded-sm text-foreground hover:text-primary hover:underline"
              href={"/jobs/" + encodeURIComponent(job.id)}
            >
              {job.title}
            </Link>
          </h2>
          <p className="mt-1 text-sm font-medium break-words text-foreground/80">{job.company}</p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted-foreground">
        <span className="inline-flex min-w-0 items-start gap-1.5">
          <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span className="break-words">{job.location}</span>
        </span>
        <JobDate createdAt={job.createdAt} />
      </div>
      <p className="mt-4 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
        {job.description}
      </p>

      <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-border pt-4">
        {job.type && <Badge variant="secondary" className="h-6">{job.type}</Badge>}
        {job.employmentType && <Badge variant="outline" className="h-6">{job.employmentType}</Badge>}
        {job.applied && (
          <Badge className="h-6 border-emerald-200 bg-emerald-50 text-emerald-800">
            <CircleCheck aria-hidden="true" />
            Applied
          </Badge>
        )}
        <Link
          href={"/jobs/" + encodeURIComponent(job.id)}
          aria-label={"View details for " + job.title}
          className="ml-auto inline-flex min-h-8 items-center gap-1 rounded-sm text-sm font-semibold text-primary hover:underline"
        >
          View job <ChevronRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
    </Card>
  );
}
