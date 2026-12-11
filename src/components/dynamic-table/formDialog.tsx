import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTrigger,
} from "../ui/dialog";
import { Button } from "../ui/button";
import { PlusIcon } from "lucide-react";
import { useFormDialogStore } from "@/stores/useFormDialogStore";
import { useSelectedIdStore } from "@/stores/useSelectedIdStore";
import { cn } from "@/lib/utils";
import type { FormSize } from "@/types/form.types";

export const FormDialog = ({
  form,
  size,
  hideCreateButton = false,
  createLabel = "Agregar",
}: {
  form: React.ReactNode;
  size?: FormSize;
  hideCreateButton?: boolean;
  createLabel?: string;
}) => {
  const isOpen = useFormDialogStore((state) => state.isOpen);
  const setIsOpen = useFormDialogStore((state) => state.setIsOpen);
  const setSelectedId = useSelectedIdStore((state) => state.setSelectedId);
  return (
    <Dialog
      open={isOpen}
      onOpenChange={setIsOpen}
      // Limpiar `selectedId` solo cuando termina la animación de cierre: si se
      // limpia antes, el `key` del form cambia y se remonta dentro de un portal
      // que se está desmontando (rompe Google Maps en DealershipForm).
      onOpenChangeComplete={(open) => {
        if (!open && !useFormDialogStore.getState().isOpen) {
          setSelectedId(null);
        }
      }}
    >
      {!hideCreateButton ? (
        <DialogTrigger>
          <Button type="button">
            <PlusIcon />
            {createLabel}
          </Button>
        </DialogTrigger>
      ) : null}
      <DialogContent
        className={cn(
          "md:max-w-2xl max-w-full",
          size === "sm" && "md:max-w-sm",
          size === "md" && "md:max-w-md",
          size === "lg" && "md:max-w-lg",
          size === "xl" && "md:max-w-xl",
          size === "2xl" && "md:max-w-2xl",
          size === "3xl" && "md:max-w-3xl",
          size === "4xl" && "md:max-w-4xl",
          size === "5xl" && "md:max-w-5xl",
          size === "6xl" && "md:max-w-6xl",
          size === "7xl" && "md:max-w-7xl",
          size === "8xl" && "md:max-w-8xl",
          size === "9xl" &&
            " gap-0 overflow-hidden p-0 md:max-w-[min(96vw,96rem)]",
        )}
      >
        <DialogHeader></DialogHeader>
        <div className="max-h-[80vh] overflow-y-auto">{form}</div>
      </DialogContent>
    </Dialog>
  );
};
