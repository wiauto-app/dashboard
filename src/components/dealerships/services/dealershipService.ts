import type { PaginatedResult } from "@/types/general.types";
import type {
  CreateDealershipPayload,
  Dealership,
  DealershipAdminStats,
  DealershipListItem,
  DealershipParams,
  UpdateDealershipPayload,
} from "../types/dealership.types";
import { V1_DEALERSHIPS, V1_ADMIN_DEALERSHIPS } from "./route.constants";
import { apiDelete, apiPatch, apiGet, apiPost, type apiResponse } from "@/services/api";
import { objectToQueryString } from "@/lib/utils";
import { API_URL } from "@/constants/env.constants";

export const dealershipService = {
  /** Listado admin con plan (sustituye al público para el panel). */
  findAll: async (params?: DealershipParams): Promise<PaginatedResult<DealershipListItem[]>> => {
    const queryString = objectToQueryString(params);
    const response = await apiGet<PaginatedResult<DealershipListItem[]>>(
      `${V1_ADMIN_DEALERSHIPS}?${queryString}`,
    );
    return response.data;
  },
  stats: async (): Promise<apiResponse<DealershipAdminStats>> => {
    return apiGet<DealershipAdminStats>(`${V1_ADMIN_DEALERSHIPS}/stats`);
  },
  /**
   * Descarga el CSV con los filtros actuales. Devuelve el Blob o un mensaje de error.
   * No usa `apiGet`: la respuesta no es JSON.
   */
  exportCsv: async (
    params?: DealershipParams,
  ): Promise<{ ok: true; blob: Blob } | { ok: false; message: string }> => {
    const queryString = objectToQueryString(params);
    const res = await fetch(`${API_URL}/${V1_ADMIN_DEALERSHIPS}/export?${queryString}`, {
      credentials: "include",
    });
    if (!res.ok) {
      return { ok: false, message: `No se pudo exportar (${res.status})` };
    }
    return { ok: true, blob: await res.blob() };
  },
  findOne: async (id: string): Promise<apiResponse<Dealership>> => {
    const response = await apiGet<Dealership>(`${V1_DEALERSHIPS}/${id}`);
    return response;
  },
  create: async (
    dealership: CreateDealershipPayload,
  ): Promise<apiResponse<Dealership>> => {
    const response = await apiPost<Dealership>(V1_DEALERSHIPS, dealership);
    return response;
  },
  update: async (
    id: string,
    dealership: UpdateDealershipPayload,
  ): Promise<apiResponse<Dealership>> => {
    const response = await apiPatch<Dealership>(`${V1_DEALERSHIPS}/${id}`, dealership);
    return response;
  },
  delete: async (id: string): Promise<apiResponse<void>> => {
    const response = await apiDelete<void>(`${V1_DEALERSHIPS}/${id}`);
    return response;
  },
};
