import React from "react";
import { Link } from "react-router-dom";
import { ShoppingBag, ArrowRight, AlertCircle } from "lucide-react";
import { useLanguage } from "@/lib/LanguageContext";
import { useCart } from "@/lib/CartContext";
import { useProducts } from "@/hooks/useSiteData";
import PageHero from "@/components/shared/PageHero";
import CartRow from "@/components/cart/CartRow";
import OrderSummary from "@/components/cart/OrderSummary";
import ProductGrid from "@/components/product/ProductGrid";

export default function Cart() {
  const { t } = useLanguage();
  const { items, count, hasUnavailable, clear } = useCart();
  const { data: products = [] } = useProducts();
  const suggestions = products.filter((p) => !items.some((i) => i.product_id === p.id)).slice(0, 4);

  return (
    <>
      <PageHero compact title={t("cart.title")} subtitle={count ? `${count} ${t("cart.items")}` : undefined} />
      <section className="container-lb pb-16 md:pb-24">
        {items.length === 0 ? (
          <div className="mx-auto flex max-w-lg flex-col items-center rounded-[2rem] border border-dashed border-border py-20 text-center">
            <ShoppingBag className="h-9 w-9 text-muted-foreground" />
            <p className="mt-5 text-xl font-semibold tracking-tight">{t("cart.empty")}</p>
            <p className="mt-1 text-sm text-muted-foreground">{t("cart.emptyText")}</p>
            <Link to="/products" className="mt-8 rounded-full bg-foreground px-7 py-3.5 text-sm font-semibold text-background transition hover:opacity-90">{t("cart.continue")}</Link>
          </div>
        ) : (
          <div className="grid gap-10 lg:grid-cols-[1fr_400px] lg:gap-14">
            <div>
              {hasUnavailable && (
                <div role="alert" className="mb-4 flex items-start gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" /> {t("cart.unavailableNote")}
                </div>
              )}
              <ul className="border-t border-border">{items.map((i) => <CartRow key={i.key} item={i} />)}</ul>
              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 text-sm">
                <Link to="/products" className="text-muted-foreground underline underline-offset-4 hover:text-foreground">{t("cart.continue")}</Link>
                <button onClick={() => { if (window.confirm(t("cart.clearConfirm"))) clear(); }} className="text-muted-foreground underline underline-offset-4 hover:text-destructive">{t("cart.clear")}</button>
              </div>
            </div>
            <div className="lg:sticky lg:top-28 lg:self-start">
              <OrderSummary>
                <Link to="/checkout" aria-disabled={hasUnavailable} onClick={(e) => hasUnavailable && e.preventDefault()}
                  className={`group mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-full text-sm font-semibold transition ${hasUnavailable ? "cursor-not-allowed bg-muted text-muted-foreground" : "bg-foreground text-background hover:opacity-90"}`}>
                  {t("cart.checkout")} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </OrderSummary>
            </div>
          </div>
        )}
        {suggestions.length > 0 && (
          <div className="mt-20 md:mt-28">
            <h2 className="mb-10 text-3xl font-semibold tracking-tighter md:text-5xl">{t("cart.youMayLike")}</h2>
            <ProductGrid products={suggestions} />
          </div>
        )}
      </section>
    </>
  );
}
