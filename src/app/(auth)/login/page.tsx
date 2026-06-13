"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { Form } from "@/components/ui/form";
import { FormInput } from "@/components/forms/FormInput";
import { ButtonLoader } from "@/components/common/ButtonLoader";
import { ErrorMessage } from "@/components/common/ErrorMessage";
import { loginSchema, type LoginFormData } from "@/validations/auth.schema";
import { authService } from "@/services/auth/auth.service";
import { useAuthStore } from "@/store/auth.store";
import { ROUTES } from "@/shared/constants/routes";

export default function LoginPage() {
  const [error, setError] = useState<string | null>(null);
  const setToken = useAuthStore((s) => s.setToken);
  const router = useRouter();

  const form = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  async function onSubmit(data: LoginFormData) {
    try {
      setError(null);
      const { accessToken } = await authService.login(data);
      setToken(accessToken);
      router.replace(ROUTES.DASHBOARD);
    } catch {
      setError("Invalid email or password. Please try again.");
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-sm space-y-6">
        <div className="space-y-1 text-center">
          <h1 className="text-2xl font-bold tracking-tight">Sign in</h1>
          <p className="text-sm text-muted-foreground">Enter your credentials to continue</p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <ErrorMessage message={error} />

            <FormInput
              control={form.control}
              name="email"
              label="Email"
              type="email"
              placeholder="you@example.com"
            />
            <FormInput
              control={form.control}
              name="password"
              label="Password"
              type="password"
              placeholder="••••••••"
            />

            <ButtonLoader
              type="submit"
              className="w-full"
              loading={form.formState.isSubmitting}
              loadingText="Signing in..."
            >
              Sign in
            </ButtonLoader>
          </form>
        </Form>
      </div>
    </div>
  );
}
