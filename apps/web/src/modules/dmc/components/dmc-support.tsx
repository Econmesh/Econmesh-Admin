"use client";

import { Badge } from "@econmesh-admin/ui/components/badge";
import { Button } from "@econmesh-admin/ui/components/button";
import { Textarea } from "@econmesh-admin/ui/components/textarea";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

import { StartDiagnosticButton } from "@/modules/diagnostics/components/start-diagnostic-button";
import { SupportMessageThread } from "@/modules/support/components/support-message-thread";
import {
  SUPPORT_STATUS_BADGE_VARIANT,
  SUPPORT_STATUS_LABELS,
} from "@/modules/support/schemas";
import {
  dmcAgentService,
  type DmcSupportMessage,
  type DmcTicket,
} from "@/services/dmc/dmc.service";
import type { SupportMessage } from "@/types/api";
import { ApiError } from "@/utils/errors";

const FILTERS = [
  { label: "Todos", value: "" },
  { label: "Pendentes", value: "open" },
  { label: "Em atendimento", value: "in_progress" },
  { label: "Concluídos", value: "closed" },
];

function formatTicketNumber(ticketNumber: number) {
  return `#${String(ticketNumber).padStart(4, "0")}`;
}

function toSupportMessages(messages: DmcSupportMessage[]): SupportMessage[] {
  return messages
    .filter((message) => message.message_type !== "system_event")
    .map((message) => ({
      id: message.id,
      ticket_id: message.ticket_id,
      author_id: message.author_id,
      author_role: message.author_role as SupportMessage["author_role"],
      author_name: message.author_name,
      message_type: message.message_type as SupportMessage["message_type"],
      body: message.body,
      created_at: message.created_at,
    }));
}

export function DmcSupportList() {
  const [status, setStatus] = useState("");
  const [items, setItems] = useState<DmcTicket[]>([]);

  useEffect(() => {
    void dmcAgentService.tickets(status || undefined).then((data) => setItems(data.items));
  }, [status]);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Suporte</h1>
        <p className="text-sm text-muted-foreground">
          Solicitações de contato DMC atribuídas a você.
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        {FILTERS.map((filter) => (
          <Button
            key={filter.label}
            type="button"
            size="sm"
            variant={status === filter.value ? "default" : "outline"}
            onClick={() => setStatus(filter.value)}
          >
            {filter.label}
          </Button>
        ))}
      </div>
      {items.map((ticket) => (
        <Link
          key={ticket.id}
          href={`/dashboard/suporte/${ticket.id}`}
          className="block rounded-xl border px-4 py-3 hover:bg-accent"
        >
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-medium">
              {formatTicketNumber(ticket.ticket_number)} {ticket.subject}
            </p>
            <Badge className="border-transparent bg-orange-500/15 text-orange-700 dark:text-orange-400">
              Solicitação de Contato
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            {ticket.company ?? ticket.visitor_name} · {ticket.status}
          </p>
        </Link>
      ))}
    </div>
  );
}

export function DmcSupportThread({ ticketId }: { ticketId: string }) {
  const [ticket, setTicket] = useState<DmcTicket | null>(null);
  const [messages, setMessages] = useState<SupportMessage[]>([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [closing, setClosing] = useState(false);

  const load = useCallback(async () => {
    const [current, thread] = await Promise.all([
      dmcAgentService.ticket(ticketId),
      dmcAgentService.ticketMessages(ticketId),
    ]);
    setTicket(current);
    setMessages(toSupportMessages(thread));
  }, [ticketId]);

  useEffect(() => {
    setLoading(true);
    void load()
      .catch(() => toast.error("Solicitação fora da sua carteira."))
      .finally(() => setLoading(false));
  }, [load]);

  async function reply(event: React.FormEvent) {
    event.preventDefault();
    if (!text.trim()) return;
    setSending(true);
    try {
      await dmcAgentService.replyTicket(ticketId, text.trim());
      setText("");
      await load();
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Não foi possível responder.");
    } finally {
      setSending(false);
    }
  }

  async function close() {
    if (!confirm("Encerrar este atendimento?")) return;
    setClosing(true);
    try {
      await dmcAgentService.closeTicket(ticketId);
      await load();
      toast.success("Chamado encerrado.");
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Não foi possível concluir.");
    } finally {
      setClosing(false);
    }
  }

  if (loading) {
    return <p className="text-sm text-muted-foreground">Carregando...</p>;
  }

  if (!ticket) {
    return (
      <p className="text-sm text-muted-foreground">
        Chamado não encontrado.{" "}
        <Link href="/dashboard/suporte" className="underline">
          Voltar
        </Link>
      </p>
    );
  }

  const isClosed = ticket.status === "closed";

  return (
    <div className="space-y-4">
      <div className="text-sm text-muted-foreground">
        <Link href="/dashboard/suporte" className="hover:text-foreground">
          Suporte
        </Link>
        {" / "}
        <span>{formatTicketNumber(ticket.ticket_number)}</span>
      </div>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-semibold">
              {formatTicketNumber(ticket.ticket_number)} — {ticket.subject}
            </h1>
            <Badge className="border-transparent bg-orange-500/15 text-orange-700 dark:text-orange-400">
              Solicitação de Contato
            </Badge>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            {ticket.visitor_name ?? "Contato"} · {ticket.visitor_email}
          </p>
          <div className="mt-2 space-y-0.5 text-sm text-muted-foreground">
            {ticket.company ? <p>Empresa: {ticket.company}</p> : null}
            {ticket.position ? <p>Cargo: {ticket.position}</p> : null}
            {ticket.phone ? <p>Telefone: {ticket.phone}</p> : null}
            {ticket.address ? <p>Endereço: {ticket.address}</p> : null}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge
            variant={SUPPORT_STATUS_BADGE_VARIANT[ticket.status] ?? "warning"}
            className={ticket.status === "open" ? "animate-pulse" : undefined}
          >
            {SUPPORT_STATUS_LABELS[ticket.status] ?? ticket.status}
          </Badge>
          <StartDiagnosticButton ticketId={ticket.id} companyId={ticket.company_id} />
          {!isClosed ? (
            <Button variant="destructive" size="sm" onClick={() => void close()} disabled={closing}>
              {closing ? "Encerrando..." : "Encerrar atendimento"}
            </Button>
          ) : null}
        </div>
      </div>

      <div className="flex min-h-[480px] flex-col overflow-hidden rounded-xl border border-border bg-card">
        <div className="flex-1 overflow-y-auto">
          <SupportMessageThread messages={messages} autoScroll />
        </div>
        {!isClosed ? (
          <form onSubmit={(event) => void reply(event)} className="space-y-2 border-t border-border bg-muted/20 p-3">
            <p className="text-xs font-medium text-muted-foreground">Responder ao cliente</p>
            <div className="flex gap-2">
              <Textarea
                value={text}
                onChange={(event) => setText(event.target.value)}
                placeholder="Responder ao cliente..."
                rows={2}
                className="min-h-[56px] resize-none"
              />
              <Button type="submit" disabled={sending || !text.trim()} className="self-end">
                {sending ? "Enviando..." : "Responder"}
              </Button>
            </div>
          </form>
        ) : (
          <p className="border-t px-4 py-3 text-sm text-muted-foreground">Atendimento concluído.</p>
        )}
      </div>
    </div>
  );
}
