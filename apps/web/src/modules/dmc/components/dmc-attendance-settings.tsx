"use client";

import { Badge } from "@econmesh-admin/ui/components/badge";
import { Button } from "@econmesh-admin/ui/components/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@econmesh-admin/ui/components/card";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import {
  dmcAdminService,
  type AuditEvent,
  type DmcQueue,
  type DmcQueueAgent,
} from "@/services/dmc/dmc.service";
import { ApiError } from "@/utils/errors";

export function DmcAttendanceSettings() {
  const [queue, setQueue] = useState<DmcQueue | null>(null);
  const [audit, setAudit] = useState<AuditEvent[]>([]);

  async function load() {
    const [current, events] = await Promise.all([dmcAdminService.queue(), dmcAdminService.audit()]);
    setQueue(current);
    setAudit(events.items.slice(0, 8));
  }

  useEffect(() => {
    void load().catch(() => toast.error("Não foi possível carregar o atendimento DMC."));
  }, []);

  if (!queue) return null;

  const agents = queue.agents.filter((person) => person.role !== "admin");
  const admins = queue.agents.filter((person) => person.role === "admin");
  const orderLabel = [...agents, ...admins]
    .map((person) => person.name ?? person.email ?? "Pessoa")
    .join(" → ");
  const nextAgent = queue.agents.find((agent) => agent.user_id === queue.next_agent_user_id);

  async function setMode(mode: "manual" | "round_robin") {
    try {
      setQueue(await dmcAdminService.setMode(mode));
      toast.success("Modo de distribuição atualizado.");
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Falha ao salvar o modo.");
    }
  }

  async function move(group: "agent" | "admin", index: number, direction: -1 | 1) {
    const source = group === "admin" ? admins : agents;
    const target = index + direction;
    if (target < 0 || target >= source.length) return;
    const nextGroup = [...source];
    const [item] = nextGroup.splice(index, 1);
    nextGroup.splice(target, 0, item!);
    const ordered = group === "admin" ? [...agents, ...nextGroup] : [...nextGroup, ...admins];
    try {
      setQueue(await dmcAdminService.reorder(ordered.map((person) => person.user_id)));
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Falha ao reordenar.");
    }
  }

  async function toggleAvailability(userId: string, available: boolean) {
    try {
      await dmcAdminService.setAvailability(userId, available);
      await load();
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Falha ao alterar disponibilidade.");
    }
  }

  return (
    <Card className="rounded-xl">
      <CardHeader>
        <CardTitle>Atendimento DMC</CardTitle>
        <CardDescription>
          Distribuição das solicitações de Diagnóstico de Maturidade Circular.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            variant={queue.mode === "manual" ? "default" : "outline"}
            onClick={() => void setMode("manual")}
          >
            Manual
          </Button>
          <Button
            type="button"
            size="sm"
            variant={queue.mode === "round_robin" ? "default" : "outline"}
            onClick={() => void setMode("round_robin")}
          >
            Automática — fila sequencial
          </Button>
        </div>
        <p className="text-sm">
          Fila atual: {orderLabel || "Nenhum agente cadastrado"}
        </p>
        <p className="text-sm text-muted-foreground">
          Próximo: {nextAgent ? (nextAgent.name ?? nextAgent.email) : "Nenhum agente disponível"}
        </p>
        <QueueSection
          title="Agentes DMC"
          people={agents}
          onMove={(index, direction) => void move("agent", index, direction)}
          onToggle={(userId, available) => void toggleAvailability(userId, available)}
        />
        <QueueSection
          title="Administradores"
          people={admins}
          onMove={(index, direction) => void move("admin", index, direction)}
          onToggle={(userId, available) => void toggleAvailability(userId, available)}
        />
        {audit.length > 0 ? (
          <div className="space-y-1 text-xs text-muted-foreground">
            {audit.map((event) => (
              <p key={event.id}>
                {new Date(event.created_at).toLocaleString("pt-BR")} · {event.action}
              </p>
            ))}
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}

function QueueSection({
  title,
  people,
  onMove,
  onToggle,
}: {
  title: string;
  people: DmcQueueAgent[];
  onMove: (index: number, direction: -1 | 1) => void;
  onToggle: (userId: string, available: boolean) => void;
}) {
  const isAdminSection = title === "Administradores";
  return (
    <section className="space-y-2" aria-label={title}>
      <div className="flex items-center gap-2">
        <h3 className="text-sm font-semibold">{title}</h3>
        <Badge variant={isAdminSection ? "secondary" : "default"}>{people.length}</Badge>
      </div>
      {people.length === 0 ? (
        <p className="text-sm text-muted-foreground">Nenhum nesta seção.</p>
      ) : (
        people.map((person, index) => (
          <div
            key={person.user_id}
            className="flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2 text-sm"
          >
            <div>
              <p className="flex items-center gap-2 font-medium">
                {person.name ?? person.email}
                <Badge variant={isAdminSection ? "secondary" : "default"}>
                  {isAdminSection ? "Admin" : "Agente"}
                </Badge>
              </p>
              <p className="text-muted-foreground">
                {person.is_active ? "Ativo" : "Inativo"} · {person.available ? "Disponível" : "Indisponível"} ·{" "}
                {person.open_count} pendentes · {person.in_progress_count} em atendimento
              </p>
            </div>
            <div className="flex gap-2">
              <Button type="button" size="sm" variant="outline" onClick={() => onMove(index, -1)}>
                Subir
              </Button>
              <Button type="button" size="sm" variant="outline" onClick={() => onMove(index, 1)}>
                Descer
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => onToggle(person.user_id, !person.available)}
              >
                {person.available ? "Indisponível" : "Disponível"}
              </Button>
            </div>
          </div>
        ))
      )}
    </section>
  );
}
