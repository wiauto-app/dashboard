import type { DefaultValues } from "react-hook-form";
import { z } from "zod";

import {
  isValidWebsiteUrlInput,
  normalizeWebsiteUrlForStorage,
} from "@/lib/validations/websiteUrl";

import type { Dealership, CreateDealershipPayload } from "../types/dealership.types";
import {
  EMPTY_ADDRESS_DETAILS_FORM_VALUES,
  addressDetailsToFormValues,
  formValuesToAddressDetails,
  toFiniteCoordinate,
} from "../utils/dealershipAddress";

const dealership_member_role_enum = z.enum(["owner", "admin", "member"]);

export const dealershipMemberSchema = z.object({
  profile_id: z.string().uuid({ message: "Selecciona un perfil válido" }),
  role: dealership_member_role_enum,
});

type DealershipMemberValues = z.infer<typeof dealershipMemberSchema>;

interface DealershipFormData {
  members: DealershipMemberValues[];
}

const validate_members = (data: DealershipFormData, ctx: z.RefinementCtx) => {
  const owner_count = data.members.filter(
    (member) => member.role === "owner",
  ).length;

  if (owner_count !== 1) {
    ctx.addIssue({
      code: "custom",
      message: "Debe haber exactamente un propietario",
      path: ["members"],
    });
  }

  const profile_ids = data.members.map((member) => member.profile_id);
  if (new Set(profile_ids).size !== profile_ids.length) {
    ctx.addIssue({
      code: "custom",
      message: "No puede haber miembros duplicados",
      path: ["members"],
    });
  }
};

const optional_address_text = (max: number, label: string) =>
  z
    .string()
    .trim()
    .max(max, { message: `${label}: máximo ${max} caracteres` });

const required_address_text = (max: number, label: string, message: string) =>
  optional_address_text(max, label).min(1, { message });

/** Límites del contrato `DealershipAddressDetails`. Ciudad, provincia y CP son obligatorios. */
export const dealershipAddressDetailsSchema = z.object({
  route: optional_address_text(200, "Calle"),
  street_number: optional_address_text(20, "Número"),
  address_extra: optional_address_text(120, "Nave, local o planta"),
  postal_code: required_address_text(
    10,
    "Código postal",
    "El código postal es obligatorio",
  ),
  neighborhood: optional_address_text(120, "Barrio"),
  district: optional_address_text(120, "Distrito"),
  municipality: required_address_text(120, "Ciudad", "La ciudad es obligatoria"),
  province: required_address_text(
    120,
    "Provincia",
    "La provincia es obligatoria",
  ),
});

const dealership_fields_schema = z.object({
  name: z
    .string()
    .trim()
    .min(2, { message: "El nombre debe tener al menos 2 caracteres" }),
  avatar_url: z
    .string()
    .trim()
    .min(1, { message: "La imagen de avatar es obligatoria" }),
  banner_url: z
    .string()
    .trim()
    .min(1, { message: "La imagen de banner es obligatoria" }),
  description: z.string().trim(),
  website_url: z
    .string()
    .trim()
    .refine((value) => isValidWebsiteUrlInput(value), {
      message: "Introduce una URL o dominio válido",
    }),
  email: z
    .string()
    .trim()
    .email({ message: "Introduce un correo electrónico válido" }),
  phone: z.object({
    phone_code: z
      .string()
      .min(1, { message: "El prefijo telefónico es obligatorio" }),
    phone: z
      .string()
      .min(6, { message: "El teléfono debe tener al menos 6 dígitos" }),
  }),
  show_phone: z.boolean(),
  /** Punto elegido por el usuario: sin valor por defecto. */
  lat: z.number({ error: "Selecciona una ubicación en el mapa" }),
  lng: z.number({ error: "Selecciona una ubicación en el mapa" }),
  address_details: dealershipAddressDetailsSchema,
  is_featured: z.boolean().optional(),
  max_listings: z.coerce.number<number>().int().min(0).optional(),
  max_photos: z.coerce.number<number>().int().min(0).optional(),
  allow_videos: z.boolean().optional(),
  members: z
    .array(dealershipMemberSchema)
    .min(1, { message: "Debe haber al menos un miembro" }),
});

export const createDealershipSchema = dealership_fields_schema.superRefine(
  validate_members,
);

export const updateDealershipSchema = dealership_fields_schema.superRefine(
  validate_members,
);

export type DealershipMemberFormValues = DealershipMemberValues;
export type CreateDealershipFormValues = z.infer<typeof createDealershipSchema>;
export type UpdateDealershipFormValues = z.infer<typeof updateDealershipSchema>;

/** Sin `lat`/`lng`: el punto lo tiene que elegir el usuario. */
export const EMPTY_DEALERSHIP_FORM_VALUES: DefaultValues<CreateDealershipFormValues> = {
  name: "",
  avatar_url: "",
  banner_url: "",
  description: "",
  website_url: "",
  email: "",
  phone: { phone_code: "+34", phone: "" },
  show_phone: true,
  address_details: EMPTY_ADDRESS_DETAILS_FORM_VALUES,
  is_featured: false,
  max_listings: 3,
  max_photos: 6,
  allow_videos: false,
  members: [],
};

export const mapDealershipToFormValues = (
  dealership: Dealership,
): DefaultValues<CreateDealershipFormValues> => ({
  name: dealership.name,
  avatar_url: dealership.avatar_url ?? "",
  banner_url: dealership.banner_url ?? "",
  description: dealership.description ?? "",
  website_url: dealership.website_url ?? "",
  email: dealership.email,
  phone: {
    phone_code: dealership.phone_code?.trim() || "+34",
    phone: dealership.phone ?? "",
  },
  show_phone: dealership.show_phone ?? true,
  lat: toFiniteCoordinate(dealership.lat),
  lng: toFiniteCoordinate(dealership.lng),
  address_details: addressDetailsToFormValues(dealership.address_details),
  is_featured: dealership.is_featured,
  max_listings: dealership.max_listings ?? 3,
  max_photos: dealership.max_photos ?? 6,
  allow_videos: dealership.allow_videos ?? false,
  members: (dealership.members ?? []).map((member) => ({
    profile_id: member.profile_id,
    role: member.role,
  })),
});

/**
 * `address` se resuelve fuera (vista previa del endpoint o composición local);
 * `address_details` se envía siempre con las 8 claves.
 */
export const mapDealershipFormToApiPayload = (
  values: CreateDealershipFormValues | UpdateDealershipFormValues,
  address: string,
): CreateDealershipPayload => {
  const websiteNormalized = normalizeWebsiteUrlForStorage(values.website_url);

  return {
    name: values.name.trim(),
    avatar_url: values.avatar_url.trim(),
    banner_url: values.banner_url.trim(),
    description: values.description.trim(),
    website_url: websiteNormalized ? websiteNormalized : null,
    email: values.email.trim(),
    phone_code: values.phone.phone_code,
    phone: values.phone.phone,
    show_phone: values.show_phone,
    address: address.trim(),
    lat: values.lat,
    lng: values.lng,
    address_details: formValuesToAddressDetails(values.address_details),
    is_featured: values.is_featured ?? false,
    max_listings: values.max_listings ?? 3,
    max_photos: values.max_photos ?? 6,
    allow_videos: values.allow_videos ?? false,
    members: values.members,
  };
};
