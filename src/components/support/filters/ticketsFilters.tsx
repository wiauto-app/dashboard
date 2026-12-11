import { TicketCategoriesSelector } from "@/components/dynamicSelectors/ticketCategoriesSelector";
import { TicketStatusSelector } from "@/components/dynamicSelectors/ticketStatusSelector";
import type { DynamicTableFilter } from "@/components/dynamic-table/types";

export const TICKETS_FILTERS: DynamicTableFilter[] = [
  {
    key: "status",
    label: "Estado",
    type: "custom",
    isExternalFilter: true,
    render: ({ value, onChange }) => (
      <TicketStatusSelector
        value={value}
        onValueChange={onChange}
        include_all_option
        placeholder="Seleccionar estado"
      />
    ),
  },
  {
    key: "category_id",
    label: "Categoría",
    type: "custom",
    render: ({ value, onChange }) => (
      <TicketCategoriesSelector value={value} onValueChange={onChange} />
    ),
  },
];
