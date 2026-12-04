import { apiPut, type apiResponse } from "@/services/api";
import type { VehicleTypeItem } from "../types/catalog.types";
import { createCatalogCrudService } from "./catalogCrudService";
import { V1_VEHICLE_TYPES } from "./route.constants";

/** El backend serializa la entidad bajo la clave `vehicleType`. */
const crud = createCatalogCrudService<VehicleTypeItem>(
  V1_VEHICLE_TYPES,
  "vehicleType",
);

export const vehicleTypesService = {
  ...crud,
  /** Guarda el orden manual: `ids` en el orden final deseado. */
  reorder: (ids: string[]): Promise<apiResponse<{ ok: true }>> =>
    apiPut<{ ok: true }>(`${V1_VEHICLE_TYPES}/reorder`, { ids }),
};
