import type { DealershipPlanStatus } from "../types/dealership.types";

export interface PlanStatusMeta {
  label: string;
  description: string;
  /** Clases de chip (fondo + texto + borde). */
  chipClass: string;
  /** Color de punto en leyenda. */
  dotClass: string;
}

export const PLAN_STATUS_META: Record<DealershipPlanStatus, PlanStatusMeta> = {
  trial: {
    label: "Periodo de prueba",
    description: "Primer mes gratuito",
    chipClass: "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/10 dark:text-blue-300",
    dotClass: "bg-blue-500",
  },
  active: {
    label: "Activo",
    description: "Suscripción vigente",
    chipClass: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300",
    dotClass: "bg-emerald-500",
  },
  expiring: {
    label: "Próximo a vencer",
    description: "Quedan 7 días o menos",
    chipClass: "bg-amber-50 text-amber-800 border-amber-300 dark:bg-amber-500/10 dark:text-amber-300",
    dotClass: "bg-amber-500",
  },
  expired: {
    label: "Vencido",
    description: "Suscripción finalizada",
    chipClass: "bg-red-50 text-red-700 border-red-200 dark:bg-red-500/10 dark:text-red-300",
    dotClass: "bg-red-500",
  },
  courtesy: {
    label: "Cortesía",
    description: "Plan asignado sin cobro",
    chipClass: "bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-500/10 dark:text-violet-300",
    dotClass: "bg-violet-500",
  },
  none: {
    label: "Sin plan",
    description: "Sin suscripción PRO",
    chipClass: "bg-muted text-muted-foreground border-border",
    dotClass: "bg-muted-foreground",
  },
};
