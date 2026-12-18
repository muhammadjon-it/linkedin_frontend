"use client";

// Imports
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLogin } from "@/hooks/useAuth";
import { getApiError } from "@/lib/axios";
import { loginSchema, type LoginFormValues } from "@/schemas/auth.schema";

export default function LoginPage() {
  // State
  const [isHydrated, setIsHydrated] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const login = useLogin();
  const isSubmitting = login.isPending || login.isSuccess;
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  useEffect(() => {
    setIsHydrated(true);
  }, []);

  // Login
  function handleLogin(data: LoginFormValues) {
    if (isHydrated && !isSubmitting) {
      login.mutate(data);
    }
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

      <main className="mx-auto px-4 py-12 sm:py-20">
        <Card className="mx-auto max-w-[430px] gap-7 border border-border py-7 ring-0 sm:py-9">
          <CardHeader className="px-6 sm:px-9">
            <h1 className="text-3xl font-semibold tracking-tight text-foreground">Sign in</h1>
          </CardHeader>

          <CardContent className="px-6 sm:px-9">
            <form method="post" onSubmit={handleSubmit(handleLogin)} noValidate aria-busy={!isHydrated || isSubmitting}>
              <fieldset className="flex min-w-0 flex-col gap-5" disabled={!isHydrated}>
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
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      className="h-12 rounded-lg pr-22 pl-3 text-base"
                      aria-invalid={Boolean(errors.password)}
                      aria-describedby={errors.password ? "password-error" : undefined}
                      {...register("password")}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      className="absolute top-1/2 right-1 h-10 -translate-y-1/2 px-2 text-xs text-primary"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      aria-controls="password"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
                      {showPassword ? "Hide" : "Show"}
                    </Button>
                  </div>
                  {errors.password && (
                    <p id="password-error" role="alert" className="text-sm text-destructive">{errors.password.message}</p>
                  )}
                </div>

                {login.isError && (
                  <p role="alert" className="rounded-lg border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive">
                    {getApiError(login.error)}
                  </p>
                )}

                <Button type="submit" className="h-12 w-full rounded-lg text-sm font-semibold" disabled={isSubmitting}>
                  {isSubmitting ? "Signing in…" : "Sign in"}
                </Button>
              </fieldset>
            </form>
          </CardContent>
        </Card>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          New to LinkedIn Clone?{" "}
          <Link href="/register" className="font-semibold text-primary hover:underline">Create an account</Link>
        </p>
      </main>
    </div>
  );
}
