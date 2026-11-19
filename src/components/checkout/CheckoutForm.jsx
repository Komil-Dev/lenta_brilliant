import React, { useState } from "react";
import { Loader2 } from "lucide-react";
import { useLanguage } from "@/lib/LanguageContext";
import { useCart } from "@/lib/CartContext";
import { api } from "@/lib/api";
import { isValidPhone } from "@/lib/format";
import FormField from "@/components/shared/FormField";

const CUSTOMER_KEY = "lb-customer";
const ORDERS_KEY = "lb-orders";
const read = (k, fb) => { try { return JSON.parse(localStorage.getItem(k)) ?? fb; } catch { return fb; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* ignore */ } };

export default function CheckoutForm({ onSuccess }) {
  const { t, lang } = useLanguage();
  const { items, count, clear } = useCart();
  const saved = read(CUSTOMER_KEY, null);
  const [form, setForm] = useState({ customer_name: "", phone: "", telegram_username: "", school: "", notes: "", ...(saved || {}) });
  const [remember, setRemember] = useState(!!saved);
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);
  const set = (k, filter) => (e) => setForm({ ...form, [k]: filter ? filter(e.target.value) : e.target.value });
  const phoneOnly = (v) => v.replace(/[^\d+\s()-]/g, "");
  const validate = (f) => {
    const errs = {};
    if (!f.customer_name.trim()) errs.customer_name = t("common.required");
    if (!isValidPhone(f.phone)) errs.phone = t("common.invalidPhone");
    return errs;
  };

  const submit = async (e) => {
    e.preventDefault();
    const errs = validate(form);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setSending(true);
    setFailed(false);
    const tg = form.telegram_username.trim();
    const payload = { ...form, telegram_username: tg && !tg.startsWith("@") ? `@${tg}` : tg, language: lang,
      items: items.filter((i) => !i.unavailable).map((i) => ({ product_id: i.product_id, color: i.color, quantity: i.quantity })) };
    try {
      const res = await api.submitOrder(payload);
      if (remember) write(CUSTOMER_KEY, { customer_name: form.customer_name, phone: form.phone, telegram_username: payload.telegram_username, school: form.school });
      else localStorage.removeItem(CUSTOMER_KEY);
      write(ORDERS_KEY, [{ number: res.order_number, phone: form.phone, date: new Date().toISOString() }, ...read(ORDERS_KEY, [])].slice(0, 10));
      onSuccess(res.order_number);
      clear();
    } catch {
      setFailed(true);
    }
    setSending(false);
  };

  const opt = t("common.optional");
  const blur = (k) => () => setErrors((p) => ({ ...p, [k]: validate(form)[k] }));
  return (
    <form onSubmit={submit} noValidate className="grid gap-5 sm:grid-cols-2">
      <FormField label={t("checkout.name")} error={errors.customer_name}><input className="field" value={form.customer_name} onChange={set("customer_name")} onBlur={blur("customer_name")} autoComplete="name" /></FormField>
      <FormField label={t("checkout.phone")} error={errors.phone}><input className="field" type="tel" inputMode="tel" placeholder="+998" value={form.phone} onChange={set("phone", phoneOnly)} onBlur={blur("phone")} autoComplete="tel" /></FormField>
      <FormField label={t("checkout.telegram")} optional optionalLabel={opt}><input className="field" placeholder="@username" value={form.telegram_username} onChange={set("telegram_username")} /></FormField>
      <FormField label={t("checkout.school")} optional optionalLabel={opt}><input className="field" value={form.school} onChange={set("school")} /></FormField>
      <FormField label={t("checkout.quantity")} className="sm:col-span-2"><input className="field bg-muted" value={count} readOnly /></FormField>
      <FormField label={t("checkout.notes")} optional optionalLabel={opt} className="sm:col-span-2">
        <textarea rows={4} className="field h-auto py-3" placeholder={t("checkout.notesPh")} value={form.notes} onChange={set("notes")} />
      </FormField>
      <label className="flex cursor-pointer items-center gap-3 text-sm sm:col-span-2">
        <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="h-4 w-4 rounded border-border accent-foreground" />
        <span className="text-muted-foreground">{t("checkout.remember")}</span>
      </label>
      {failed && <p role="alert" className="text-sm text-destructive sm:col-span-2">{t("common.error")}</p>}
      <button disabled={sending} className="flex h-12 items-center justify-center gap-2 rounded-full bg-foreground text-sm font-semibold text-background transition hover:opacity-90 disabled:opacity-60 sm:col-span-2">
        {sending && <Loader2 className="h-4 w-4 animate-spin" />}
        {sending ? t("checkout.submitting") : t("checkout.submit")}
      </button>
    </form>
  );
}
