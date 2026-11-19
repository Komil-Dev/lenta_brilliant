import React from "react";
import { ToastAction } from "@/components/ui/toast";
import { toast } from "@/components/ui/use-toast";

// Remove a cart line and offer an Undo in the toast.
export function removeWithUndo(cart, item, t, name) {
  cart.remove(item.key);
  toast({
    title: t("cart.removed"), description: name,
    action: <ToastAction altText={t("cart.undo")} onClick={cart.undo}>{t("cart.undo")}</ToastAction>
  });
}
