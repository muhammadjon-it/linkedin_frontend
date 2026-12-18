"use client";

// Imports
import { isAxiosError } from "axios";
import { ArrowLeft, BriefcaseBusiness, Building2, CalendarDays, CircleCheck, MapPin } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import ApplyDialog from "@/components/jobs/ApplyDialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAppliedJob, useJob } from "@/hooks/useJobs";
import { getApiError } from "@/lib/axios";

export default function JobPage() {
  const { id } = useParams<{ id: string }>();

  return (
    <div className="grid gap-5">
      <Link
        href="/jobs"
        className="inline-flex min-h-9 w-fit items-center gap-2 rounded-md text-sm font-semibold text-primary hover:underline"
      >
        <ArrowLeft className="size-4" aria-hidden="true" /> Back to jobs
      </Link>
      <JobContent id={id} />
    </div>
  );
}

function JobContent({ id }: { id: string }) {
  const jobDetails = useJob(id);
  const { data: applied = false } = useAppliedJob(id);

  if (jobDetails.isPending) {
    return (
      <div role="status" className="grid gap-4">
        <span className="sr-only">Loading job…</span>
        <Skeleton className="h-36 rounded-2xl" />
        <Skeleton className="h-52 rounded-2xl" />
      </div>
    );
  }

  if (jobDetails.isError) {
    const notFound = isAxiosError(jobDetails.error) && jobDetails.error.response?.status === 404;

    return (
      <Card className="items-start gap-3 rounded-2xl border border-border p-6 ring-0">
        <h1 className="text-xl font-semibold">{notFound ? "Job not found" : "Job unavailable"}</h1>
        <p role="alert" className="text-sm text-destructive">
          {notFound ? "This opening may no longer be available." : getApiError(jobDetails.error)}
        </p>
        {!notFound && <Button variant="outline" onClick={() => void jobDetails.refetch()}>Try again</Button>}
      </Card>
    );
  }

  const job = jobDetails.data;
  const postedDate = new Date(job.createdAt);
  const posted = Number.isNaN(postedDate.getTime())
    ? ""
    : new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" }).format(postedDate);

  return (
    <>
      <header className="rounded-2xl border border-[#d8e6f3] bg-[#eaf3fa] p-5 sm:p-7">
        <div className="flex items-start gap-4">
          <div className="grid size-12 shrink-0 place-items-center rounded-xl bg-white text-primary sm:size-14">
            <Building2 className="size-6" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium break-words text-muted-foreground">{job.company}</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight break-words sm:text-3xl">{job.title}</h1>
          </div>
        </div>
        <p className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="size-4" aria-hidden="true" /> {job.location}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <BriefcaseBusiness className="size-4" aria-hidden="true" /> {job.type}
          </span>
          {posted && (
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="size-4" aria-hidden="true" />
              Posted <time dateTime={job.createdAt}>{posted}</time>
            </span>
          )}
        </p>
      </header>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <aside className="lg:sticky lg:top-24 lg:col-start-2 lg:row-start-1">
          <Card className="gap-4 rounded-2xl border border-border p-5 ring-0">
            <h2 className="text-lg font-semibold">Application</h2>
            {applied && (
              <p role="status" className="flex items-start gap-2 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900">
                <CircleCheck className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                You have applied for this job.
              </p>
            )}
            <ApplyDialog key={job.id} job={job} applied={applied} />
          </Card>
        </aside>

        <div className="grid min-w-0 gap-5 lg:col-start-1 lg:row-start-1">
          <Card className="gap-3 rounded-2xl border border-border p-5 ring-0 sm:p-6">
            <h2 className="text-lg font-semibold">About the role</h2>
            <p className="text-sm leading-relaxed whitespace-pre-wrap break-words text-muted-foreground">
              {job.description}
            </p>
          </Card>
          <Card className="gap-3 rounded-2xl border border-border p-5 ring-0 sm:p-6">
            <h2 className="text-lg font-semibold">Requirements</h2>
            {job.requirements.length > 0 ? (
              <ul className="grid gap-2 text-sm text-muted-foreground">
                {job.requirements.map((requirement, index) => (
                  <li key={index} className="flex items-start gap-2.5">
                    <span className="mt-1.5 size-2 shrink-0 rounded-full bg-primary/60" aria-hidden="true" />
                    <span className="break-words">{requirement}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">No requirements are listed for this role.</p>
            )}
          </Card>
        </div>
      </div>
    </>
  );
}
