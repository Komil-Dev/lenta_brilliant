import React, { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { Loader2, Check, PackageSearch } from "lucide-react";
import { Image } from "@/components/ui/image";
import { api } from "@/lib/api";
import { useLanguage } from "@/lib/LanguageContext";
import { formatPrice } from "@/lib/format";
import PageHero from "@/components/shared/PageHero";
import FormField from "@/components/shared/FormField";

const STEPS = ["new", "confirmed", "preparing", "completed"];
const LOCALE = { uz: "uz-UZ", ru: "ru-RU", en: "en-GB" };
const recentOrders = () => { try { return JSON.parse(localStorage.getItem("lb-orders")) || []; } catch { return []; } };

function Timeline({ status }) {
  const { t } = useLanguage();
  const reduce = useReducedMotion();
  const cur = Math.max(0, STEPS.indexOf(status));
  return (
    <div className="relative mt-10 px-2">
      <div className="absolute left-[12.5%] right-[12.5%] top-4 h-px bg-border" />
      <motion.div className="absolute left-[12.5%] top-4 h-px origin-left bg-foreground" style={{ width: "75%" }} initial={reduce ? false : { scaleX: 0 }} animate={{ scaleX: cur / (STEPS.length - 1) }} transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }} />
      <ol className="relative grid grid-cols-4 text-center">
        {STEPS.map((s, i) => (
          <li key={s} className="flex flex-col items-center gap-3">
            <span className={`relative flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold ${i <= cur ? "bg-foreground text-background" : "border border-border bg-background text-muted-foreground"}`}>
              {i < cur ? <Check className="h-4 w-4" /> : i + 1}
              {i === cur && !reduce && <span className="absolute inset-0 animate-ping rounded-full bg-foreground/30" aria-hidden />}
            </span>
            <span className={`text-[11px] leading-tight sm:text-xs ${i <= cur ? "font-medium" : "text-muted-foreground"}`}>{t(`admin.statuses.${s}`)}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

export default function Track() {
  const { t, lang } = useLanguage();
  const [params] = useSearchParams();
  const [number, setNumber] = useState(params.get("number") || "");
  const [phone, setPhone] = useState("");
  const [state, setState] = useState("idle");
  const [order, setOrder] = useState(null);
  const recent = recentOrders();
  const cur = t("common.currency");

  const lookup = async (n = number, p = phone) => {
    if (!n.trim() || !p.trim()) { setState("notfound"); return; }
    setState("loading");
    try {
      setOrder(await api.trackOrder(n.trim(), p.trim()));
      setState("done");
    } catch (e) {
      setState(e.message === "too_many_requests" ? "many" : "notfound");
    }
  };

  return (
    <>
      <PageHero compact title={t("track.title")} subtitle={t("track.subtitle")} />
      <section className="container-lb pb-20 md:pb-28">
        <div className="mx-auto max-w-2xl">
          <form onSubmit={(e) => { e.preventDefault(); lookup(); }} className="grid gap-5 rounded-[2rem] bg-muted/40 p-6 ring-1 ring-border sm:grid-cols-2 md:p-8">
            <FormField label={t("track.number")}><input className="field uppercase" placeholder="LB-XXXXXX" value={number} onChange={(e) => setNumber(e.target.value)} autoComplete="off" /></FormField>
            <FormField label={t("track.phone")}><input className="field" type="tel" inputMode="tel" placeholder="+998" value={phone} onChange={(e) => setPhone(e.target.value.replace(/[^\d+\s()-]/g, ""))} autoComplete="tel" /></FormField>
            <button disabled={state === "loading"} className="flex h-12 items-center justify-center gap-2 rounded-full bg-foreground text-sm font-semibold text-background transition hover:opacity-90 disabled:opacity-60 sm:col-span-2">
              {state === "loading" ? <Loader2 className="h-4 w-4 animate-spin" /> : <PackageSearch className="h-4 w-4" />}
              {state === "loading" ? t("track.checking") : t("track.check")}
            </button>
            {(state === "notfound" || state === "many") && <p role="alert" className="text-sm text-destructive sm:col-span-2">{state === "many" ? t("track.tooMany") : t("track.notFound")}</p>}
          </form>

          {recent.length > 0 && (
            <div className="mt-6">
              <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.3em] text-muted-foreground">{t("track.recent")}</p>
              <div className="flex flex-wrap gap-2">
                {recent.map((r) => (
                  <button key={r.number} onClick={() => { setNumber(r.number); setPhone(r.phone); lookup(r.number, r.phone); }} className="rounded-full border border-border px-4 py-2 text-sm transition hover:border-foreground">
                    <span className="font-medium tabular-nums">{r.number}</span> <span className="text-muted-foreground">· {new Date(r.date).toLocaleDateString(LOCALE[lang])}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {state === "done" && order && (
            <motion.div initial={{ opacity: 0, y: 20, rotateX: 8 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }} style={{ transformPerspective: 1200 }} className="mt-10 rounded-[2rem] border border-border bg-background p-6 shadow-sm md:p-8">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-2xl font-semibold tracking-tighter tabular-nums">{order.order_number}</h2>
                <p className="text-sm text-muted-foreground">{t("track.placed")}: {new Date(order.created_date).toLocaleDateString(LOCALE[lang])}</p>
              </div>
              {order.status === "cancelled" ? (
                <p className="mt-6 rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm">{t("track.cancelledNote")}</p>
              ) : <Timeline status={order.status} />}
              <p className="mb-3 mt-10 text-[11px] font-semibold uppercase tracking-[0.3em] text-muted-foreground">{t("track.items")}</p>
              <ul className="divide-y divide-border">
                {order.items.map((i, k) => (
                  <li key={k} className="flex items-center gap-4 py-3">
                    <div className="h-14 w-12 shrink-0 overflow-hidden rounded-xl bg-muted"><Image src={i.image} alt="" className="h-full w-full object-cover" /></div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{i.name}</p>
                      <p className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">{i.color && <span className="h-3 w-3 rounded-full border border-border" style={{ backgroundColor: i.color }} />}× {i.quantity}</p>
                    </div>
                    <p className="text-sm tabular-nums">{formatPrice(i.price * i.quantity, cur)}</p>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex justify-between border-t border-border pt-4 text-lg font-semibold tracking-tight"><span>{t("track.total")}</span><span className="tabular-nums">{formatPrice(order.total, cur)}</span></div>
            </motion.div>
          )}
        </div>
      </section>
    </>
  );
}
