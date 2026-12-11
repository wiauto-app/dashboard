import { AppraisalRequestPrioritySelector } from "@/components/dynamicSelectors/appraisalRequestPrioritySelector";
import { AppraisalRequestStatusSelector } from "@/components/dynamicSelectors/appraisalRequestStatusSelector";
import type { DynamicTableFilter } from "@/components/dynamic-table/types";
import type {
  AppraisalRequestPriority,
  AppraisalRequestStatus,
} from "@/components/appraisal-requests/types/appraisal-request.types";

export const APPRAISAL_REQUESTS_FILTERS: DynamicTableFilter[] = [
  {
    key: "status",
    label: "Estado",
    type: "custom",
    isExternalFilter: true,
    render: ({ value, onChange }) => (
      <AppraisalRequestStatusSelector
        value={value as AppraisalRequestStatus | undefined}
        onValueChange={onChange}
        include_all_option
        placeholder="Seleccionar estado"
      />
    ),
  },
  {
    key: "priority",
    label: "Prioridad",
    type: "custom",
    render: ({ value, onChange }) => (
      <AppraisalRequestPrioritySelector
        value={value as AppraisalRequestPriority | undefined}
        onValueChange={onChange}
        include_all_option
        placeholder="Seleccionar prioridad"
      />
    ),
  },
];
