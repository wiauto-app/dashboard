import { ReportCategoriesSelector } from "@/components/dynamicSelectors/reportCategoriesSelector";
import { ReportStatusSelector } from "@/components/dynamicSelectors/reportStatusSelector";
import { ReportTargetTypeSelector } from "@/components/dynamicSelectors/reportTargetTypeSelector";
import type { DynamicTableFilter } from "@/components/dynamic-table/types";
import type {
  ReportStatus,
  ReportTargetType,
} from "@/components/reports/types/report.types";

export const REPORTS_FILTERS: DynamicTableFilter[] = [
  {
    key: "status",
    label: "Estado",
    type: "custom",
    isExternalFilter: true,
    render: ({ value, onChange }) => (
      <ReportStatusSelector
        value={value as ReportStatus | undefined}
        onValueChange={onChange}
        include_all_option
        placeholder="Seleccionar estado"
      />
    ),
  },
  {
    key: "target_type",
    label: "Tipo de objetivo",
    type: "custom",
    render: ({ value, onChange }) => (
      <ReportTargetTypeSelector
        value={value as ReportTargetType | undefined}
        onValueChange={onChange}
        include_all_option
        placeholder="Seleccionar tipo"
      />
    ),
  },
  {
    key: "category_id",
    label: "Categoría",
    type: "custom",
    render: ({ value, onChange, values }) => (
      <ReportCategoriesSelector
        value={value}
        onValueChange={onChange}
        targetType={values.target_type as ReportTargetType | undefined}
      />
    ),
  },
];
