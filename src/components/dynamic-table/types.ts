/** `accessorKey` admite rutas con punto, p. ej. `user.email` o `role.name`. */

import type { BucketName } from "@/services/files/filesService";

export type DynamicTableColumnType =
  | "badge"
  | "text"
  | "textarea"
  | "long_text"
  | "number"
  | "checkbox"
  | "date"
  | "boolean"
  | "image"
  | "array"
  | "link";
export interface DynamicTableColumn {
  header: string;
  accessorKey: string;
  type: DynamicTableColumnType;
  sortable?: boolean;
  showArrayItems?:boolean;
  modifiable?: boolean;
  arrayDisplayKey?: string;
  bucketName?: BucketName;
  /** Prefijo de clave en object storage para columnas `image` (p. ej. `categories`). */
  image_upload_path?: string;
  /** Ancho estimado en px (virtualización) o ancho mínimo sugerido. */
  size?: number;
  /** Solo si necesitas fijar un mínimo o máximo explícito en px. */
  minSize?: number;
  maxSize?: number;
  /** Solo `long_text`: caracteres visibles antes de truncar con "…" (default 30). */
  maxChars?: number;
  /** Celda personalizada. Castear `row` al tipo de la fila. Tiene prioridad sobre `type`. */
  render?: (row: unknown) => React.ReactNode;
}

export interface DynamicTableFilterOption {
  label: string;
  value: string;
}

export interface DynamicTableFilterRenderProps {
  value: string | undefined;
  onChange: (value: string | undefined) => void;
  /** Valores actuales de todos los filtros (para selectores dependientes). */
  values: Record<string, string | undefined>;
}

export interface DynamicTableFilter {
  /** Query param que escribe el filtro. */
  key: string;
  label: string;
  type: "text" | "select" | "date" | "custom";
  /** true → se muestra junto al título y aplica al cambiar. false → dentro del popover "Filtros". */
  isExternalFilter?: boolean;
  placeholder?: string;
  options?: DynamicTableFilterOption[];
  /** Solo `custom`: componente propio (p. ej. selectores dinámicos). */
  render?: (props: DynamicTableFilterRenderProps) => React.ReactNode;
}

export interface DynamicTableAction {
  key: string;
  label: string;
  component: React.ReactNode;
}