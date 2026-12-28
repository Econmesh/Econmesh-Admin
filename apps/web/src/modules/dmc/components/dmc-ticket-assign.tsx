"use client";

import { Badge } from "@econmesh-admin/ui/components/badge";
import { Button } from "@econmesh-admin/ui/components/button";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { useAuth } from "@/hooks/use-auth";
import { dmcAdminService, type DmcQueueAgent } from "@/services/dmc/dmc.service";
import type { SupportTicket } from "@/types/api";
import { ApiError } from "@/utils/errors";

function isAdmin(person: DmcQueueAgent) {
  return person.role === "admin";
}

function personLabel(person: DmcQueueAgent) {
  const name = person.name ?? person.email ?? "Sem nome";
  const availability = person.available ? "disponível" : "indisponível";
  return `${name} · ${availability}`;
}

export function DmcTicketAssignBox({
  ticket,
  onAssigned,
}: {
  ticket: SupportTicket;
  onAssigned: () => void;
}) {
  const { user } = useAuth();
  const [people, setPeople] = useState<DmcQueueAgent[]>([]);
  const [agentId, setAgentId] = useState(ticket.assigned_agent_id ?? "");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void dmcAdminService.queue().then((queue) => setPeople(queue.agents));
  }, []);

  useEffect(() => {
    setAgentId(ticket.assigned_agent_id ?? "");
  }, [ticket.assigned_agent_id]);

  const agents = useMemo(() => people.filter((person) => !isAdmin(person)), [people]);
  const admins = useMemo(() => people.filter((person) => isAdmin(person)), [people]);
  const assigned = people.find((person) => person.user_id === ticket.assigned_agent_id);
  const assignedIsAdmin = assigned ? isAdmin(assigned) : false;

  async function assign(targetId = agentId) {
    if (!targetId) return;
    setBusy(true);
    try {
      await dmcAdminService.assignTicket(ticket.id, targetId);
      toast.success("Solicitação atribuída.");
      onAssigned();
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Não foi possível atribuir.");
    } finally {
      setBusy(false);
    }
  }

  async function unassign() {
    setBusy(true);
    try {
      await dmcAdminService.unassignTicket(ticket.id);
      toast.success("Solicitação desatribuída.");
      onAssigned();
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Não foi possível desatribuir.");
    } finally {
      setBusy(false);
    }
  }

  const canSelfAssign = Boolean(user?.id) && ticket.assigned_agent_id !== user?.id;

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-xl border px-3 py-2 text-sm">
      <span className="inline-flex items-center gap-2">
        Atribuído a:
        {ticket.assigned_agent_id ? (
          <>
            <Badge variant={assignedIsAdmin ? "secondary" : "default"}>
              {assignedIsAdmin ? "Admin" : "Agente"}
            </Badge>
            <span className="font-medium">
              {assigned?.name ?? assigned?.email ?? ticket.assigned_agent_name ?? "pessoa"}
            </span>
          </>
        ) : (
          <span>não atribuído</span>
        )}
      </span>
      <select
        className="h-9 min-w-56 rounded-md border bg-background px-2"
        value={agentId}
        onChange={(event) => setAgentId(event.target.value)}
        aria-label="Selecionar agente ou administrador"
      >
        <option value="">Selecionar</option>
        {agents.length > 0 ? (
          <optgroup label="Agentes DMC">
            {agents.map((agent) => (
              <option key={agent.user_id} value={agent.user_id}>
                {personLabel(agent)}
              </option>
            ))}
          </optgroup>
        ) : null}
        {admins.length > 0 ? (
          <optgroup label="Administradores">
            {admins.map((admin) => (
              <option key={admin.user_id} value={admin.user_id}>
                {personLabel(admin)}
              </option>
            ))}
          </optgroup>
        ) : null}
      </select>
      <Button type="button" size="sm" disabled={busy || !agentId} onClick={() => void assign()}>
        {ticket.assigned_agent_id ? "Reatribuir" : "Atribuir"}
      </Button>
      {canSelfAssign ? (
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={busy}
          onClick={() => void assign(user!.id)}
        >
          Atribuir a mim
        </Button>
      ) : null}
      {ticket.assigned_agent_id ? (
        <Button type="button" size="sm" variant="outline" disabled={busy} onClick={() => void unassign()}>
          Desatribuir
        </Button>
      ) : null}
    </div>
  );
}
