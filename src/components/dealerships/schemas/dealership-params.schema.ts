import { paginationParamsSchema } from "@/validations/queryParams/pagination-params.schema";
import { z } from "zod";

export const DEALERSHIP_PLAN_STATUS_VALUES = [
  "trial",
  "active",
  "expiring",
  "expired",
  "courtesy",
  "none",
] as const;

export const dealershipParamsSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().optional(),
  slug: z.string().optional(),
  email: z.string().optional(),
  query: z.string().optional(),
  plan_id: z.string().uuid().optional(),
  plan_status: z.enum(DEALERSHIP_PLAN_STATUS_VALUES).optional(),
  auto_renew: z.enum(["true", "false"]).optional(),
}).extend(paginationParamsSchema.shape);
