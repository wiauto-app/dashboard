import { apiDelete, apiGet, apiPost, apiPut, type apiResponse } from "@/services/api";
import type { DealershipMinimalPayload } from "@/validations/resources/dealership-minimal.schema";

const V1_ADMIN_PLAN_ACCESS_GRANTS = "v1/admin/plan-access-grants";

export interface PlanAccessGrant {
  id: string;
  profile_id: string;
  plan_id: string;
  plan_name: string;
  plan_version_id: string;
  plan_version: number;
  reason: string | null;
  expires_at: string | null;
  /** Días antes del vencimiento en que se avisa al usuario; null = sin aviso. */
  notify_days_before: number | null;
  expiry_reminder_sent_at: string | null;
  created_at: string;
}

export interface AssignPlanAccessGrantInput {
  plan_id: string;
  expires_at?: string | null;
  reason?: string | null;
  /** 1|3|5|7|10|15|30; null = sin aviso. Solo aplica con expires_at. */
  notify_days_before?: number | null;
  /** Solo para planes de concesionario cuando el usuario aún no tiene uno. */
  dealership?: DealershipMinimalPayload;
}

export const planAccessGrantService = {
  getActive: async (profile_id: string): Promise<PlanAccessGrant | null> => {
    const response = await apiGet<PlanAccessGrant | null>(
      `${V1_ADMIN_PLAN_ACCESS_GRANTS}/profiles/${profile_id}`,
    );
    return response.ok ? response.data : null;
  },

  assign: async (
    profile_id: string,
    input: AssignPlanAccessGrantInput,
  ): Promise<apiResponse<PlanAccessGrant>> => {
    return apiPut<PlanAccessGrant>(
      `${V1_ADMIN_PLAN_ACCESS_GRANTS}/profiles/${profile_id}`,
      input,
    );
  },

  /** Reenvía el aviso de vencimiento al usuario. Puede repetirse. */
  sendExpiryReminder: async (
    profile_id: string,
  ): Promise<apiResponse<{ grant_id: string }>> => {
    return apiPost<{ grant_id: string }>(
      `${V1_ADMIN_PLAN_ACCESS_GRANTS}/profiles/${profile_id}/expiry-reminder`,
    );
  },

  revoke: async (profile_id: string): Promise<apiResponse<void>> => {
    return apiDelete<void>(
      `${V1_ADMIN_PLAN_ACCESS_GRANTS}/profiles/${profile_id}`,
    );
  },
};
