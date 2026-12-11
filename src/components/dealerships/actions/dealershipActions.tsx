import type { DynamicTableAction } from "@/components/dynamic-table/types";
import { deleteRowAction } from "@/components/dynamic-table/deleteResourceDialog";
import { PlanAccessGrantDialog, type PlanGrantTarget } from "@/components/users/planAccessGrantDialog";
import type { DealershipListItem } from "../types/dealership.types";
import { dealershipService } from "../services/dealershipService";
import { SendPlanReminderDialog } from "../plan/sendPlanReminderDialog";

/** El aviso manual solo aplica a planes asignados (grant) ya vigentes o vencidos. */
const canSendPlanReminder = (row: DealershipListItem): boolean =>
  Boolean(row.owner) &&
  row.plan?.source === "grant" &&
  (row.plan_status === "expiring" || row.plan_status === "expired");

/** Owner del concesionario como destino del plan. Null si no tiene owner. */
const toPlanGrantTarget = (row: DealershipListItem): PlanGrantTarget | null => {
  if (!row.owner) return null;
  return {
    id: row.owner.profile_id,
    name: row.owner.name ?? undefined,
    last_name: row.owner.last_name ?? undefined,
    phone_code: row.owner.phone_code,
    phone: row.owner.phone,
    user: { email: row.owner.email ?? "" },
    dealership: { id: row.id, name: row.name, slug: row.slug, role: "owner" },
  };
};

export const dealershipActions = (
  row: DealershipListItem,
  onSuccess?: () => void,
): DynamicTableAction[] => {
  const target = toPlanGrantTarget(row);

  return [
    ...(target
      ? [
          {
            key: `assign-plan-${row.id}`,
            label: "Asignar plan",
            component: <PlanAccessGrantDialog profile={target} onSuccess={onSuccess} />,
          },
        ]
      : []),
    ...(target && canSendPlanReminder(row)
      ? [
          {
            key: `send-plan-reminder-${row.id}`,
            label: "Enviar recordatorio",
            component: (
              <SendPlanReminderDialog
                profile_id={target.id}
                dealership_name={row.name}
                onSuccess={onSuccess}
              />
            ),
          },
        ]
      : []),
    deleteRowAction(row.id, onSuccess, {
      deleteFn: dealershipService.delete,
      title: "Eliminar concesionario",
      description: "¿Estás seguro de querer eliminar este concesionario?",
      successToast: "Concesionario eliminado correctamente",
      errorToast: "Error al eliminar el concesionario",
    }),
  ];
};
