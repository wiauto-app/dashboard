import type { DynamicTableFilter } from "@/components/dynamic-table/types";

export const USERS_FILTERS: DynamicTableFilter[] = [
  { key: "name", label: "Nombre", type: "text", placeholder: "Nombre" },
  { key: "last_name", label: "Apellido", type: "text", placeholder: "Apellido" },
  { key: "email", label: "Email", type: "text", placeholder: "Email" },
];
