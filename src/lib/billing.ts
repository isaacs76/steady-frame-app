import { toast } from "sonner";
import type { SosPlanId } from "./sos";

export async function purchase(_planId: SosPlanId): Promise<void> {
  toast.info("Paiement bientôt disponible");
}
export async function restorePurchases(): Promise<void> {
  toast.info("Restauration des achats bientôt disponible");
}