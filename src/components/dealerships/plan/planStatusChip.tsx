import { cn } from "@/lib/utils";
import type { DealershipPlanStatus } from "../types/dealership.types";
import { PLAN_STATUS_META } from "./planStatus";

export const PlanStatusChip = ({
  status,
  className,
}: {
  status: DealershipPlanStatus;
  className?: string;
}) => {
  const meta = PLAN_STATUS_META[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium whitespace-nowrap",
        meta.chipClass,
        className,
      )}
    >
      <span className={cn("size-1.5 rounded-full", meta.dotClass)} aria-hidden />
      {meta.label}
    </span>
  );
};
