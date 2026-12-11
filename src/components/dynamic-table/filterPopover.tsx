import {
  Popover,
  PopoverContent,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Filter } from "lucide-react";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { useFilterPopoverStore } from "@/stores/useFilterPopoverStore";

export const FilterPopover = ({
  children,
  activeCount = 0,
}: {
  children: React.ReactNode;
  /** Filtros internos con valor; se muestra como badge en el botón. */
  activeCount?: number;
}) => {
  const isOpen = useFilterPopoverStore((state) => state.isOpen);
  const setIsOpen = useFilterPopoverStore((state) => state.setIsOpen);

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger>
        <Button variant="outline">
          <Filter /> Filtros
          {activeCount > 0 ? (
            <Badge variant="secondary">{activeCount}</Badge>
          ) : null}
        </Button>
      </PopoverTrigger>
      <PopoverContent>
        <PopoverHeader>
          <PopoverTitle>Filtros</PopoverTitle>
        </PopoverHeader>
        {children}
      </PopoverContent>
    </Popover>
  );
};
