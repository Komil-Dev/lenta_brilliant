import React, { useState } from "react";
import { Loader2, Check } from "lucide-react";
import { useLanguage } from "@/lib/LanguageContext";
import { useProducts } from "@/hooks/useSiteData";
import { api } from "@/lib/api";
import { isValidPhone } from "@/lib/format";
import FormField from "@/components/shared/FormField";

const EMPTY = { name: "", phone: "", product: "", color: "", quantity: "", message: "" };

export default function ContactForm() {
  const { t, loc } = useLanguage();
  const { data: products = [] } = useProducts();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [state, setState] = useState("idle");
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.name.trim()) errs.name = t("common.required");
    if (!isValidPhone(form.phone)) errs.phone = t("common.invalidPhone");
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setState("sending");
    try {
      await api.submitMessage(form);
      setForm(EMPTY);
      setState("sent");
    } catch {
      setState("error");
    }
  };

  if (state === "sent") {
    return (
      <div className="flex flex-col items-center py-16 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-foreground text-background"><Check className="h-6 w-6" /></span>
        <h3 className="mt-6 text-2xl font-semibold">{t("contact.sentTitle")}</h3>
        <p className="mt-2 text-muted-foreground">{t("contact.sentText")}</p>
        <button onClick={() => setState("idle")} className="mt-8 rounded-full border border-border px-5 py-3 text-sm hover:border-foreground">{t("contact.again")}</button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="grid gap-5 sm:grid-cols-2">
      <FormField label={t("contact.name")} error={errors.name}><input className="field" value={form.name} onChange={set("name")} autoComplete="name" /></FormField>
      <FormField label={t("contact.phone")} error={errors.phone}><input className="field" type="tel" placeholder="+998" value={form.phone} onChange={set("phone")} autoComplete="tel" /></FormField>
      <FormField label={t("contact.product")} className="sm:col-span-2">
        <select className="field cursor-pointer" value={form.product} onChange={set("product")}>
          <option value="">{t("contact.choose")}</option>
          {products.map((p) => <option key={p.id} value={loc(p, "name")}>{loc(p, "name")}</option>)}
        </select>
      </FormField>
      <FormField label={t("contact.color")}><input className="field" placeholder={t("contact.colorPh")} value={form.color} onChange={set("color")} /></FormField>
      <FormField label={t("contact.quantity")}><input className="field" type="number" min="1" value={form.quantity} onChange={set("quantity")} /></FormField>
      <FormField label={t("contact.message")} className="sm:col-span-2"><textarea rows={4} className="field h-auto py-3" value={form.message} onChange={set("message")} /></FormField>
      {state === "error" && <p className="text-sm text-destructive sm:col-span-2">{t("common.error")}</p>}
      <button disabled={state === "sending"} className="flex h-12 items-center justify-center gap-2 rounded-full bg-foreground text-sm font-semibold text-background transition hover:opacity-90 disabled:opacity-60 sm:col-span-2">
        {state === "sending" && <Loader2 className="h-4 w-4 animate-spin" />}
        {state === "sending" ? t("contact.sending") : t("contact.send")}
      </button>
    </form>
  );
}