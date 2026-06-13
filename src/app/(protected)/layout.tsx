"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useMeQuery } from "@/queries/auth/useMeQuery";
import { useAuthStore } from "@/store/auth.store";
import { PageLoader } from "@/components/common/PageLoader";
import { AppShell } from "@/components/layouts/AppShell";
import { ROUTES } from "@/shared/constants/routes";

export default function ProtectedLayout({ children }: { children: React.ReactNode }) {
  const setUser = useAuthStore((s) => s.setUser);
  const router = useRouter();
  const { data: me, isLoading, isError } = useMeQuery();

  useEffect(() => {
    if (me) setUser(me);
  }, [me, setUser]);

  useEffect(() => {
    if (isError) router.replace(ROUTES.LOGIN);
  }, [isError, router]);

  if (isLoading) return <PageLoader />;
  if (isError) return null;

  return <AppShell>{children}</AppShell>;
}
