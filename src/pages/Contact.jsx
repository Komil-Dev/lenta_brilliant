import React from "react";
import { useLanguage } from "@/lib/LanguageContext";
import PageHero from "@/components/shared/PageHero";
import Reveal from "@/components/shared/Reveal";
import ContactInfo from "@/components/contact/ContactInfo";
import ContactForm from "@/components/contact/ContactForm";

export default function Contact() {
  const { t } = useLanguage();
  return (
    <>
      <PageHero title={t("contact.title")} subtitle={t("contact.subtitle")} />
      <section className="container-lb grid gap-10 py-12 md:py-20 lg:grid-cols-12 lg:gap-14">
        <Reveal className="lg:col-span-5"><ContactInfo /></Reveal>
        <Reveal delay={0.1} className="rounded-[2rem] bg-muted/40 p-6 ring-1 ring-border md:p-10 lg:col-span-7">
          <h2 className="mb-8 text-3xl font-semibold tracking-tighter">{t("contact.formTitle")}</h2>
          <ContactForm />
        </Reveal>
      </section>
    </>
  );
}