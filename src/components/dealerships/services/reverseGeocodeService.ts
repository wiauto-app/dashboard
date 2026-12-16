import { apiPost, type apiResponse } from "@/services/api";

import type {
  ReverseGeocodeRequest,
  ReverseGeocodeResult,
} from "../types/dealership.types";
import { V1_LOCATIONS_REVERSE_GEOCODE } from "./route.constants";

export const reverseGeocodeService = {
  /**
   * Resuelve calle, código postal, barrio, distrito, ciudad y provincia de un punto.
   * El backend combina Google y PostGIS; nunca devuelve 5xx por fallo de Google.
   */
  reverseGeocode: async (
    coordinates: ReverseGeocodeRequest,
  ): Promise<apiResponse<ReverseGeocodeResult>> => {
    return apiPost<ReverseGeocodeResult>(V1_LOCATIONS_REVERSE_GEOCODE, coordinates);
  },
};
