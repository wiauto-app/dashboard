import { useQuery } from "@tanstack/react-query";
import { ChevronRight, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { dealershipService } from "../services/dealershipService";

/** Aviso de concesionarios con PRO a punto de vencer. "Ver" filtra la tabla por `plan_status=expiring`. */
export const ExpiringPlansAlert = ({ onShowExpiring }: { onShowExpiring: () => void }) => {
  const { data } = useQuery({
    queryKey: ["dealership-stats"],
    queryFn: () => dealershipService.stats(),
  });
  const expiring = data?.data?.expiring ?? 0;

  if (expiring === 0) return null;

  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:bg-amber-500/10 dark:text-amber-200">
      <div className="flex items-center gap-2">
        <TriangleAlert className="size-4 shrink-0" aria-hidden />
        <span>
          {expiring} {expiring === 1 ? "concesionario" : "concesionarios"} con el Plan PRO próximo a vencer (≤ 7 días).
        </span>
      </div>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onShowExpiring}
      >
        Ver concesionarios
        <ChevronRight className="size-4" />
      </Button>
    </div>
  );
};
