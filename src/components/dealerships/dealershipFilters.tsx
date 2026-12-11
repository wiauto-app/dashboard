import type { DynamicTableFilter } from "../dynamic-table/types";
import { PLAN_STATUS_META } from "./plan/planStatus";
import { DEALERSHIP_PLAN_STATUS_VALUES } from "./schemas/dealership-params.schema";

export const DEALERSHIP_FILTERS: DynamicTableFilter[] = [
  {
    key: "query",
    label: "Buscar",
    type: "text",
    isExternalFilter: true,
    placeholder: "Buscar por nombre, slug o email…",
  },
  {
    key: "plan_status",
    label: "Estado",
    type: "select",
    isExternalFilter: true,
    placeholder: "Todos los estados",
    options: DEALERSHIP_PLAN_STATUS_VALUES.map((status) => ({
      value: status,
      label: PLAN_STATUS_META[status].label,
    })),
  },
];
