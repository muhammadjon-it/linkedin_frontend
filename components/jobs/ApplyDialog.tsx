"use client";

// Imports
import { zodResolver } from "@hookform/resolvers/zod";
import { CircleCheck } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useApplyForJob } from "@/hooks/useJobs";
import { getApiError } from "@/lib/axios";
import type { Job } from "@/types/job";

// Validation
function isValidCvUrl(value: string) {
  if (!value) {
    return true;
  }

  try {
    const url = new URL(value);
    return /^https?:\/\//i.test(value) && !url.username && !url.password;
  } catch {
    return false;
  }
}

const applicationSchema = z.object({
  coverLetter: z.string().trim(),
  cvUrl: z.string().trim().refine(isValidCvUrl, {
    message: "Enter an HTTP or HTTPS link without sign-in credentials.",
  }),
});

type ApplicationForm = z.infer<typeof applicationSchema>;

export default function ApplyDialog({ job, applied }: { job: Job; applied: boolean }) {
  const [open, setOpen] = useState(false);
  const apply = useApplyForJob(job.id);
  const {
    formState: { errors },
    handleSubmit,
    register,
    reset,
  } = useForm<ApplicationForm>({
    resolver: zodResolver(applicationSchema),
    defaultValues: { coverLetter: "", cvUrl: "" },
  });

  // Dialog
  function handleOpenChange(nextOpen: boolean) {
    if (apply.isPending || (nextOpen && applied)) {
      return;
    }

    if (nextOpen) {
      reset();
      apply.reset();
    }

    setOpen(nextOpen);
  }

  function handleApply(data: ApplicationForm) {
    apply.mutate(data, {
      onSuccess: () => setOpen(false),
    });
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger
        disabled={applied}
        render={<Button className="min-h-11 w-full" />}
      >
        {applied && <CircleCheck aria-hidden="true" />}
        {applied ? "Applied" : "Apply"}
      </DialogTrigger>

      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-2xl p-5 sm:max-w-[30rem] sm:p-6">
        <DialogHeader>
          <DialogTitle className="pr-7 text-xl font-semibold">Apply for {job.title}</DialogTitle>
          <DialogDescription>{job.company}</DialogDescription>
        </DialogHeader>

        <form className="grid gap-5" onSubmit={handleSubmit(handleApply)} noValidate>
          <div className="grid gap-2">
            <Label htmlFor="apply-cover-letter">
              Cover letter <span className="font-normal text-muted-foreground">(optional)</span>
            </Label>
            <Textarea
              id="apply-cover-letter"
              className="min-h-28"
              disabled={apply.isPending}
              {...register("coverLetter")}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="apply-cv-url">
              CV URL <span className="font-normal text-muted-foreground">(optional)</span>
            </Label>
            <Input
              id="apply-cv-url"
              type="url"
              className="min-h-10"
              placeholder="https://example.com/cv.pdf"
              disabled={apply.isPending}
              aria-invalid={Boolean(errors.cvUrl)}
              aria-describedby={errors.cvUrl ? "apply-cv-error" : undefined}
              {...register("cvUrl")}
            />
            {errors.cvUrl && (
              <p id="apply-cv-error" role="alert" className="text-sm text-destructive">
                {errors.cvUrl.message}
              </p>
            )}
          </div>

          {apply.isError && (
            <p role="alert" className="rounded-lg border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive">
              {getApiError(apply.error)}
            </p>
          )}

          <div className="flex flex-wrap justify-end gap-2">
            <Button type="button" variant="outline" disabled={apply.isPending} onClick={() => handleOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={apply.isPending}>
              {apply.isPending ? "Submitting…" : "Submit application"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
