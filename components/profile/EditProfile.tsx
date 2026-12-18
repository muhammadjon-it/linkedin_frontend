"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil, Trash2 } from "lucide-react";
import { useId, useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogClose, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useUpdateProfile } from "@/hooks/useProfile";
import { getApiError } from "@/lib/axios";
import { profileSchema } from "@/schemas/profile.schema";
import type { ProfileInput, User } from "@/types/user";

const fields = [
  { key: "firstName", label: "First name", autoComplete: "given-name" },
  { key: "lastName", label: "Last name", autoComplete: "family-name" },
  { key: "headline", label: "Headline" },
  { key: "location", label: "Location" },
] as const;

function profileValues(user: User): ProfileInput {
  return {
    firstName: user.firstName,
    lastName: user.lastName,
    headline: user.headline,
    location: user.location,
    about: user.about,
  };
}

export default function EditProfile({ user }: { user: User }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const update = useUpdateProfile();
  const { register, reset, handleSubmit, formState: { errors } } = useForm<ProfileInput>({
    resolver: zodResolver(profileSchema),
    defaultValues: profileValues(user),
  });

  // Form
  function handleOpenChange(nextOpen: boolean) {
    if (update.isPending) return;
    if (nextOpen) {
      reset(profileValues(user));
      update.reset();
    }
    setOpen(nextOpen);
  }

  async function save(data: ProfileInput) {
    try {
      await update.mutateAsync(data);
      setOpen(false);
    } catch {
      // Error
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger render={<Button variant="outline" className="h-10 rounded-full px-4 text-primary" />}>
        <Pencil aria-hidden="true" />
        Edit profile
      </DialogTrigger>
      <DialogContent
        className="max-h-[calc(100dvh-2rem)] overflow-y-auto overscroll-contain p-5 sm:max-w-xl sm:p-6"
        showCloseButton={!update.isPending}
      >
        <DialogHeader className="pr-7">
          <DialogTitle className="text-xl font-semibold">Edit profile</DialogTitle>
          <DialogDescription>Update how your profile appears to other members.</DialogDescription>
        </DialogHeader>
        <form
          noValidate
          onSubmit={handleSubmit(save)}
          aria-busy={update.isPending}
          className="grid gap-4 sm:grid-cols-2"
        >
          {fields.map((field) => {
            const inputId = id + "-" + field.key;
            const error = errors[field.key];

            return (
              <div key={field.key} className="grid gap-2">
                <Label htmlFor={inputId}>{field.label}</Label>
                <Input
                  id={inputId}
                  autoComplete={"autoComplete" in field ? field.autoComplete : undefined}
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
            <Label htmlFor={id + "-about"}>About</Label>
            <Textarea id={id + "-about"} rows={4} {...register("about")} />
          </div>
          {update.isError && (
            <p role="alert" className="rounded-lg bg-destructive/5 p-3 text-destructive sm:col-span-2">
              {getApiError(update.error)}
            </p>
          )}
          <div className="flex flex-wrap justify-end gap-2 pt-1 sm:col-span-2">
            <DialogClose render={<Button variant="outline" disabled={update.isPending} />}>Cancel</DialogClose>
            <Button type="submit" disabled={update.isPending}>
              {update.isPending ? "Saving…" : "Save profile"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

interface RemoveProfileItemProps {
  label: string;
  title: string;
  description: string;
  onRemove: () => Promise<unknown>;
}

// Removal
export function RemoveProfileItem({ label, title, description, onRemove }: RemoveProfileItemProps) {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  function handleOpenChange(nextOpen: boolean) {
    if (pending) return;
    if (nextOpen) setError("");
    setOpen(nextOpen);
  }

  async function remove() {
    setPending(true);
    setError("");
    try {
      await onRemove();
      setOpen(false);
    } catch (error) {
      setError(getApiError(error));
    } finally {
      setPending(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger render={
        <Button
          variant="ghost"
          size="icon-sm"
          className="size-9 text-muted-foreground hover:text-destructive"
          aria-label={label}
        />
      }>
        <Trash2 aria-hidden="true" />
      </DialogTrigger>
      <DialogContent showCloseButton={!pending} className="p-5">
        <DialogHeader className="pr-7">
          <DialogTitle className="text-lg font-semibold">{title}</DialogTitle>
          <DialogDescription className="wrap-anywhere">{description}</DialogDescription>
        </DialogHeader>
        {error && <p role="alert" className="rounded-lg bg-destructive/5 p-3 text-destructive">{error}</p>}
        <div className="flex flex-wrap justify-end gap-2">
          <DialogClose render={<Button variant="outline" disabled={pending} />}>Cancel</DialogClose>
          <Button type="button" variant="destructive" disabled={pending} onClick={remove}>
            {pending ? "Removing…" : "Remove"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
