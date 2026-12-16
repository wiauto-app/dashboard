import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { cn, getImageUrl } from "@/lib/utils";
import type { DynamicTableColumn } from "../dynamic-table/types";
import { PlanStatusChip } from "./plan/planStatusChip";
import { PLAN_STATUS_META } from "./plan/planStatus";
import type { DealershipListItem } from "./types/dealership.types";

const formatDate = (value: string | null | undefined) =>
  value ? format(new Date(value), "dd/MM/yyyy", { locale: es }) : "—";

const formatPrice = (cents: number | null | undefined, currency: string | null | undefined) =>
  cents == null
    ? "—"
    : new Intl.NumberFormat("es-ES", {
        style: "currency",
        currency: (currency ?? "eur").toUpperCase(),
      }).format(cents / 100);

/** Fecha de vencimiento coloreada según el estado del plan. */
const expiryTone = (row: DealershipListItem) =>
  cn(
    "rounded-md border px-2 py-0.5 text-xs font-medium whitespace-nowrap",
    PLAN_STATUS_META[row.plan_status].chipClass,
  );

export const dealershipColumns: DynamicTableColumn[] = [
  {
    accessorKey: "name",
    header: "Concesionario",
    type: "text",
    sortable: true,
    render: (raw) => {
      const row = raw as DealershipListItem;
      return (
        <div className="flex items-center gap-3">
          {row.avatar_url ? (
            <img
              src={getImageUrl(row.avatar_url)}
              alt=""
              className="size-9 shrink-0 rounded-md object-cover"
            />
          ) : (
            <div className="grid size-9 shrink-0 place-items-center rounded-md bg-muted text-xs font-bold">
              {row.name.slice(0, 2).toUpperCase()}
            </div>
          )}
          <span className="font-medium">{row.name}</span>
        </div>
      );
    },
  },
  {
    accessorKey: "slug",
    header: "Slug",
    type: "text",
    sortable: true,
  },
  {
    accessorKey: "plan_name",
    header: "Plan",
    type: "text",
    sortable: true,
    render: (raw) => {
      const row = raw as DealershipListItem;
      if (!row.plan) return <span className="text-muted-foreground">—</span>;
      return (
        <Badge variant="secondary" className="gap-1">
          <span aria-hidden>👑</span>
          {row.plan.plan_name}
        </Badge>
      );
    },
  },
  {
    accessorKey: "plan_price_cents",
    header: "Precio (mensual)",
    type: "text",
    sortable: true,
    render: (raw) => {
      const row = raw as DealershipListItem;
      return formatPrice(row.plan?.price_cents, row.plan?.currency);
    },
  },
  {
    accessorKey: "plan_starts_at",
    header: "Fecha alta PRO",
    type: "text",
    render: (raw) => formatDate((raw as DealershipListItem).plan?.starts_at),
  },
  {
    accessorKey: "plan_ends_at",
    header: "Vencimiento",
    type: "text",
    sortable: true,
    render: (raw) => {
      const row = raw as DealershipListItem;
      if (!row.plan) return "—";
      return <span className={expiryTone(row)}>{formatDate(row.plan.ends_at)}</span>;
    },
  },
  {
    accessorKey: "auto_renew",
    header: "Renovación automática",
    type: "text",
    render: (raw) => {
      const row = raw as DealershipListItem;
      // Solo lectura: editarla cancela o reactiva la suscripción en Stripe.
      if (!row.plan || row.plan.auto_renew === null) {
        return <span className="text-muted-foreground">—</span>;
      }
      return (
        <div className="flex items-center gap-2">
          <Switch checked={row.plan.auto_renew} disabled aria-label="Renovación automática (solo lectura)" />
          <span className="text-xs">{row.plan.auto_renew ? "Sí" : "No"}</span>
        </div>
      );
    },
  },
  {
    accessorKey: "vehicles_count",
    header: "Anuncios (uso / límite)",
    type: "text",
    sortable: false,
    render: (raw) => {
      const row = raw as DealershipListItem;
      return `${row.vehicles_count} / ${row.max_listings}`;
    },
  },
  {
    accessorKey: "max_photos",
    header: "Fotos máx.",
    type: "number",
    sortable: false,
  },
  {
    accessorKey: "allow_videos",
    header: "Vídeos",
    type: "boolean",
    sortable: false,
  },
  {
    accessorKey: "rating",
    header: "Valoración",
    type: "number",
    sortable: false,
    modifiable: false,
  },
  {
    accessorKey: "members_count",
    header: "Miembros",
    type: "number",
    sortable: false,
    modifiable: false,
  },
  {
    accessorKey: "plan_status",
    header: "Estado",
    type: "text",
    sortable: true,
    render: (raw) => <PlanStatusChip status={(raw as DealershipListItem).plan_status} />,
  },
  {
    accessorKey: "is_featured",
    header: "Destacado",
    type: "boolean",
    sortable: true,
  },
  {
    accessorKey: "reviews_count",
    header: "Reviews",
    type: "number",
    sortable: false,
    modifiable: false,
  },
  {
    accessorKey: "banner_url",
    header: "Banner",
    type: "image",
    sortable: false,
    bucketName: "dealership-images",
  },
  {
    accessorKey: "description",
    header: "Descripción",
    type: "long_text",
    sortable: false,
  },
  {
    accessorKey: "website_url",
    header: "Sitio web",
    type: "link",
    sortable: false,
  },
  {
    accessorKey: "email",
    header: "Email",
    type: "text",
    sortable: false,
  },
  {
    accessorKey: "phone_code",
    header: "Código país",
    type: "text",
    sortable: false,
  },
  {
    accessorKey: "phone",
    header: "Teléfono",
    type: "text",
    sortable: false,
  },
  {
    accessorKey: "lat",
    header: "Latitud",
    type: "text",
    sortable: false,
  },
  {
    accessorKey: "lng",
    header: "Longitud",
    type: "text",
    sortable: false,
  },
  {
    accessorKey: "address",
    header: "Dirección",
    type: "long_text",
    sortable: false,
  },
  {
    accessorKey: "address_location",
    header: "Ciudad / Provincia",
    type: "text",
    sortable: false,
    modifiable: false,
    render: (raw) => {
      const details = (raw as DealershipListItem).address_details;
      const municipality = details?.municipality?.trim();
      const province = details?.province?.trim();
      if (!municipality && !province) {
        return <span className="text-muted-foreground">—</span>;
      }
      if (municipality && province && municipality !== province) {
        return `${municipality} (${province})`;
      }
      return municipality || province;
    },
  },
  {
    accessorKey: "created_at",
    header: "Creado",
    type: "date",
    modifiable: false,
    sortable: true,
  },
  {
    accessorKey: "updated_at",
    header: "Actualizado",
    type: "date",
    modifiable: false,
    sortable: true,
  },
];
