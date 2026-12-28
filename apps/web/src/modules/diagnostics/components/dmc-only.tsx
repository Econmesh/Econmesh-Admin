"use client";

import { ShieldAlert } from "lucide-react";
import type { ReactNode } from "react";

import { EmptyState } from "@/components/feedback/empty-state";
import { PageSkeleton } from "@/components/feedback/page-skeleton";
import { useAuth } from "@/hooks/use-auth";

const DMC_OPERATOR_ROLES = new Set(["admin", "dmc_agent"]);

/** Diagnóstico disponível para administradores e agentes DMC. */
export function DmcOnly({ children }: { children: ReactNode }) {
  const { user, isLoading } = useAuth();
  if (isLoading || !user) return <PageSkeleton />;
  if (!DMC_OPERATOR_ROLES.has(user.role)) {
    return (
      <EmptyState
        icon={ShieldAlert}
        title="Acesso restrito"
        description="O Diagnóstico de Maturidade Circular é realizado por administradores e agentes DMC."
      />
    );
  }
  return <>{children}</>;
}
