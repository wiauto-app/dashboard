import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "../ui/card";
import { PerPageDropdown } from "./perPageDropdown";
import { CustomPagination } from "./customPagination";
import { FilterPopover } from "./filterPopover";
import { FormDialog } from "./formDialog";
import { ExternalFilters, PopoverFilters, countActiveFilters } from "./dynamicFilters";
import type { DynamicTableFilter } from "./types";
import { useFiltersManager } from "@/hooks/useFiltersManager";
import type { FormSize } from "@/types/form.types";

export const DynamicTableLayout = ({
  children,
  title,
  subtitle,
  total,
  filters,
  form,
  table_toolbar,
  header_content,
  path,
  form_size = "md",
  hideCreateButton = false,
  create_label,
}: {
  children: React.ReactNode;
  title: string;
  subtitle?: React.ReactNode;
  total: number;
  /** Config declarativa (recomendado) o JSX legado del popover. */
  filters?: DynamicTableFilter[] | React.ReactNode;
  form: React.ReactNode;
  table_toolbar?: React.ReactNode;
  /** Contenido entre la cabecera y la tabla (KPIs, avisos…). */
  header_content?: React.ReactNode;
  path: string;
  form_size?: FormSize;
  hideCreateButton?: boolean;
  create_label?: string;
}) => {
  const { values } = useFiltersManager({ path });
  const is_config = Array.isArray(filters);
  const config_filters = is_config ? (filters as DynamicTableFilter[]) : [];
  const external_filters = config_filters.filter((f) => f.isExternalFilter);
  const internal_filters = config_filters.filter((f) => !f.isExternalFilter);

  return (
    <Card className="border-none shadow-none">
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 flex-wrap items-center gap-3">
          <div className="flex min-w-0 flex-col gap-1">
            <CardTitle>{title}</CardTitle>
            {subtitle ? <CardDescription>{subtitle}</CardDescription> : null}
          </div>
          {external_filters.length > 0 ? (
            <ExternalFilters filters={external_filters} path={path} />
          ) : null}
        </div>
        <div className="flex flex-row flex-wrap items-center gap-2">
          {table_toolbar}
          {is_config && internal_filters.length > 0 ? (
            <FilterPopover
              activeCount={countActiveFilters(internal_filters, values)}
            >
              <PopoverFilters filters={internal_filters} path={path} />
            </FilterPopover>
          ) : null}
          {!is_config && filters ? (
            <FilterPopover>{filters}</FilterPopover>
          ) : null}
          {form && (
            <FormDialog
              size={form_size}
              form={form}
              hideCreateButton={hideCreateButton}
              createLabel={create_label}
            />
          )}
        </div>
      </CardHeader>
      {header_content}
      {children}
      <CardFooter className="flex items-center justify-end gap-5">
        <PerPageDropdown path={path} />
        <CustomPagination total={total} path={path} />
      </CardFooter>
    </Card>
  );
};
