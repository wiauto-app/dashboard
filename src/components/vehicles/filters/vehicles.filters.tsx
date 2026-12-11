import { VehicleTypesSelector } from "@/components/dynamicSelectors/vehicleTypesSelector";
import { VehiclePublisherTypeSelector } from "@/components/dynamicSelectors/vehiclePublisherTypeSelector";
import { VehicleStatusSelector } from "@/components/dynamicSelectors/vehicleStatusSelector";
import type { DynamicTableFilter } from "@/components/dynamic-table/types";
import type { VehicleStatus } from "@/components/vehicles/constants/vehicle-status.constants";

export const VEHICLES_FILTERS: DynamicTableFilter[] = [
  {
    key: "query",
    label: "Búsqueda",
    type: "text",
    isExternalFilter: true,
    placeholder: "Título o descripción",
  },
  {
    key: "status",
    label: "Estado",
    type: "custom",
    isExternalFilter: true,
    render: ({ value, onChange }) => (
      <VehicleStatusSelector
        value={value as VehicleStatus | undefined}
        onValueChange={onChange}
        include_all_option
        placeholder="Seleccionar estado"
      />
    ),
  },
  {
    key: "publisher_name",
    label: "Nombre del publicador",
    type: "text",
    placeholder: "Nombre del publicador",
  },
  {
    key: "publisher_email",
    label: "Correo del publicador",
    type: "text",
    placeholder: "correo@ejemplo.com",
  },
  {
    key: "publisher_type",
    label: "Tipo de publicador",
    type: "custom",
    render: ({ value, onChange }) => (
      <VehiclePublisherTypeSelector
        value={value}
        onValueChange={onChange}
        include_all_option
        placeholder="Seleccionar tipo"
      />
    ),
  },
  {
    key: "is_featured",
    label: "Destacado",
    type: "select",
    placeholder: "Destacado",
    options: [
      { label: "Destacados", value: "true" },
      { label: "No destacados", value: "false" },
    ],
  },
  {
    key: "vehicle_type_id",
    label: "Tipo de vehículo",
    type: "custom",
    render: ({ value, onChange }) => (
      <VehicleTypesSelector value={value} onValueChange={onChange} />
    ),
  },
  { key: "since_created_at", label: "Creado desde", type: "date" },
  { key: "until_created_at", label: "Creado hasta", type: "date" },
  { key: "since_updated_at", label: "Actualizado desde", type: "date" },
  { key: "until_updated_at", label: "Actualizado hasta", type: "date" },
  { key: "since_expires_at", label: "Expira desde", type: "date" },
  { key: "until_expires_at", label: "Expira hasta", type: "date" },
];
