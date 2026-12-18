"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { BriefcaseBusiness, Pencil, Plus } from "lucide-react";
import { useId, useState } from "react";
import { useForm } from "react-hook-form";
import { RemoveProfileItem } from "@/components/profile/EditProfile";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogClose, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useExperienceActions } from "@/hooks/useProfile";
import { getApiError } from "@/lib/axios";
import { experienceSchema } from "@/schemas/profile.schema";
import type { Experience as ExperienceEntry, ExperienceInput } from "@/types/user";

const fields = [
  { key: "title", label: "Title", placeholder: "Frontend Developer" },
  { key: "company", label: "Company", placeholder: "Company name" },
  { key: "startDate", label: "Start date", placeholder: "YYYY-MM" },
  { key: "endDate", label: "End date", placeholder: "Leave blank if ongoing" },
] as const;

function getValues(entry?: ExperienceEntry): ExperienceInput {
  return {
    title: entry?.title ?? "",
    company: entry?.company ?? "",
    startDate: entry?.startDate ?? "",
    endDate: entry?.endDate ?? "",
    description: entry?.description ?? "",
  };
}

// Form
function ExperienceEditor({ entry, onSave }: {
  entry?: ExperienceEntry;
  onSave: (data: ExperienceInput) => Promise<unknown>;
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<ExperienceInput>({
    resolver: zodResolver(experienceSchema),
    defaultValues: getValues(entry),
  });

  function handleOpenChange(nextOpen: boolean) {
    if (isSubmitting) return;
    if (nextOpen) {
      reset(getValues(entry));
      setError("");
    }
    setOpen(nextOpen);
  }

  async function save(data: ExperienceInput) {
    setError("");
    try {
      await onSave(data);
      setOpen(false);
    } catch (error) {
      setError(getApiError(error));
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      {entry ? (
        <DialogTrigger render={
          <Button variant="ghost" size="icon-sm" className="size-9 text-muted-foreground" aria-label={"Edit experience " + entry.title} />
        }>
          <Pencil aria-hidden="true" />
        </DialogTrigger>
      ) : (
        <DialogTrigger render={<Button variant="outline" size="sm" className="h-9 rounded-full text-primary" />}>
          <Plus aria-hidden="true" />
          Add experience
        </DialogTrigger>
      )}
      <DialogContent
        className="max-h-[calc(100dvh-2rem)] overflow-y-auto overscroll-contain p-5 sm:max-w-lg"
        showCloseButton={!isSubmitting}
      >
        <DialogHeader className="pr-7">
          <DialogTitle className="text-xl font-semibold">{entry ? "Edit experience" : "Add experience"}</DialogTitle>
          <DialogDescription>Enter a role and company. Dates and description are optional.</DialogDescription>
        </DialogHeader>
        <form noValidate aria-busy={isSubmitting} onSubmit={handleSubmit(save)} className="grid gap-4 sm:grid-cols-2">
          {fields.map((field) => {
            const inputId = id + "-" + field.key;
            const fieldError = errors[field.key];

            return (
              <div className="grid gap-2" key={field.key}>
                <Label htmlFor={inputId}>{field.label}</Label>
                <Input
                  id={inputId}
                  placeholder={field.placeholder}
                  aria-invalid={Boolean(fieldError)}
                  aria-describedby={fieldError ? inputId + "-error" : undefined}
                  className="h-10"
                  {...register(field.key)}
                />
                {fieldError && <p id={inputId + "-error"} className="text-sm text-destructive">{fieldError.message}</p>}
              </div>
            );
          })}
          <div className="grid gap-2 sm:col-span-2">
            <Label htmlFor={id + "-description"}>Description</Label>
            <Textarea id={id + "-description"} rows={4} {...register("description")} />
          </div>
          {error && <p role="alert" className="rounded-lg bg-destructive/5 p-3 text-destructive sm:col-span-2">{error}</p>}
          <div className="flex flex-wrap justify-end gap-2 sm:col-span-2">
            <DialogClose render={<Button variant="outline" disabled={isSubmitting} />}>Cancel</DialogClose>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Saving…" : "Save experience"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function Experience({ entries, isOwner }: { entries: ExperienceEntry[]; isOwner: boolean }) {
  const { add, update, remove } = useExperienceActions();

  return (
    <section id="experience" className="scroll-mt-32 rounded-2xl border border-border bg-card p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold tracking-tight">Experience</h2>
        {isOwner && <ExperienceEditor onSave={add.mutateAsync} />}
      </div>
      {entries.length === 0 ? (
        <p className="rounded-xl bg-muted/60 p-4 text-sm text-muted-foreground">No experience added yet.</p>
      ) : (
        <ul className="divide-y divide-border">
          {entries.map((entry) => (
            <li key={entry.id} className="flex items-start gap-3 py-4 first:pt-1 last:pb-0 sm:gap-4">
              <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-accent text-primary">
                <BriefcaseBusiness className="size-[19px]" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1 wrap-anywhere">
                <h3 className="font-semibold">{entry.title}</h3>
                <p className="mt-0.5 text-sm text-muted-foreground">{entry.company}</p>
                {(entry.startDate || entry.endDate) && (
                  <p className="mt-1 text-xs text-muted-foreground">
                    {entry.startDate ? entry.startDate + " – " + (entry.endDate || "Present") : "Until " + entry.endDate}
                  </p>
                )}
                {entry.description && <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed">{entry.description}</p>}
              </div>
              {isOwner && (
                <div className="flex shrink-0">
                  <ExperienceEditor entry={entry} onSave={(data) => update.mutateAsync({ id: entry.id, data })} />
                  <RemoveProfileItem
                    label={"Delete experience " + entry.title}
                    title="Remove experience?"
                    description={entry.title + " at " + entry.company + " will be removed from your profile."}
                    onRemove={() => remove.mutateAsync(entry.id)}
                  />
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
