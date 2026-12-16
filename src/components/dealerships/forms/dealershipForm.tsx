import { useQuery } from "@tanstack/react-query";
import { Building2, Loader2, MapPinned } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import type z from "zod";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { ImageInput } from "@/components/ui/imageInput";
import { Input } from "@/components/ui/input";
import { MapInput } from "@/components/ui/mapInput";
import { PhoneInput } from "@/components/ui/phoneInput";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { asFormResolver } from "@/lib/asFormResolver";
import { cn, getImageUrl } from "@/lib/utils";
import { useFormDialogStore } from "@/stores/useFormDialogStore";
import { useSelectedIdStore } from "@/stores/useSelectedIdStore";

import {
  EMPTY_DEALERSHIP_FORM_VALUES,
  createDealershipSchema,
  mapDealershipFormToApiPayload,
  mapDealershipToFormValues,
  updateDealershipSchema,
} from "../schemas/dealership.schema";
import { dealershipService } from "../services/dealershipService";
import { reverseGeocodeService } from "../services/reverseGeocodeService";
import type { DealershipMemberProfile } from "../types/members.types";
import {
  type DealershipAddressBaseline,
  type DealershipAddressDetailKey,
  addressDetailsToFormValues,
  formValuesToAddressDetails,
  resolveDealershipAddress,
} from "../utils/dealershipAddress";
import { DealershipMembersEditor } from "./dealershipMembersEditor";

interface DealershipFormProps {
  onSuccess?: () => void;
}

interface AddressFieldConfig {
  name: DealershipAddressDetailKey;
  label: string;
  placeholder: string;
  required?: boolean;
  className: string;
}

const ADDRESS_FIELDS: AddressFieldConfig[] = [
  { name: "route", label: "Calle", placeholder: "Calle de Alcalá", className: "md:col-span-4" },
  { name: "street_number", label: "Número", placeholder: "100", className: "md:col-span-2" },
  { name: "address_extra", label: "Nave, local o planta", placeholder: "Local 2", className: "md:col-span-3" },
  { name: "postal_code", label: "Código postal", placeholder: "28009", required: true, className: "md:col-span-3" },
  { name: "neighborhood", label: "Barrio", placeholder: "Goya", className: "md:col-span-3" },
  { name: "district", label: "Distrito", placeholder: "Salamanca", className: "md:col-span-3" },
  { name: "municipality", label: "Ciudad", placeholder: "Madrid", required: true, className: "md:col-span-3" },
  { name: "province", label: "Provincia", placeholder: "Madrid", required: true, className: "md:col-span-3" },
];

const REVERSE_GEOCODE_DEBOUNCE_MS = 400;

type AddressLookupStatus = "idle" | "loading" | "error";

