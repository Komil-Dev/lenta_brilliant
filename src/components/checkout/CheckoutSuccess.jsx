import React, { useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { Check, Copy } from "lucide-react";
import { useLanguage } from "@/lib/LanguageContext";

const FALL = [["#0F1F3D", 8], ["#C9A45C", 22], ["#7a1f2b", 36], ["#F2EEE6", 50], ["#1F3E78", 64], ["#C9A45C", 78], ["#2d4a3e", 92]];

export default function CheckoutSuccess({ orderNumber }) {
  const { t } = useLanguage();
  const reduce = useReducedMotion();
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(orderNumber); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { /* clipboard blocked */ }
  };
  return (
    <div className="relative mx-auto flex max-w-md flex-col items-center py-16 text-center">
      {!reduce && (
        <div className="pointer-events-none absolute inset-x-0 -top-4 h-72 overflow-hidden" aria-hidden>
          {FALL.map(([c, left], i) => (
            <motion.span key={i} className="absolute top-0 block h-12 w-3 [clip-path:polygon(0_0,100%_0,100%_100%,50%_82%,0_100%)]" style={{ left: `${left}%`, backgroundColor: c }}
              initial={{ y: -60, opacity: 0, rotate: -20 }} animate={{ y: 260, opacity: [0, 1, 1, 0], rotate: [-20, 25, -15] }} transition={{ duration: 2.6, delay: i * 0.12, ease: "easeIn" }} />
          ))}
        </div>
      )}
      <motion.span initial={reduce ? false : { scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 260, damping: 16 }} className="flex h-16 w-16 items-center justify-center rounded-full bg-foreground text-background"><Check className="h-7 w-7" /></motion.span>
      <h1 className="mt-8 text-4xl font-semibold tracking-tighter">{t("checkout.successTitle")}</h1>
      <p className="mt-3 text-muted-foreground">{t("checkout.successText")}</p>
      {orderNumber && (
        <button onClick={copy} className="mt-6 inline-flex items-center gap-3 rounded-full border border-border px-5 py-3 text-sm transition hover:border-foreground" aria-label={t("checkout.copy")}>
          {t("checkout.orderNo")}: <span className="font-semibold tabular-nums">{orderNumber}</span>
          {copied ? <><Check className="h-4 w-4" /><span className="text-xs text-muted-foreground">{t("checkout.copied")}</span></> : <Copy className="h-4 w-4 text-muted-foreground" />}
        </button>
      )}
      <p className="mt-4 max-w-xs text-xs text-muted-foreground">{t("checkout.trackHint")}</p>
      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <Link to="/track" className="rounded-full bg-foreground px-6 py-3.5 text-sm font-semibold text-background transition hover:opacity-90">{t("checkout.track")}</Link>
        <Link to="/" className="rounded-full border border-border px-6 py-3.5 text-sm font-semibold transition hover:border-foreground">{t("common.backHome")}</Link>
      </div>
    </div>
  );
}
