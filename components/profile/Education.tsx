"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { GraduationCap, Plus } from "lucide-react";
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
import { useEducationActions } from "@/hooks/useProfile";
import { getApiError } from "@/lib/axios";
import { educationSchema } from "@/schemas/profile.schema";
import type { Education as EducationEntry, EducationInput } from "@/types/user";

const fields = [
  { key: "school", label: "School", placeholder: "School or university" },
  { key: "degree", label: "Degree", placeholder: "Degree or qualification" },
  { key: "fieldOfStudy", label: "Field of study", placeholder: "e.g. Computer Science" },
  { key: "startDate", label: "Start date", placeholder: "YYYY-MM" },
  { key: "endDate", label: "End date", placeholder: "Leave blank if ongoing" },
] as const;

export default function Education({ entries, isOwner }: { entries: EducationEntry[]; isOwner: boolean }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const { add, remove } = useEducationActions();
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<EducationInput>({
    resolver: zodResolver(educationSchema),
    defaultValues: { school: "", degree: "", fieldOfStudy: "", startDate: "", endDate: "", description: "" },
  });

  // Form
  function handleOpenChange(nextOpen: boolean) {
    if (isSubmitting) return;
    if (nextOpen) {
      reset();
      add.reset();
    }
    setOpen(nextOpen);
  }

  async function save(data: EducationInput) {
    try {
      await add.mutateAsync(data);
      setOpen(false);
    } catch {
      // Error
    }
  }

  return (
    <section id="education" className="scroll-mt-32 rounded-2xl border border-border bg-card p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold tracking-tight">Education</h2>
        {isOwner && (
          <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogTrigger render={<Button variant="outline" size="sm" className="h-9 rounded-full text-primary" />}>
              <Plus aria-hidden="true" />
              Add education
            </DialogTrigger>
            <DialogContent
              className="max-h-[calc(100dvh-2rem)] overflow-y-auto overscroll-contain p-5 sm:max-w-lg"
              showCloseButton={!isSubmitting}
            >
              <DialogHeader className="pr-7">
                <DialogTitle className="text-xl font-semibold">Add education</DialogTitle>
                <DialogDescription>Enter a school. The other fields are optional.</DialogDescription>
              </DialogHeader>
              <form noValidate aria-busy={isSubmitting} onSubmit={handleSubmit(save)} className="grid gap-4 sm:grid-cols-2">
                {fields.map((field) => {
                  const inputId = id + "-" + field.key;
                  const error = errors[field.key];

                  return (
                    <div key={field.key} className="grid gap-2">
                      <Label htmlFor={inputId}>{field.label}</Label>
                      <Input
                        id={inputId}
                        placeholder={field.placeholder}
                        aria-invalid={Boolean(error)}
                        aria-describedby={error ? inputId + "-error" : undefined}
                        className="h-10"
                        {...register(field.key)}
                      />
                      {error && <p id={inputId + "-error"} className="text-sm text-destructive">{error.message}</p>}
                    </div>
                  );
                })}
                <div className="grid gap-2 sm:col-span-2">
                  <Label htmlFor={id + "-description"}>Description</Label>
                  <Textarea id={id + "-description"} rows={4} {...register("description")} />
                </div>
                {add.isError && (
                  <p role="alert" className="rounded-lg bg-destructive/5 p-3 text-destructive sm:col-span-2">
                    {getApiError(add.error)}
                  </p>
                )}
                <div className="flex flex-wrap justify-end gap-2 sm:col-span-2">
                  <DialogClose render={<Button variant="outline" disabled={isSubmitting} />}>Cancel</DialogClose>
                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? "Saving…" : "Save education"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>
      {entries.length === 0 ? (
        <p className="rounded-xl bg-muted/60 p-4 text-sm text-muted-foreground">No education added yet.</p>
      ) : (
        <ul className="divide-y divide-border">
          {entries.map((entry) => (
            <li key={entry.id} className="flex items-start gap-3 py-4 first:pt-1 last:pb-0 sm:gap-4">
              <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-accent text-primary">
                <GraduationCap className="size-5" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1 wrap-anywhere">
                <h3 className="font-semibold">{entry.school}</h3>
                {entry.degree && <p className="mt-0.5 text-sm text-muted-foreground">{entry.degree}</p>}
                {entry.fieldOfStudy && <p className="mt-0.5 text-sm text-muted-foreground">{entry.fieldOfStudy}</p>}
                {(entry.startDate || entry.endDate) && (
                  <p className="mt-1 text-xs text-muted-foreground">
                    {entry.startDate ? entry.startDate + " – " + (entry.endDate || "Present") : "Until " + entry.endDate}
                  </p>
                )}
                {entry.description && <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed">{entry.description}</p>}
              </div>
              {isOwner && (
                <RemoveProfileItem
                  label={"Delete education " + entry.school}
                  title="Remove education?"
                  description={entry.school + " will be removed from your profile."}
                  onRemove={() => remove.mutateAsync(entry.id)}
                />
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