export const DealershipForm = ({ onSuccess }: DealershipFormProps) => {
  const setIsOpen = useFormDialogStore((state) => state.setIsOpen);
  const selectedId = useSelectedIdStore((state) => state.selectedId);

  const formSchema = selectedId ? updateDealershipSchema : createDealershipSchema;
  type FormSchema = z.infer<typeof formSchema>;

  const [member_profiles, set_member_profiles] = useState<
    Record<string, DealershipMemberProfile>
  >({});

  const { data: dealershipResponse } = useQuery({
    queryKey: ["dealership", selectedId],
    queryFn: () => dealershipService.findOne(selectedId!),
    enabled: !!selectedId,
  });

  const form = useForm<FormSchema>({
    resolver: asFormResolver<FormSchema>(formSchema),
    defaultValues: EMPTY_DEALERSHIP_FORM_VALUES,
  });

  const dealership = dealershipResponse?.data;
  const avatarUrl = useWatch({ control: form.control, name: "avatar_url" });
  const bannerUrl = useWatch({ control: form.control, name: "banner_url" });
  const dealershipName = useWatch({ control: form.control, name: "name" });
  const lat = useWatch({ control: form.control, name: "lat" });
  const lng = useWatch({ control: form.control, name: "lng" });
  const addressDetailsValues = useWatch({
    control: form.control,
    name: "address_details",
  });
  const displayName = dealershipName?.trim() || "Concesionario";
  const hasLocation = Number.isFinite(lat) && Number.isFinite(lng);

  /** Último texto `address` conocido (guardado o de la vista previa) y los campos con los que se obtuvo. */
  const [lookupAddressBaseline, setLookupAddressBaseline] =
    useState<DealershipAddressBaseline | null>(null);
  const savedAddressBaseline: DealershipAddressBaseline | null = dealership
    ? {
        details: formValuesToAddressDetails(
          addressDetailsToFormValues(dealership.address_details),
        ),
        address: dealership.address ?? "",
      }
    : null;
  const addressBaseline = lookupAddressBaseline ?? savedAddressBaseline;
  const lookupTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lookupRequestIdRef = useRef(0);
  const [addressLookupStatus, setAddressLookupStatus] =
    useState<AddressLookupStatus>("idle");

  useEffect(
    () => () => {
      if (lookupTimerRef.current) clearTimeout(lookupTimerRef.current);
      // Invalida respuestas en vuelo tras desmontar.
      lookupRequestIdRef.current += 1;
    },
    [],
  );

  const runAddressLookup = async (point: { lat: number; lng: number }) => {
    const requestId = ++lookupRequestIdRef.current;
    setAddressLookupStatus("loading");

    const response = await reverseGeocodeService
      .reverseGeocode(point)
      .catch(() => null);

    // El usuario movió el punto mientras tanto: respuesta obsoleta.
    if (requestId !== lookupRequestIdRef.current) return;

    if (!response?.ok || !response.data?.address_details) {
      setAddressLookupStatus("error");
      return;
    }

    const { address, address_details } = response.data;
    const nextValues = addressDetailsToFormValues(address_details);
    // `address_extra` solo lo escribe el usuario: no se pisa si el backend no lo trae.
    const currentExtra = form.getValues("address_details.address_extra");
    if (!nextValues.address_extra && currentExtra?.trim()) {
      nextValues.address_extra = currentExtra;
    }

    form.setValue("address_details", nextValues, {
      shouldDirty: true,
      shouldValidate: form.formState.isSubmitted,
    });
    setLookupAddressBaseline({
      details: formValuesToAddressDetails(addressDetailsToFormValues(address_details)),
      address,
    });
    setAddressLookupStatus("idle");
  };

  const scheduleAddressLookup = (point: { lat: number; lng: number }) => {
    if (lookupTimerRef.current) clearTimeout(lookupTimerRef.current);
    // Invalida cualquier petición en vuelo desde ya, no solo al disparar la nueva.
    lookupRequestIdRef.current += 1;
    setAddressLookupStatus("loading");
    lookupTimerRef.current = setTimeout(() => {
      lookupTimerRef.current = null;
      void runAddressLookup(point);
    }, REVERSE_GEOCODE_DEBOUNCE_MS);
  };

  const handleFillAddressFromMap = () => {
    if (!hasLocation) return;
    if (lookupTimerRef.current) clearTimeout(lookupTimerRef.current);
    void runAddressLookup({ lat, lng });
  };

  const addressPreview = addressDetailsValues
    ? resolveDealershipAddress(
        formValuesToAddressDetails(addressDetailsValues),
        addressBaseline,
      )
    : "";

  useEffect(() => {
    if (!dealership) return;

    const profiles_cache: Record<string, DealershipMemberProfile> = {};
    for (const member of dealership.members ?? []) {
      if (member.profile) {
        profiles_cache[member.profile_id] = member.profile;
      }
    }
    set_member_profiles(profiles_cache);

    form.reset(mapDealershipToFormValues(dealership));
  }, [dealership, form]);

  const handleCacheProfile = (profile: DealershipMemberProfile) => {
    set_member_profiles((current) => ({
      ...current,
      [profile.id]: profile,
    }));
  };

  const buildPayload = (formData: FormSchema) =>
    mapDealershipFormToApiPayload(
      formData,
      resolveDealershipAddress(
        formValuesToAddressDetails(formData.address_details),
        addressBaseline,
      ),
    );

  const onSubmit = async (formData: FormSchema) => {
    const payload = buildPayload(formData);

    if (selectedId) {
      const response = await dealershipService.update(selectedId, payload);
      if (response.ok) {
        toast.success("Concesionario actualizado correctamente");
        setIsOpen(false);
        onSuccess?.();
      } else {
        toast.error(
          response.message || "Error al actualizar el concesionario",
        );
      }
      return;
    }

    const response = await dealershipService.create(payload);
    if (response.ok) {
      toast.success("Concesionario creado correctamente");
      setIsOpen(false);
      onSuccess?.();
    } else {
      toast.error(response.message || "Error al crear el concesionario");
    }
  };

  const member_profiles_map = useMemo(
    () => member_profiles,
    [member_profiles],
  );

  return (
    <form
      className="flex flex-col gap-6"
      onSubmit={form.handleSubmit(onSubmit)}
    >
      <Tabs defaultValue="profile" className="gap-4">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="profile">Perfil</TabsTrigger>
          <TabsTrigger value="members">Miembros</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="flex flex-col gap-4">
          <div className="overflow-hidden rounded-xl border border-blue-100 bg-blue-100/50">
            {bannerUrl ? (
              <div className="relative h-32 w-full bg-blue-200">
                <img
                  src={getImageUrl(bannerUrl)}
                  alt={`Portada de ${displayName}`}
                  className="h-full w-full object-cover"
                />
              </div>
            ) : (
              <div className="h-32 w-full bg-blue-200" />
            )}

            <div className="flex flex-col items-center gap-4 p-6 md:flex-row md:items-end">
              <div className="relative -mt-12 flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-blue-100 bg-blue-200 text-2xl font-bold text-blue-700 md:-mt-16">
                {avatarUrl ? (
                  <img
                    src={getImageUrl(avatarUrl)}
                    alt={displayName}
                    className="size-full object-cover"
                  />
                ) : (
                  <Building2 className="size-8" aria-hidden />
                )}
              </div>

              <div className="flex-1 text-center md:text-left">
                <h2 className="text-2xl font-bold">{displayName}</h2>
                <p className="text-sm font-medium text-muted-foreground">
                  {selectedId
                    ? "Actualiza la información pública del concesionario"
                    : "Completa los datos para registrar el concesionario"}
                </p>
              </div>
            </div>
          </div>

          <section className="flex flex-col gap-6 rounded-xl border p-4">
            <div className="flex flex-col gap-1">
              <h2 className="text-sm font-semibold">Perfil público</h2>
              <p className="text-sm text-muted-foreground">
                Datos visibles en el perfil del concesionario.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <Controller
                name="avatar_url"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <ImageInput
                      label="Logo de tu concesionario"
                      description="PNG, JPG o WEBP. Se mostrará como avatar."
                      bucketName="dealership-images"
                      path="avatars"
                      referenceId={selectedId ?? undefined}
                      value={field.value?.trim() ? field.value : null}
                      onChange={(value) => field.onChange(value ?? "")}
                    />
                    {fieldState.error ? (
                      <FieldError errors={[fieldState.error]} />
                    ) : null}
                  </Field>
                )}
              />

              <Controller
                name="banner_url"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <ImageInput
                      label="Foto de portada"
                      description="PNG, JPG o WEBP. Se mostrará en la cabecera."
                      bucketName="dealership-images"
                      path="banners"
                      referenceId={selectedId ?? undefined}
                      value={field.value?.trim() ? field.value : null}
                      onChange={(value) => field.onChange(value ?? "")}
                    />
                    {fieldState.error ? (
                      <FieldError errors={[fieldState.error]} />
                    ) : null}
                  </Field>
                )}
              />
            </div>

            <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2">
              <Controller
                name="name"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field
                    data-invalid={fieldState.invalid}
                    className="md:col-span-2"
                  >
                    <FieldLabel htmlFor="dealership-name">Nombre</FieldLabel>
                    <Input
                      id="dealership-name"
                      type="text"
                      placeholder="Auto Norte Madrid"
                      aria-invalid={fieldState.invalid}
                      {...field}
                    />
                    {fieldState.error ? (
                      <FieldError errors={[fieldState.error]} />
                    ) : null}
                  </Field>
                )}
              />

              <Controller
                name="description"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field
                    data-invalid={fieldState.invalid}
                    className="md:col-span-2"
                  >
                    <FieldLabel htmlFor="dealership-description">
                      Descripción{" "}
                      <span className="font-normal text-muted-foreground">
                        (opcional)
                      </span>
                    </FieldLabel>
                    <Textarea
                      id="dealership-description"
                      rows={4}
                      placeholder="Cuéntanos qué hace especial a tu concesionario"
                      aria-invalid={fieldState.invalid}
                      {...field}
                    />
                    {fieldState.error ? (
                      <FieldError errors={[fieldState.error]} />
                    ) : null}
                  </Field>
                )}
              />

              <Controller
                name="website_url"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="dealership-website">
                      Sitio web{" "}
                      <span className="font-normal text-muted-foreground">
                        (opcional)
                      </span>
                    </FieldLabel>
                    <Input
                      id="dealership-website"
                      type="text"
                      inputMode="url"
                      placeholder="tuconcesionario.com o https://www.tuconcesionario.com"
                      aria-invalid={fieldState.invalid}
                      {...field}
                    />
                    {fieldState.error ? (
                      <FieldError errors={[fieldState.error]} />
                    ) : null}
                  </Field>
                )}
              />

              <Controller
                name="email"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="dealership-email">
                      Correo de contacto
                    </FieldLabel>
                    <Input
                      id="dealership-email"
                      type="email"
                      placeholder="contacto@tuconcesionario.com"
                      aria-invalid={fieldState.invalid}
                      {...field}
                    />
                    {fieldState.error ? (
                      <FieldError errors={[fieldState.error]} />
                    ) : null}
                  </Field>
                )}
              />

              <Controller
                name="phone"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="dealership-phone">Teléfono</FieldLabel>
                    <PhoneInput
                      value={field.value}
                      onChange={field.onChange}
                      ariaInvalid={fieldState.invalid}
                    />
                    {form.formState.errors.phone?.phone_code ? (
                      <FieldError
                        errors={[form.formState.errors.phone.phone_code]}
                      />
                    ) : null}
                    {form.formState.errors.phone?.phone ? (
                      <FieldError errors={[form.formState.errors.phone.phone]} />
                    ) : null}
                  </Field>
                )}
              />

              <Controller
                name="show_phone"
                control={form.control}
                render={({ field }) => (
                  <Field className="md:col-span-2">
                    <div className="flex items-center justify-between gap-4 rounded-lg border bg-muted/40 px-4 py-3">
                      <div className="space-y-1">
                        <FieldLabel htmlFor="dealership-show-phone">
                          Mostrar teléfono en perfil público
                        </FieldLabel>
                        <FieldDescription>
                          Si lo desactivas, se ocultará el botón de llamar y el
                          contacto telefónico en el perfil público.
                        </FieldDescription>
                      </div>
                      <Switch
                        id="dealership-show-phone"
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        aria-label="Mostrar teléfono en perfil público"
                      />
                    </div>
                  </Field>
                )}
              />
            </div>

            <Field
              data-invalid={
                Boolean(form.formState.errors.lat) ||
                Boolean(form.formState.errors.lng)
              }
            >
              <FieldLabel>Ubicación en el mapa</FieldLabel>
              <Controller
                name="lat"
                control={form.control}
                render={({ field: latField, fieldState }) => (
                  <MapInput
                    value={{ lat: latField.value, lng }}
                    onChange={({ lat: nextLat, lng: nextLng }) => {
                      latField.onChange(nextLat);
                      form.setValue("lng", nextLng, {
                        shouldDirty: true,
                        shouldValidate: true,
                      });
                      scheduleAddressLookup({ lat: nextLat, lng: nextLng });
                    }}
                    ariaInvalid={
                      fieldState.invalid || Boolean(form.formState.errors.lng)
                    }
                  />
                )}
              />
              {form.formState.errors.lat ? (
                <FieldError errors={[form.formState.errors.lat]} />
              ) : null}
              {form.formState.errors.lng && !form.formState.errors.lat ? (
                <FieldError errors={[form.formState.errors.lng]} />
              ) : null}
            </Field>

            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex flex-col gap-1">
                  <h3 className="text-sm font-semibold">Dirección</h3>
                  <p className="text-sm text-muted-foreground">
                    Se rellena al elegir el punto en el mapa. Revisa y corrige
                    lo que haga falta.
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="shrink-0"
                  onClick={handleFillAddressFromMap}
                  disabled={!hasLocation || addressLookupStatus === "loading"}
                >
                  {addressLookupStatus === "loading" ? (
                    <Loader2 className="size-4 animate-spin" aria-hidden />
                  ) : (
                    <MapPinned className="size-4" aria-hidden />
                  )}
                  Rellenar desde el mapa
                </Button>
              </div>

              <div aria-live="polite" className="text-sm">
                {addressLookupStatus === "loading" ? (
                  <p className="text-muted-foreground">Buscando dirección…</p>
                ) : null}
                {addressLookupStatus === "error" ? (
                  <p className="text-amber-700 dark:text-amber-400">
                    No se pudo obtener la dirección automáticamente. Complétala
                    a mano.
                  </p>
                ) : null}
              </div>

              <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-6">
                {ADDRESS_FIELDS.map((addressField) => (
                  <Controller
                    key={addressField.name}
                    name={`address_details.${addressField.name}`}
                    control={form.control}
                    render={({ field, fieldState }) => (
                      <Field
                        data-invalid={fieldState.invalid}
                        className={addressField.className}
                      >
                        <FieldLabel
                          htmlFor={`dealership-address-${addressField.name}`}
                        >
                          {addressField.label}
                          {addressField.required ? null : (
                            <span className="font-normal text-muted-foreground">
                              {" "}
                              (opcional)
                            </span>
                          )}
                        </FieldLabel>
                        <Input
                          id={`dealership-address-${addressField.name}`}
                          type="text"
                          placeholder={addressField.placeholder}
                          aria-invalid={fieldState.invalid}
                          {...field}
                          value={field.value ?? ""}
                        />
                        {fieldState.error ? (
                          <FieldError errors={[fieldState.error]} />
                        ) : null}
                      </Field>
                    )}
                  />
                ))}
              </div>

              <div
                className={cn(
                  "rounded-lg border bg-muted/40 px-4 py-3 text-sm",
                  !addressPreview && "text-muted-foreground",
                )}
              >
                <span className="font-medium text-foreground">
                  Dirección resultante:{" "}
                </span>
                {addressPreview || "Completa los campos de dirección"}
              </div>
            </div>
          </section>

          <section className="flex flex-col gap-4 rounded-xl border p-4">
            <div className="flex flex-col gap-1">
              <h2 className="text-sm font-semibold">Destacado y límites</h2>
              <p className="text-sm text-muted-foreground">
                Ajustes internos del dashboard. No forman parte del perfil
                público.
              </p>
            </div>

            <Controller
              name="is_featured"
              control={form.control}
              render={({ field }) => (
                <Field className="rounded-lg border p-4">
                  <div className="flex items-start gap-3">
                    <Checkbox
                      id="is_featured"
                      checked={field.value ?? false}
                      onCheckedChange={(checked) =>
                        field.onChange(checked === true)
                      }
                      aria-label="Marcar concesionario como destacado"
                    />
                    <div>
                      <FieldLabel htmlFor="is_featured" className="m-0">
                        Destacado
                      </FieldLabel>
                      <p className="text-sm text-muted-foreground">
                        Aparece primero en listados y en la sección de
                        concesionarios destacados del inicio.
                      </p>
                    </div>
                  </div>
                </Field>
              )}
            />

            <div className="grid gap-4 md:grid-cols-3">
              <Controller
                name="max_listings"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="max_listings">
                      Anuncios activos (máx.)
                    </FieldLabel>
                    <Input
                      id="max_listings"
                      type="number"
                      min={0}
                      aria-invalid={fieldState.invalid}
                      value={field.value ?? 3}
                      onChange={(event) =>
                        field.onChange(Number(event.target.value))
                      }
                    />
                    {fieldState.error ? (
                      <FieldError errors={[fieldState.error]} />
                    ) : null}
                  </Field>
                )}
              />
              <Controller
                name="max_photos"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="max_photos">
                      Fotos por anuncio (máx.)
                    </FieldLabel>
                    <Input
                      id="max_photos"
                      type="number"
                      min={0}
                      aria-invalid={fieldState.invalid}
                      value={field.value ?? 6}
                      onChange={(event) =>
                        field.onChange(Number(event.target.value))
                      }
                    />
                    {fieldState.error ? (
                      <FieldError errors={[fieldState.error]} />
                    ) : null}
                  </Field>
                )}
              />
              <Controller
                name="allow_videos"
                control={form.control}
                render={({ field }) => (
                  <Field className="flex items-center gap-3 pt-6">
                    <Checkbox
                      id="allow_videos"
                      checked={field.value ?? false}
                      onCheckedChange={(checked) =>
                        field.onChange(checked === true)
                      }
                      aria-label="Permitir vídeos en anuncios"
                    />
                    <FieldLabel htmlFor="allow_videos" className="m-0">
                      Permitir vídeos
                    </FieldLabel>
                  </Field>
                )}
              />
            </div>
          </section>
        </TabsContent>

        <TabsContent value="members">
          <DealershipMembersEditor
            control={form.control}
            setValue={form.setValue}
            member_profiles={member_profiles_map}
            onProfileCached={handleCacheProfile}
            errors={form.formState.errors}
          />
        </TabsContent>
      </Tabs>

      <div className="flex justify-end">
        <Button
          type="submit"
          disabled={
            addressLookupStatus === "loading" || form.formState.isSubmitting
          }
        >
          {selectedId ? "Actualizar concesionario" : "Crear concesionario"}
        </Button>
      </div>
    </form>
  );
};
