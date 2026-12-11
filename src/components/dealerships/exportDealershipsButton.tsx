import { useState } from "react";
import { Download } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { dealershipService } from "./services/dealershipService";
import type { DealershipParams } from "./types/dealership.types";

/** Descarga CSV con los filtros actuales (la URL), sin paginar. */
export const ExportDealershipsButton = ({ params }: { params: DealershipParams }) => {
  const [is_exporting, setIsExporting] = useState(false);

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const result = await dealershipService.exportCsv(params);
      if (!result.ok) {
        toast.error(result.message);
        return;
      }
      const url = URL.createObjectURL(result.blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `concesionarios-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <Button type="button" variant="outline" onClick={handleExport} disabled={is_exporting}>
      <Download className="size-4" />
      {is_exporting ? "Exportando…" : "Exportar"}
    </Button>
  );
};
