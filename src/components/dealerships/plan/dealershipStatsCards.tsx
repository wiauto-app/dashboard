import { useQuery } from "@tanstack/react-query";
import { Car, Clock, Crown, X } from "lucide-react";
import { dealershipService } from "../services/dealershipService";
import { cn } from "@/lib/utils";

const CARD_TONES = {
  total: { box: "border-blue-200 bg-blue-50/60 dark:bg-blue-500/5", icon: "bg-blue-100 text-blue-600" },
  active: { box: "border-emerald-200 bg-emerald-50/60 dark:bg-emerald-500/5", icon: "bg-emerald-100 text-emerald-600" },
  expiring: { box: "border-amber-200 bg-amber-50/60 dark:bg-amber-500/5", icon: "bg-amber-100 text-amber-600" },
  expired: { box: "border-red-200 bg-red-50/60 dark:bg-red-500/5", icon: "bg-red-100 text-red-600" },
} as const;

const StatCard = ({
  tone,
  icon,
  title,
  value,
  hint,
}: {
  tone: keyof typeof CARD_TONES;
  icon: React.ReactNode;
  title: string;
  value: number | string;
  hint?: string;
}) => (
  <div className={cn("flex items-center gap-4 rounded-xl border p-4", CARD_TONES[tone].box)}>
    <div className={cn("grid size-12 shrink-0 place-items-center rounded-full", CARD_TONES[tone].icon)}>
      {icon}
    </div>
    <div className="flex flex-col">
      <span className="text-sm text-muted-foreground">{title}</span>
      <span className="flex items-baseline gap-2 text-2xl font-bold">
        {value}
        {hint ? <span className="text-xs font-normal text-muted-foreground">{hint}</span> : null}
      </span>
    </div>
  </div>
);

/** KPIs sobre todos los concesionarios (no solo la página actual). */
export const DealershipStatsCards = () => {
  const { data } = useQuery({
    queryKey: ["dealership-stats"],
    queryFn: () => dealershipService.stats(),
  });
  const stats = data?.data;

  return (
    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
      <StatCard tone="total" icon={<Car className="size-5" />} title="Total concesionarios" value={stats?.total ?? "—"} />
      <StatCard tone="active" icon={<Crown className="size-5" />} title="Plan PRO activos" value={stats?.active ?? "—"} />
      <StatCard
        tone="expiring"
        icon={<Clock className="size-5" />}
        title="Próximos a vencer"
        value={stats?.expiring ?? "—"}
        hint="(≤ 7 días)"
      />
      <StatCard tone="expired" icon={<X className="size-5" />} title="PRO vencidos" value={stats?.expired ?? "—"} />
    </div>
  );
};
