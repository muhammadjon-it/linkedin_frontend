"use client";

// Imports
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRegister } from "@/hooks/useAuth";
import { getApiError } from "@/lib/axios";
import { registerSchema, type RegisterFormValues } from "@/schemas/auth.schema";

export default function RegisterPage() {
  // State
  const [isHydrated, setIsHydrated] = useState(false);
  const registration = useRegister();
  const isSubmitting = registration.isPending || registration.isSuccess;
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { firstName: "", lastName: "", email: "", password: "", headline: "" },
  });

  useEffect(() => {
    setIsHydrated(true);
  }, []);

  // Register
  function handleRegister(data: RegisterFormValues) {
    if (!isHydrated || isSubmitting) {
      return;
    }

    registration.mutate(data);
  }

  // Render
  return (
    <div className="min-h-dvh bg-background">
      <div className="border-b border-border bg-card">
        <div className="mx-auto flex h-16 max-w-6xl items-center px-5 sm:px-8">
          <Link href="/" className="flex items-center gap-2.5 font-semibold tracking-tight">
            <span
              aria-hidden="true"
              className="grid size-8 place-items-center rounded-md bg-primary text-lg font-bold text-primary-foreground"
            >
              in
            </span>
            <span>LinkedIn Clone</span>
          </Link>
        </div>
      </div>

      <main className="mx-auto px-4 py-8 sm:py-13">
        <Card className="mx-auto max-w-[500px] gap-7 border border-border py-7 ring-0 sm:py-9">
          <CardHeader className="px-6 sm:px-9">
            <h1 className="text-3xl font-semibold tracking-tight text-foreground">Create your account</h1>
          </CardHeader>

          <CardContent className="px-6 sm:px-9">
            <form method="post" onSubmit={handleSubmit(handleRegister)} noValidate aria-busy={!isHydrated || isSubmitting}>
              <fieldset className="flex min-w-0 flex-col gap-5" disabled={!isHydrated}>
                <div className="grid gap-5 sm:grid-cols-2 sm:gap-4">
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="firstName">First name</Label>
                    <Input
                      id="firstName"
                      autoComplete="given-name"
                      className="h-12 rounded-lg px-3 text-base"
                      aria-invalid={Boolean(errors.firstName)}
                      aria-describedby={errors.firstName ? "first-name-error" : undefined}
                      {...register("firstName")}
                    />
                    {errors.firstName && (
                      <p id="first-name-error" role="alert" className="text-sm text-destructive">{errors.firstName.message}</p>
                    )}
                  </div>

                  <div className="flex flex-col gap-2">
                    <Label htmlFor="lastName">Last name</Label>
                    <Input
                      id="lastName"
                      autoComplete="family-name"
                      className="h-12 rounded-lg px-3 text-base"
                      aria-invalid={Boolean(errors.lastName)}
                      aria-describedby={errors.lastName ? "last-name-error" : undefined}
                      {...register("lastName")}
                    />
                    {errors.lastName && (
                      <p id="last-name-error" role="alert" className="text-sm text-destructive">{errors.lastName.message}</p>
                    )}
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    autoComplete="email"
                    className="h-12 rounded-lg px-3 text-base"
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? "email-error" : undefined}
                    {...register("email")}
                  />
                  {errors.email && (
                    <p id="email-error" role="alert" className="text-sm text-destructive">{errors.email.message}</p>
                  )}
                </div>

                <div className="flex flex-col gap-2">
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    autoComplete="new-password"
                    className="h-12 rounded-lg px-3 text-base"
                    aria-invalid={Boolean(errors.password)}
                    aria-describedby={errors.password ? "password-error" : "password-hint"}
                    {...register("password")}
                  />
                  {errors.password ? (
                    <p id="password-error" role="alert" className="text-sm text-destructive">{errors.password.message}</p>
                  ) : (
                    <p id="password-hint" className="text-sm text-muted-foreground">Use at least 8 characters.</p>
                  )}
                </div>

                <div className="flex flex-col gap-2">
                  <Label htmlFor="headline">
                    Headline <span className="font-normal text-muted-foreground">(optional)</span>
                  </Label>
                  <Input
                    id="headline"
                    type="text"
                    autoComplete="organization-title"
                    className="h-12 rounded-lg px-3 text-base"
                    aria-invalid={Boolean(errors.headline)}
                    aria-describedby={errors.headline ? "headline-error" : undefined}
                    {...register("headline")}
                  />
                  {errors.headline && (
                    <p id="headline-error" role="alert" className="text-sm text-destructive">{errors.headline.message}</p>
                  )}
                </div>

                {registration.isError && (
                  <p role="alert" className="rounded-lg border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive">
                    {getApiError(registration.error)}
                  </p>
                )}

                <Button type="submit" className="h-12 w-full rounded-lg text-sm font-semibold" disabled={isSubmitting}>
                  {isSubmitting ? "Creating your account…" : "Create account"}
                </Button>
              </fieldset>
            </form>
          </CardContent>
        </Card>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-primary hover:underline">Sign in</Link>
        </p>
      </main>
    </div>
  );
}
