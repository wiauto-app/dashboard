import type z from "zod";
import type { dealershipParamsSchema } from "../schemas/dealership-params.schema";
import type { DealershipInvitation } from "./invitation.types";
import type { DealershipMember, DealershipMemberInput } from "./members.types";

export interface Dealership {
  id: string;
  name: string;
  slug: string;
  avatar_url?: string;
  banner_url?: string;
  description: string;
  website_url?: string;
  email: string;
  phone_code: string;
  phone: string;
  show_phone: boolean;
  address: string;
  lat?: number;
  lng?: number;
  is_featured: boolean;
  rating: number | null;
  max_listings: number;
  max_photos: number;
  allow_videos: boolean;
  created_at: Date;
  updated_at: Date;
  members: DealershipMember[];
  invitations: DealershipInvitation[];
}

export type DealershipParams = z.infer<typeof dealershipParamsSchema>;

export interface CreateDealershipPayload {
  name: string;
  avatar_url?: string | null;
  banner_url?: string | null;
  description: string;
  website_url?: string | null;
  email: string;
  phone_code: string;
  phone: string;
  show_phone: boolean;
  address: string;
  lat: number;
  lng: number;
  is_featured?: boolean;
  max_listings?: number;
  max_photos?: number;
  allow_videos?: boolean;
  members: DealershipMemberInput[];
}

export type UpdateDealershipPayload = Partial<CreateDealershipPayload>;


export type DealershipPlanStatus =
  | "trial"
  | "active"
  | "expiring"
  | "expired"
  | "courtesy"
  | "none";

/** Plan resuelto del concesionario (suscripción del owner o grant). Fechas en ISO. */
export interface DealershipPlan {
  plan_id: string;
  plan_name: string;
  source: "subscription" | "grant";
  starts_at: string | null;
  ends_at: string | null;
  /** null en grants: no tienen renovación. */
  auto_renew: boolean | null;
  price_cents: number | null;
  currency: string | null;
}

export interface DealershipOwner {
  profile_id: string;
  name: string | null;
  last_name: string | null;
  email: string | null;
  phone_code: string | null;
  phone: string | null;
}

/** Fila del listado admin (`GET v1/admin/dealerships`). */
export interface DealershipListItem
  extends Omit<Dealership, "members" | "invitations" | "created_at" | "updated_at"> {
  created_at: string;
  updated_at: string;
  members_count: number;
  reviews_count: number;
  vehicles_count: number;
  owner: DealershipOwner | null;
  plan: DealershipPlan | null;
  plan_status: DealershipPlanStatus;
}

export interface DealershipAdminStats {
  total: number;
  active: number;
  expiring: number;
  expired: number;
}
