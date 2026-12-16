import type {
  DealershipAddressDetails,
  DealershipAddressDetailsResponse,
} from "../types/dealership.types";

/** Orden canónico de las 8 claves del contrato. */
export const DEALERSHIP_ADDRESS_DETAIL_KEYS = [
  "route",
  "street_number",
  "address_extra",
  "postal_code",
  "neighborhood",
  "district",
  "municipality",
  "province",
] as const satisfies readonly (keyof DealershipAddressDetails)[];

export type DealershipAddressDetailKey =
  (typeof DEALERSHIP_ADDRESS_DETAIL_KEYS)[number];

/** En el formulario los campos son strings editables; vacío equivale a `null` en el wire. */
export type DealershipAddressDetailsFormValues = Record<
  DealershipAddressDetailKey,
  string
>;

export const EMPTY_ADDRESS_DETAILS_FORM_VALUES: DealershipAddressDetailsFormValues =
  {
    route: "",
    street_number: "",
    address_extra: "",
    postal_code: "",
    neighborhood: "",
    district: "",
    municipality: "",
    province: "",
  };

/** Respuesta del backend (o `null`) => valores editables del formulario. */
export const addressDetailsToFormValues = (
  details: DealershipAddressDetails | DealershipAddressDetailsResponse | null | undefined,
): DealershipAddressDetailsFormValues => {
  const values = { ...EMPTY_ADDRESS_DETAILS_FORM_VALUES };
  if (!details) return values;
  for (const key of DEALERSHIP_ADDRESS_DETAIL_KEYS) {
    values[key] = details[key] ?? "";
  }
  return values;
};

/** Valores del formulario => payload con las 8 claves, recortadas y con vacío => `null`. */
export const formValuesToAddressDetails = (
  values: DealershipAddressDetailsFormValues,
): DealershipAddressDetails => {
  const details = {} as DealershipAddressDetails;
  for (const key of DEALERSHIP_ADDRESS_DETAIL_KEYS) {
    const trimmed = values[key]?.trim() ?? "";
    details[key] = trimmed ? trimmed : null;
  }
  return details;
};

export const areAddressDetailsEqual = (
  a: DealershipAddressDetails,
  b: DealershipAddressDetails,
): boolean => DEALERSHIP_ADDRESS_DETAIL_KEYS.every((key) => a[key] === b[key]);

const joinNonEmpty = (parts: (string | null)[], separator: string) =>
  parts.filter((part): part is string => Boolean(part)).join(separator);

/**
 * Composición local de `address` en una línea, igual que el backend:
 * `"{route} {street_number}, {address_extra}, {postal_code} {municipality}"`,
 * omitiendo vacíos y separadores sobrantes.
 */
export const composeDealershipAddress = (
  details: DealershipAddressDetails,
): string =>
  joinNonEmpty(
    [
      joinNonEmpty([details.route, details.street_number], " "),
      details.address_extra,
      joinNonEmpty([details.postal_code, details.municipality], " "),
    ],
    ", ",
  );

/** Referencia contra la que se decide si el usuario editó los campos. */
export interface DealershipAddressBaseline {
  details: DealershipAddressDetails;
  address: string;
}

/**
 * `address` a enviar: el texto de la vista previa (o el guardado) si los campos
 * no cambiaron; si el usuario los editó, la composición local.
 */
export const resolveDealershipAddress = (
  details: DealershipAddressDetails,
  baseline: DealershipAddressBaseline | null,
): string => {
  if (baseline?.address.trim() && areAddressDetailsEqual(details, baseline.details)) {
    return baseline.address.trim();
  }
  return composeDealershipAddress(details);
};

/** La base devuelve decimales como texto en algunos endpoints: se normalizan a número. */
export const toFiniteCoordinate = (value: unknown): number | undefined => {
  const parsed = typeof value === "string" ? Number(value) : value;
  return typeof parsed === "number" && Number.isFinite(parsed) ? parsed : undefined;
};
