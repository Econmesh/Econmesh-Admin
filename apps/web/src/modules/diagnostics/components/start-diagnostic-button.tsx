"use client";

import { Button } from "@econmesh-admin/ui/components/button";
import { Play } from "lucide-react";
import type { Route } from "next";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { diagnosticsService } from "@/services/dmc/diagnostics.service";
import { ApiError } from "@/utils/errors";

export function StartDiagnosticButton({
  ticketId,
  companyId,
  size = "sm",
}: {
  ticketId: string;
  companyId?: string | null;
  size?: "sm" | "lg";
}) {
  const router = useRouter();
  const [starting, setStarting] = useState(false);

  async function start() {
    if (!companyId) {
      router.push(`/dashboard/diagnosticos?ticket=${ticketId}` as Route);
      return;
    }
    setStarting(true);
    try {
      const detail = await diagnosticsService.start(companyId, ticketId);
      router.push(`/dashboard/diagnosticos/${detail.id}` as Route);
    } catch (error) {
      toast.error(
        error instanceof ApiError ? error.message : "Não foi possível iniciar o diagnóstico.",
      );
      setStarting(false);
    }
  }

  return (
    <Button type="button" size={size} disabled={starting} onClick={() => void start()}>
      <Play className="size-4" aria-hidden />
      {starting ? "Iniciando…" : "Iniciar diagnóstico"}
    </Button>
  );
}
