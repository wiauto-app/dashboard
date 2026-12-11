import { CircleAlert } from "lucide-react";
import { cn } from "@/lib/utils";
import { PLAN_STATUS_META } from "./planStatus";
import type { DealershipPlanStatus } from "../types/dealership.types";

const LEGEND_ORDER: DealershipPlanStatus[] = ["trial", "active", "expiring", "expired", "courtesy", "none"];

export const PlanStatusLegend = () => (
  <section className="flex flex-col gap-3 rounded-xl border p-4 md:flex-row md:items-center">
    <div className="flex items-center gap-2 text-sm font-semibold">
      <CircleAlert className="size-4 text-muted-foreground" aria-hidden />
      Estados del Plan PRO:
    </div>
    <ul className="grid flex-1 grid-cols-2 gap-2 md:grid-cols-6">
      {LEGEND_ORDER.map((status) => {
        const meta = PLAN_STATUS_META[status];
        return (
          <li
            key={status}
            className={cn("flex items-start gap-2 rounded-lg border px-3 py-2", meta.chipClass)}
          >
            <span className={cn("mt-1.5 size-2 shrink-0 rounded-full", meta.dotClass)} aria-hidden />
            <span className="flex flex-col">
              <span className="text-sm font-medium">{meta.label}</span>
              <span className="text-xs opacity-80">{meta.description}</span>
            </span>
          </li>
        );
      })}
    </ul>
  </section>
);
