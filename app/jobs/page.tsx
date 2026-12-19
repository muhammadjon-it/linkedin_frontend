"use client";

// Imports
import { BriefcaseBusiness } from "lucide-react";
import { useState } from "react";
import JobCard from "@/components/jobs/JobCard";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useJobs } from "@/hooks/useJobs";
import { getApiError } from "@/lib/axios";
import { workArrangements } from "@/types/job";

const selectClassName = "h-10 w-full min-w-0 rounded-lg border border-input bg-background px-2.5 text-base focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:text-sm";

export default function JobsPage() {
  const jobs = useJobs();
  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [location, setLocation] = useState("");
  const [workArrangement, setWorkArrangement] = useState("");

  // Filters
  const allJobs = jobs.data ?? [];
  const companies = [...new Set(allJobs.map((job) => job.company))].sort((a, b) => a.localeCompare(b));
  const locations = [...new Set(allJobs.map((job) => job.location))].sort((a, b) => a.localeCompare(b));
  const titleQuery = title.trim().toLowerCase();
  const hasFilters = Boolean(title || company || location || workArrangement);
  const filteredJobs = allJobs.filter((job) =>
    job.title.toLowerCase().includes(titleQuery) &&
    (!company || job.company === company) &&
    (!location || job.location === location) &&
    (!workArrangement || job.type === workArrangement),
  );

  function clearFilters() {
    setTitle("");
    setCompany("");
    setLocation("");
    setWorkArrangement("");
  }

  return (
    <div className="grid gap-6">
      <header className="flex items-center gap-4 rounded-2xl border border-[#d8e6f3] bg-[#eaf3fa] px-5 py-6 sm:px-7">
        <div className="grid size-12 shrink-0 place-items-center rounded-xl bg-white text-primary">
          <BriefcaseBusiness className="size-6" aria-hidden="true" />
        </div>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Jobs</h1>
          {jobs.data && (
            <p aria-live="polite" className="mt-1 text-sm text-muted-foreground">
              {filteredJobs.length} {filteredJobs.length === 1 ? "open role" : "open roles"}
            </p>
          )}
        </div>
      </header>

      {allJobs.length > 0 && (
        <section aria-label="Job filters" className="rounded-2xl border border-border bg-card p-5 sm:p-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <label className="grid min-w-0 gap-1.5 text-sm font-medium">
              Job title
              <Input
                className="h-10"
                type="search"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
              />
            </label>
            <label className="grid min-w-0 gap-1.5 text-sm font-medium">
              Company
              <select className={selectClassName} value={company} onChange={(event) => setCompany(event.target.value)}>
                <option value="">All companies</option>
                {companies.map((name) => <option key={name} value={name}>{name}</option>)}
              </select>
            </label>
            <label className="grid min-w-0 gap-1.5 text-sm font-medium">
              Location
              <select className={selectClassName} value={location} onChange={(event) => setLocation(event.target.value)}>
                <option value="">All locations</option>
                {locations.map((name) => <option key={name} value={name}>{name}</option>)}
              </select>
            </label>
            <label className="grid min-w-0 gap-1.5 text-sm font-medium">
              Work arrangement
              <select
                className={selectClassName}
                value={workArrangement}
                onChange={(event) => setWorkArrangement(event.target.value)}
              >
                <option value="">All arrangements</option>
                {workArrangements.map((type) => <option key={type} value={type}>{type}</option>)}
              </select>
            </label>
          </div>
          {hasFilters && (
            <Button type="button" variant="ghost" className="mt-3" onClick={clearFilters}>Clear filters</Button>
          )}
        </section>
      )}

      {jobs.isPending ? (
        <div role="status" className="grid gap-4 md:grid-cols-2">
          <span className="sr-only">Loading jobs…</span>
          <Skeleton className="h-48 rounded-2xl" />
          <Skeleton className="h-48 rounded-2xl" />
        </div>
      ) : jobs.isError ? (
        <Card className="items-start gap-3 rounded-2xl border border-border p-6 ring-0">
          <h2 className="text-lg font-semibold">Jobs unavailable</h2>
          <p role="alert" className="text-sm text-destructive">{getApiError(jobs.error)}</p>
          <Button variant="outline" onClick={() => void jobs.refetch()}>Try again</Button>
        </Card>
      ) : filteredJobs.length === 0 ? (
        <Card className="gap-2 rounded-2xl border border-border p-6 ring-0">
          <h2 className="text-lg font-semibold">{hasFilters ? "No matching jobs" : "No open jobs"}</h2>
          <p className="text-sm text-muted-foreground">
            {hasFilters ? "Try changing or clearing your filters." : "New openings will appear here."}
          </p>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2" aria-label="Job listings">
          {filteredJobs.map((job) => <JobCard key={job.id} job={job} />)}
        </div>
      )}
    </div>
  );
}
