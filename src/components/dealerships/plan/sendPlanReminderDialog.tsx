import { useState } from "react";
import { BellIcon } from "lucide-react";
import { toast } from "sonner";

import CustomAlertDialog from "@/components/ui/customAlertDialog";
import { IconButton } from "@/components/ui/iconButton";
import { planAccessGrantService } from "@/services/users/planAccessGrantService";

interface SendPlanReminderDialogProps {
  profile_id: string;
  dealership_name: string;
  onSuccess?: () => void;
}

/** Reenvía manualmente el aviso de vencimiento del plan asignado (grant). */
export const SendPlanReminderDialog = ({
  profile_id,
  dealership_name,
  onSuccess,
}: SendPlanReminderDialogProps) => {
  const [is_sending, setIsSending] = useState(false);

  const handleConfirm = async () => {
    setIsSending(true);
    try {
      const response = await planAccessGrantService.sendExpiryReminder(profile_id);
      if (!response.ok) {
        toast.error(response.message || "No se pudo enviar el recordatorio");
        return;
      }
      toast.success("Recordatorio enviado");
      onSuccess?.();
    } finally {
      setIsSending(false);
    }
  };

  return (
    <CustomAlertDialog
      title="Enviar recordatorio de vencimiento"
      description={`Se enviará el email y la notificación de vencimiento del plan a ${dealership_name}. Puedes reenviarlo cuantas veces quieras.`}
      onConfirm={handleConfirm}
      confirmText="Enviar"
      confirmVariant="default"
      isConfirming={is_sending}
      trigger={
        <IconButton text="Enviar recordatorio" variant="outline" size="icon-sm" aria-label="Enviar recordatorio">
          <BellIcon className="size-4" aria-hidden />
        </IconButton>
      }
    />
  );
};
