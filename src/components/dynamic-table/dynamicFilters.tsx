import { useEffect, useState } from "react";
import { useFiltersManager } from "@/hooks/useFiltersManager";
import { useFilterPopoverStore } from "@/stores/useFilterPopoverStore";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { SearchIcon, XIcon } from "lucide-react";
import type { DynamicTableFilter } from "./types";

const ALL_VALUE = "__all__";
const SEARCH_DEBOUNCE_MS = 400;

/** Valores de los filtros dados, normalizados desde la URL. */
const toFilterValues = (
  filters: DynamicTableFilter[],
  values: Record<string, unknown>,
): Record<string, string | undefined> =>
  Object.fromEntries(
    filters.map((filter) => [filter.key, toFilterValue(values[filter.key])]),
  );

/** Valor de la URL o `undefined` si está vacío. */
const toFilterValue = (value: unknown): string | undefined => {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed ? trimmed : undefined;
};

interface FilterFieldProps {
  filter: DynamicTableFilter;
  value: string | undefined;
  values: Record<string, string | undefined>;
  onChange: (value: string | undefined) => void;
  id: string;
}

/** Control de un filtro. Igual para la barra externa y para el popover. */
const FilterField = ({ filter, value, values, onChange, id }: FilterFieldProps) => {
  if (filter.type === "custom" && filter.render) {
    return <>{filter.render({ value, onChange, values })}</>;
  }

  if (filter.type === "select") {
    return (
      <Select
        items={[
          { label: "Todos", value: ALL_VALUE },
          ...(filter.options ?? []),
        ]}
        value={value ?? ALL_VALUE}
        onValueChange={(next) =>
          onChange(next && next !== ALL_VALUE ? next : undefined)
        }
      >
        <SelectTrigger id={id} aria-label={filter.label} className="w-full">
          <SelectValue placeholder={filter.placeholder ?? "Todos"} />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL_VALUE}>Todos</SelectItem>
          {filter.options?.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    );
  }

  if (filter.type === "date") {
    return (
      <Input
        id={id}
        type="date"
        aria-label={filter.label}
        value={value ?? ""}
        onChange={(event) => onChange(toFilterValue(event.target.value))}
      />
    );
  }

  return (
    <TextFilterInput
      id={id}
      placeholder={filter.placeholder ?? filter.label}
      label={filter.label}
      value={value}
      onChange={onChange}
    />
  );
};

/** Texto con debounce: escribe en la URL tras una pausa, no en cada tecla. */
const TextFilterInput = ({
  id,
  placeholder,
  label,
  value,
  onChange,
}: {
  id: string;
  placeholder: string;
  label: string;
  value: string | undefined;
  onChange: (value: string | undefined) => void;
}) => {
  const [draft, setDraft] = useState(value ?? "");

  // Sincroniza si la URL cambia desde fuera (p. ej. "Limpiar" o un enlace).
  useEffect(() => {
    setDraft(value ?? "");
  }, [value]);

  useEffect(() => {
    const next = toFilterValue(draft);
    if (next === value) return;
    const timer = window.setTimeout(() => onChange(next), SEARCH_DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [draft, value, onChange]);

  return (
    <Input
      id={id}
      type="text"
      aria-label={label}
      placeholder={placeholder}
      value={draft}
      onChange={(event) => setDraft(event.target.value)}
    />
  );
};

/**
 * Filtros `isExternalFilter`: van junto al título de la tabla.
 * Aplican al cambiar y vuelven a la página 1.
 */
export const ExternalFilters = ({
  filters,
  path,
}: {
  filters: DynamicTableFilter[];
  path: string;
}) => {
  const { values, handleManyChanges } = useFiltersManager({ path });
  const current_values = toFilterValues(filters, values);

  if (filters.length === 0) return null;

  return (
    <div className="flex flex-row flex-wrap items-center gap-2">
      {filters.map((filter) => {
        const id = `ext-filter-${filter.key}`;
        const value = current_values[filter.key];
        return (
          <div key={filter.key} className="min-w-40">
            <FilterField
              filter={filter}
              id={id}
              value={value}
              values={current_values}
              onChange={(next) =>
                handleManyChanges({ [filter.key]: next, page: "1" })
              }
            />
          </div>
        );
      })}
    </div>
  );
};

/** Filtros internos: se editan en el popover y se aplican con "Buscar". */
export const PopoverFilters = ({
  filters,
  path,
}: {
  filters: DynamicTableFilter[];
  path: string;
}) => {
  const setIsOpen = useFilterPopoverStore((state) => state.setIsOpen);
  const { values, handleManyChanges } = useFiltersManager({ path });
  const [draft, setDraft] = useState<Record<string, string | undefined>>({});

  const current = (key: string) =>
    key in draft ? draft[key] : toFilterValue(values[key]);
  const current_values = Object.fromEntries(
    filters.map((filter) => [filter.key, current(filter.key)]),
  );

  const setDraftValue = (key: string, value: string | undefined) =>
    setDraft((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const patch: Record<string, string | undefined> = { page: "1" };
    for (const filter of filters) {
      patch[filter.key] = current(filter.key);
    }
    handleManyChanges(patch);
    setDraft({});
    setIsOpen(false);
  };

  const handleReset = () => {
    const patch: Record<string, string | undefined> = { page: "1" };
    for (const filter of filters) {
      patch[filter.key] = undefined;
    }
    handleManyChanges(patch);
    setDraft({});
    setIsOpen(false);
  };

  return (
    <form
      id="popover-filters-form"
      onSubmit={handleSubmit}
      className="flex flex-col gap-4"
    >
      {filters.map((filter) => {
        const id = `pop-filter-${filter.key}`;
        return (
          <div key={filter.key} className="flex flex-col gap-1.5">
            <Label htmlFor={id}>{filter.label}</Label>
            <FilterField
              filter={filter}
              id={id}
              value={current(filter.key)}
              values={current_values}
              onChange={(next) => setDraftValue(filter.key, next)}
            />
          </div>
        );
      })}
      <div className="flex flex-row justify-end gap-2">
        <Button type="button" variant="outline" onClick={handleReset}>
          Limpiar
          <XIcon className="size-4" />
        </Button>
        <Button type="submit">
          Buscar
          <SearchIcon className="size-4" />
        </Button>
      </div>
    </form>
  );
};

/** Cuántos filtros internos tienen valor en la URL (para el badge del botón). */
export const countActiveFilters = (
  filters: DynamicTableFilter[],
  values: Record<string, unknown>,
): number =>
  filters.filter((filter) => toFilterValue(values[filter.key]) !== undefined)
    .length;
