import { useEffect, useState } from "react";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ArrowUpDownIcon, GripVerticalIcon, Loader2Icon } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Image } from "@/components/ui/image";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import type { VehicleTypeItem } from "../types/catalog.types";
import { vehicleTypesService } from "../services/vehicleTypesService";

const MAX_VEHICLE_TYPES = 100;

interface VehicleTypesOrderDialogProps {
  onSaved: () => void;
}

export const VehicleTypesOrderDialog = ({
  onSaved,
}: VehicleTypesOrderDialogProps) => {
  const [is_open, set_is_open] = useState(false);
  const [items, set_items] = useState<VehicleTypeItem[]>([]);
  const [is_loading, set_is_loading] = useState(false);
  const [is_saving, set_is_saving] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  useEffect(() => {
    if (!is_open) {
      return;
    }
    let cancelled = false;
    set_is_loading(true);
    vehicleTypesService
      .findAll({
        page: 1,
        limit: MAX_VEHICLE_TYPES,
        order_by: "order",
        order_direction: "ASC",
      })
      .then((result) => {
        if (!cancelled) {
          set_items(result?.data ?? []);
        }
      })
      .catch(() => {
        if (!cancelled) {
          toast.error("Error al cargar los tipos de vehículo");
        }
      })
      .finally(() => {
        if (!cancelled) {
          set_is_loading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [is_open]);

  const handle_drag_end = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) {
      return;
    }
    set_items((current) => {
      const from = current.findIndex((item) => item.id === active.id);
      const to = current.findIndex((item) => item.id === over.id);
      if (from < 0 || to < 0) {
        return current;
      }
      return arrayMove(current, from, to);
    });
  };

  const handle_save = async () => {
    set_is_saving(true);
    const response = await vehicleTypesService.reorder(
      items.map((item) => item.id),
    );
    set_is_saving(false);
    if (!response.ok) {
      toast.error(response.message || "Error al guardar el orden");
      return;
    }
    toast.success("Orden guardado correctamente");
    onSaved();
    set_is_open(false);
  };

  return (
    <Dialog open={is_open} onOpenChange={set_is_open}>
      <DialogTrigger render={<Button type="button" variant="outline" />}>
        <ArrowUpDownIcon className="size-4" />
        Ordenar
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Ordenar tipos de vehículo</DialogTitle>
          <DialogDescription>
            Arrastra los elementos para definir el orden en que se muestran en
            la web y la app.
          </DialogDescription>
        </DialogHeader>

        <div className="max-h-[60vh] overflow-y-auto">
          {is_loading ? (
            <div className="flex justify-center py-8">
              <Loader2Icon className="size-5 animate-spin text-muted-foreground" />
            </div>
          ) : items.length === 0 ? (
            <p className="py-8 text-center text-muted-foreground">
              No hay tipos de vehículo.
            </p>
          ) : (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handle_drag_end}
            >
              <SortableContext
                items={items.map((item) => item.id)}
                strategy={verticalListSortingStrategy}
              >
                <ul className="flex flex-col gap-2">
                  {items.map((item, index) => (
                    <SortableVehicleTypeRow
                      key={item.id}
                      item={item}
                      position={index + 1}
                    />
                  ))}
                </ul>
              </SortableContext>
            </DndContext>
          )}
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => set_is_open(false)}
            disabled={is_saving}
          >
            Cancelar
          </Button>
          <Button
            type="button"
            onClick={handle_save}
            disabled={is_saving || is_loading || items.length === 0}
          >
            {is_saving && <Loader2Icon className="size-4 animate-spin" />}
            Guardar orden
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

interface SortableVehicleTypeRowProps {
  item: VehicleTypeItem;
  position: number;
}

const SortableVehicleTypeRow = ({
  item,
  position,
}: SortableVehicleTypeRowProps) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id });

  return (
    <li
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
      }}
      className={cn(
        "flex items-center gap-3 rounded-lg border bg-background p-2",
        isDragging && "relative z-10 shadow-md",
      )}
    >
      <button
        type="button"
        ref={setActivatorNodeRef}
        className="cursor-grab touch-none rounded p-1 text-muted-foreground hover:bg-muted active:cursor-grabbing"
        aria-label={`Mover ${item.name}`}
        {...attributes}
        {...listeners}
      >
        <GripVerticalIcon className="size-4" />
      </button>
      <span className="w-6 text-right text-xs text-muted-foreground tabular-nums">
        {position}
      </span>
      {item.image_url ? (
        <Image
          src={item.image_url}
          alt=""
          className="size-10 rounded object-contain"
        />
      ) : (
        <div className="size-10 rounded bg-muted" />
      )}
      <span className="truncate font-medium">{item.name}</span>
    </li>
  );
};
