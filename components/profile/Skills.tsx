"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Plus } from "lucide-react";
import { useId, useState } from "react";
import { useForm } from "react-hook-form";
import { RemoveProfileItem } from "@/components/profile/EditProfile";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogClose, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSkillActions } from "@/hooks/useProfile";
import { getApiError } from "@/lib/axios";
import { skillSchema } from "@/schemas/profile.schema";

export default function Skills({ entries, isOwner }: { entries: string[]; isOwner: boolean }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const { add, remove } = useSkillActions();
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<{ skill: string }>({
    resolver: zodResolver(skillSchema),
    defaultValues: { skill: "" },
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

  async function save({ skill }: { skill: string }) {
    try {
      await add.mutateAsync(skill);
      setOpen(false);
    } catch {
      // Error
    }
  }

  return (
    <section id="skills" className="scroll-mt-32 rounded-2xl border border-border bg-card p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold tracking-tight">Skills</h2>
        {isOwner && (
          <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogTrigger render={<Button variant="outline" size="sm" className="h-9 rounded-full text-primary" />}>
              <Plus aria-hidden="true" />
              Add skill
            </DialogTrigger>
            <DialogContent className="p-5" showCloseButton={!isSubmitting}>
              <DialogHeader className="pr-7">
                <DialogTitle className="text-xl font-semibold">Add skill</DialogTitle>
                <DialogDescription>Choose a skill to display on your profile.</DialogDescription>
              </DialogHeader>
              <form noValidate aria-busy={isSubmitting} onSubmit={handleSubmit(save)} className="grid gap-4">
                <div className="grid gap-2">
                  <Label htmlFor={id + "-skill"}>Skill</Label>
                  <Input
                    id={id + "-skill"}
                    placeholder="e.g. JavaScript"
                    aria-invalid={Boolean(errors.skill)}
                    aria-describedby={errors.skill ? id + "-error" : undefined}
                    className="h-10"
                    {...register("skill")}
                  />
                  {errors.skill && <p id={id + "-error"} className="text-sm text-destructive">{errors.skill.message}</p>}
                </div>
                {add.isError && <p role="alert" className="rounded-lg bg-destructive/5 p-3 text-destructive">{getApiError(add.error)}</p>}
                <div className="flex flex-wrap justify-end gap-2">
                  <DialogClose render={<Button variant="outline" disabled={isSubmitting} />}>Cancel</DialogClose>
                  <Button type="submit" disabled={isSubmitting}>{isSubmitting ? "Saving…" : "Save skill"}</Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>
      {entries.length === 0 ? (
        <p className="rounded-xl bg-muted/60 p-4 text-sm text-muted-foreground">No skills added yet.</p>
      ) : (
        <ul className="flex flex-wrap gap-2">
          {entries.map((skill) => (
            <li
              key={skill}
              className="flex min-h-10 max-w-full items-center gap-1 rounded-full border border-border bg-muted/40 px-3 text-sm font-medium"
            >
              <span className="min-w-0 wrap-anywhere">{skill}</span>
              {isOwner && (
                <RemoveProfileItem
                  label={"Delete skill " + skill}
                  title="Remove skill?"
                  description={skill + " will be removed from your profile."}
                  onRemove={() => remove.mutateAsync(skill)}
                />
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
