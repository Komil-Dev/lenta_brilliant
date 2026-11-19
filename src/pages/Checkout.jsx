import React, { useState } from "react";
import { Navigate } from "react-router-dom";
import { Check } from "lucide-react";
import { useLanguage } from "@/lib/LanguageContext";
import { useCart } from "@/lib/CartContext";
import PageHero from "@/components/shared/PageHero";
import CheckoutForm from "@/components/checkout/CheckoutForm";
import CheckoutSuccess from "@/components/checkout/CheckoutSuccess";
import OrderSummary from "@/components/cart/OrderSummary";

function Steps({ current }) {
  const { t } = useLanguage();
  const steps = [t("checkout.stepCart"), t("checkout.stepDetails"), t("checkout.stepDone")];
  return (
    <ol className="mx-auto mt-8 flex max-w-md items-center justify-center gap-3 text-sm">
      {steps.map((s, i) => (
        <li key={s} className="flex items-center gap-3">
          <span className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold ${i < current ? "bg-foreground text-background" : i === current ? "border-2 border-foreground" : "border border-border text-muted-foreground"}`}>
            {i < current ? <Check className="h-3.5 w-3.5" /> : i + 1}
          </span>
          <span className={i === current ? "font-medium" : "text-muted-foreground"}>{s}</span>
          {i < steps.length - 1 && <span className="h-px w-6 bg-border sm:w-10" />}
        </li>
      ))}
    </ol>
  );
}

export default function Checkout() {
  const { t } = useLanguage();
  const { items, hasUnavailable } = useCart();
  const [orderNumber, setOrderNumber] = useState(null);

  if (orderNumber) return <section className="container-lb"><Steps current={3} /><CheckoutSuccess orderNumber={orderNumber} /></section>;
  if (!items.length || hasUnavailable) return <Navigate to="/cart" replace />;

  return (
    <>
      <PageHero compact title={t("checkout.title")} subtitle={t("checkout.subtitle")} />
      <section className="container-lb pb-16 md:pb-24">
        <Steps current={1} />
        <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_400px] lg:gap-14">
          <div><CheckoutForm onSuccess={setOrderNumber} /><p className="mt-5 text-xs text-muted-foreground">{t("checkout.secure")}</p></div>
          <div className="lg:sticky lg:top-28 lg:self-start"><OrderSummary showItems /></div>
        </div>
      </section>
    </>
  );
}
