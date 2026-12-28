"use client";

import { Badge } from "@econmesh-admin/ui/components/badge";
import { Button } from "@econmesh-admin/ui/components/button";
import { Card, CardContent, CardHeader, CardTitle } from "@econmesh-admin/ui/components/card";
import { Input } from "@econmesh-admin/ui/components/input";
import { Skeleton } from "@econmesh-admin/ui/components/skeleton";
import { ClipboardList, Play } from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { EmptyState } from "@/components/feedback/empty-state";
import { ProgressIndicator } from "@/modules/diagnostics/components/progress-indicator";
import { formatDateTime } from "@/modules/diagnostics/lib/rules";
import { formatCnpj, isValidCnpj } from "@/modules/companies/schemas";
import {
  diagnosticsService,
  type DiagnosticAssignmentItem,
  type DiagnosticSummary,
} from "@/services/dmc/diagnostics.service";
import { ApiError } from "@/utils/errors";

export function DiagnosticCompanies() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const ticketFromQuery = searchParams.get("ticket");
  const [items, setItems] = useState<DiagnosticAssignmentItem[] | null>(null);
  const [openDiagnostics, setOpenDiagnostics] = useState<DiagnosticSummary[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [starting, setStarting] = useState<string | null>(null);
  const [showUnregistered, setShowUnregistered] = useState(Boolean(ticketFromQuery));

  useEffect(() => {
    void Promise.all([diagnosticsService.assignments(), diagnosticsService.list()])
      .then(([assignments, diagnostics]) => {
        setItems(assignments.items);
        setOpenDiagnostics(
          diagnostics.items.filter((item) => item.status !== "completed"),
        );
      })
      .catch((err) =>
        setError(
          err instanceof ApiError ? err.message : "Não foi possível carregar as atribuições.",
        ),
      );
  }, []);

  const ticket = items?.find((item) => item.ticket_id === ticketFromQuery) ?? null;

  async function startRegistered(item: DiagnosticAssignmentItem) {
    if (!item.company_id) {
      setShowUnregistered(true);
      router.replace(`/dashboard/diagnosticos?ticket=${item.ticket_id}` as Route);
      return;
    }
    setStarting(item.ticket_id);
    try {
      const detail = await diagnosticsService.start(item.company_id, item.ticket_id);
      router.push(`/dashboard/diagnosticos/${detail.id}` as Route);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Não foi possível iniciar o diagnóstico.");
      setStarting(null);
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Diagnóstico de Maturidade Circular</h1>
          <p className="text-sm text-muted-foreground">
            Solicitações atribuídas a você. Inicie o diagnóstico da empresa, inclusive se ela ainda
            não tiver cadastro.
          </p>
        </div>
        <Button type="button" onClick={() => setShowUnregistered(true)}>
          Iniciar diagnóstico sem cadastro
        </Button>
      </div>

      {error ? (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}

      {showUnregistered ? (
        <UnregisteredDiagnosticForm
          ticket={ticket}
          ticketId={ticketFromQuery}
          onCancel={() => {
            setShowUnregistered(false);
            if (ticketFromQuery) router.replace("/dashboard/diagnosticos" as Route);
          }}
        />
      ) : null}

      {items === null && !error ? (
        <div className="grid gap-4 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-44 rounded-xl" />
          ))}
        </div>
      ) : null}

      {openDiagnostics.length > 0 ? (
        <section className="space-y-3" aria-labelledby="in-progress-title">
          <h2 id="in-progress-title" className="text-lg font-medium">
            Diagnósticos em andamento
          </h2>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {openDiagnostics.map((diagnostic) => (
              <Card key={diagnostic.id} className="rounded-xl">
                <CardContent className="space-y-4 pt-6">
                  <div>
                    <p className="text-xs text-muted-foreground">Empresa</p>
                    <p className="font-medium">{diagnostic.company_name}</p>
                  </div>
                  <ProgressIndicator value={diagnostic.progress} label="Progresso" />
                  <p className="text-xs text-muted-foreground">
                    Última atualização: {formatDateTime(diagnostic.updated_at)}
                  </p>
                  <Link
                    href={`/dashboard/diagnosticos/${diagnostic.id}` as Route}
                    className="inline-flex w-full"
                  >
                    <Button className="w-full" size="lg">
                      Continuar diagnóstico
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      ) : null}

      {items ? (
        <section className="space-y-3" aria-labelledby="assignments-title">
          <h2 id="assignments-title" className="text-lg font-medium">
            Atribuições
          </h2>
          {items.length === 0 ? (
            <EmptyState
              icon={ClipboardList}
              title="Nenhuma solicitação atribuída"
              description="As atribuições de diagnóstico aparecem aqui. Você também pode iniciar um diagnóstico de empresa que ainda não tem cadastro."
            />
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {items.map((item) => (
                <AssignmentCard
                  key={item.ticket_id}
                  item={item}
                  starting={starting === item.ticket_id}
                  onStart={() => void startRegistered(item)}
                />
              ))}
            </div>
          )}
        </section>
      ) : null}
    </div>
  );
}

function AssignmentCard({
  item,
  starting,
  onStart,
}: {
  item: DiagnosticAssignmentItem;
  starting: boolean;
  onStart: () => void;
}) {
  const open = item.open_diagnostic;
  return (
    <Card className="flex flex-col rounded-xl">
      <CardContent className="flex flex-1 flex-col gap-4 pt-6">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-medium leading-snug">
              {item.company_name || item.visitor_name || item.subject}
            </p>
            <Badge variant="outline">
              #{String(item.ticket_number).padStart(4, "0")}
            </Badge>
            {!item.registered ? <Badge variant="warning">Sem cadastro</Badge> : null}
          </div>
          <p className="text-sm text-muted-foreground">{item.subject}</p>
          <p className="text-xs text-muted-foreground">
            {item.visitor_name ?? "Contato"}
            {item.visitor_email ? ` · ${item.visitor_email}` : ""}
          </p>
        </div>

        {open ? (
          <ProgressIndicator value={open.progress} size="sm" label="Em andamento" />
        ) : item.open_by_other_agent ? (
          <p className="rounded-md bg-muted px-3 py-2 text-xs text-muted-foreground">
            Há um diagnóstico em andamento conduzido por outro agente DMC.
          </p>
        ) : null}

        <div className="mt-auto flex flex-col gap-2">
          <Link href={`/dashboard/suporte/${item.ticket_id}` as Route} className="text-xs text-primary hover:underline">
            Abrir atendimento
          </Link>
          {open ? (
            <Link href={`/dashboard/diagnosticos/${open.id}` as Route} className="inline-flex w-full">
              <Button className="w-full" size="lg">
                <ClipboardList aria-hidden />
                Continuar diagnóstico
              </Button>
            </Link>
          ) : (
            <Button
              className="w-full"
              size="lg"
              disabled={item.open_by_other_agent || starting}
              onClick={onStart}
            >
              <Play aria-hidden />
              {starting ? "Iniciando…" : "Iniciar diagnóstico"}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function UnregisteredDiagnosticForm({
  ticket,
  ticketId,
  onCancel,
}: {
  ticket: DiagnosticAssignmentItem | null;
  ticketId: string | null;
  onCancel: () => void;
}) {
  const router = useRouter();
  const [legalName, setLegalName] = useState(ticket?.company_name ?? "");
  const [taxId, setTaxId] = useState("");
  const [email, setEmail] = useState(ticket?.visitor_email ?? "");
  const [phone, setPhone] = useState(ticket?.phone ?? "");
  const [representative, setRepresentative] = useState(ticket?.visitor_name ?? "");
  const [saving, setSaving] = useState(false);
  const [fieldError, setFieldError] = useState<string | null>(null);

  useEffect(() => {
    setLegalName(ticket?.company_name ?? "");
    setEmail(ticket?.visitor_email ?? "");
    setPhone(ticket?.phone ?? "");
    setRepresentative(ticket?.visitor_name ?? "");
  }, [ticket]);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (legalName.trim().length < 2) {
      setFieldError("Informe a razão social.");
      return;
    }
    if (!isValidCnpj(taxId)) {
      setFieldError("CNPJ inválido.");
      return;
    }
    setFieldError(null);
    setSaving(true);
    try {
      const detail = await diagnosticsService.startUnregistered({
        legal_name: legalName.trim(),
        tax_id: taxId.replace(/\D/g, ""),
        email: email.trim() || null,
        phone: phone.replace(/\D/g, "") || null,
        legal_representative: representative.trim() || null,
        ticket_id: ticket?.ticket_id ?? ticketId,
      });
      router.push(`/dashboard/diagnosticos/${detail.id}` as Route);
    } catch (error) {
      toast.error(
        error instanceof ApiError ? error.message : "Não foi possível iniciar o diagnóstico.",
      );
      setSaving(false);
    }
  }

  return (
    <Card className="rounded-xl">
      <CardHeader>
        <CardTitle>Empresa sem cadastro</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={(event) => void submit(event)} className="grid gap-4 md:grid-cols-2">
          <label className="space-y-1 text-sm">
            <span>Razão social</span>
            <Input value={legalName} onChange={(event) => setLegalName(event.target.value)} />
          </label>
          <label className="space-y-1 text-sm">
            <span>CNPJ</span>
            <Input
              inputMode="numeric"
              value={formatCnpj(taxId)}
              onChange={(event) => setTaxId(event.target.value)}
            />
          </label>
          <label className="space-y-1 text-sm">
            <span>Responsável</span>
            <Input
              value={representative}
              onChange={(event) => setRepresentative(event.target.value)}
            />
          </label>
          <label className="space-y-1 text-sm">
            <span>E-mail</span>
            <Input value={email} onChange={(event) => setEmail(event.target.value)} />
          </label>
          <label className="space-y-1 text-sm">
            <span>Telefone</span>
            <Input value={phone} onChange={(event) => setPhone(event.target.value)} />
          </label>
          {fieldError ? (
            <p className="text-sm text-destructive md:col-span-2" role="alert">
              {fieldError}
            </p>
          ) : null}
          <div className="flex flex-wrap gap-2 md:col-span-2">
            <Button type="submit" disabled={saving}>
              {saving ? "Iniciando…" : "Iniciar diagnóstico"}
            </Button>
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancelar
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
