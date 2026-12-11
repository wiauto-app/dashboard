import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useQueryClient } from '@tanstack/react-query'
import { XIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { DynamicTable } from '@/components/dynamic-table/dynamic-table'
import { dealershipService } from '@/components/dealerships/services/dealershipService'
import type { PaginatedResult } from '@/types/general.types';
import type { DealershipListItem, DealershipParams } from '@/components/dealerships/types/dealership.types';
import { dealershipColumns } from '@/components/dealerships/dealershipColumns';
import { dealershipParamsSchema } from '@/components/dealerships/schemas/dealership-params.schema';
import { DealershipForm } from '@/components/dealerships/forms/dealershipForm';
import { useInvalidateData } from '@/hooks/useInvalidateData';
import { dealershipActions } from '@/components/dealerships/actions/dealershipActions';
import { DEALERSHIP_FILTERS } from '@/components/dealerships/dealershipFilters';
import { DealershipStatsCards } from '@/components/dealerships/plan/dealershipStatsCards';
import { ExpiringPlansAlert } from '@/components/dealerships/plan/expiringPlansAlert';
import { PlanStatusLegend } from '@/components/dealerships/plan/planStatusLegend';
import { ExportDealershipsButton } from '@/components/dealerships/exportDealershipsButton';
import { useSelectedIdStore } from '@/stores/useSelectedIdStore';

export const Route = createFileRoute('/_authenticated/dealership')({
  component: RouteComponent,
  validateSearch: dealershipParamsSchema,
  loader: async ({ deps }: { deps: DealershipParams }) => {
    const response = await dealershipService.findAll(deps);
    return response;
  },
  loaderDeps: ({ search }) => search,
})

function RouteComponent() {
  const response = Route.useLoaderData() as PaginatedResult<DealershipListItem>;
  const search = Route.useSearch() as DealershipParams;
  const invalidateData = useInvalidateData('/_authenticated/dealership');
  const queryClient = useQueryClient();
  const selectedId = useSelectedIdStore((state) => state.selectedId);
  const { id: filtered_id } = search;
  const navigate = useNavigate({ from: Route.fullPath });

  // Tras asignar plan o eliminar, refresca la tabla y los KPIs.
  const handleChanged = () => {
    invalidateData();
    void queryClient.invalidateQueries({ queryKey: ["dealership-stats"] });
  };

  const showExpiring = () => {
    void navigate({
      search: (prev: DealershipParams) => ({ ...prev, plan_status: "expiring", page: 1 }),
    });
  };

  const table = (
    <DynamicTable
      table_id="dealerships"
      columns={dealershipColumns}
      data={response.data}
      form_size='5xl'
      title="Concesionarios"
      subtitle="Gestión de concesionarios y suscripciones al Plan PRO"
      create_label="Añadir concesionario"
      total={response.total}
      route={Route}
      filters={DEALERSHIP_FILTERS}
      header_content={
        <div className="flex flex-col gap-3 px-6 pb-4">
          <DealershipStatsCards />
          <ExpiringPlansAlert onShowExpiring={showExpiring} />
        </div>
      }
      toolbar_actions={<ExportDealershipsButton params={search} />}
      form={
        <DealershipForm
          key={selectedId ?? "create"}
          onSuccess={handleChanged}
        />
      }
      actions={(row) => dealershipActions(row, handleChanged)}
    />
  );

  const content = (
    <div className="flex flex-col gap-3">
      {table}
      <PlanStatusLegend />
    </div>
  );

  if (!filtered_id) {
    return content;
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3 rounded-lg border bg-muted/30 px-3 py-2 text-sm">
        <span className="text-muted-foreground">
          Mostrando un concesionario concreto.
        </span>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => {
            void navigate({ search: (prev: DealershipParams) => ({ ...prev, id: undefined }) });
          }}
        >
          <XIcon className="size-4" />
          Ver todos
        </Button>
      </div>
      {content}
    </div>
  );
}
