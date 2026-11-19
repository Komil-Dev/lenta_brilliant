import React, { useState } from "react";
import { NavLink, Link, useLocation, useOutlet } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { LayoutDashboard, Package, ShoppingCart, Images, MessageSquareQuote, Mail, Settings, ExternalLink, Loader2 } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { useLanguage } from "@/lib/LanguageContext";
import Logo from "@/components/layout/Logo";
import ThemeToggle from "@/components/layout/ThemeToggle";
import LanguageSwitcher from "@/components/layout/LanguageSwitcher";
import Tilt from "@/components/shared/Tilt";

const NAV = [
  ["dashboard", "/admin", LayoutDashboard], ["products", "/admin/products", Package], ["orders", "/admin/orders", ShoppingCart],
  ["portfolio", "/admin/portfolio", Images], ["testimonials", "/admin/testimonials", MessageSquareQuote],
  ["messages", "/admin/messages", Mail], ["settings", "/admin/settings", Settings]
];

function AdminLogin() {
  const { login } = useAuth();
  const { t } = useLanguage();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError("");
    try { await login(email, password); }
    catch (err) { setError(err.message || t("admin.noAccessText")); }
    finally { setBusy(false); }
  };

  return (
    <div className="min-h-screen bg-muted/40 p-6 text-foreground">
      <div className="mx-auto flex min-h-[80vh] max-w-md items-center justify-center">
        <Tilt max={3} className="w-full">
          <form onSubmit={submit} className="w-full rounded-3xl border border-border bg-card p-8 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.25)]">
            <div className="mb-8"><Logo /><p className="eyebrow mt-4">{t("admin.title")}</p></div>
            <div className="space-y-4">
              <div><label className="mb-2 block text-sm font-medium">Email</label><input className="field" type="email" required value={email} onChange={e => setEmail(e.target.value)} /></div>
              <div><label className="mb-2 block text-sm font-medium">Password</label><input className="field" type="password" required value={password} onChange={e => setPassword(e.target.value)} /></div>
              {error && <p className="text-sm text-destructive">{error}</p>}
              <button disabled={busy} className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-foreground text-sm font-semibold text-background transition hover:opacity-90 disabled:opacity-60">
                {busy && <Loader2 className="h-4 w-4 animate-spin" />} {t("admin.login")}
              </button>
            </div>
            <Link to="/" className="mt-5 block text-center text-sm text-muted-foreground hover:text-foreground">{t("common.backHome")}</Link>
          </form>
        </Tilt>
      </div>
    </div>
  );
}

export default function AdminLayout() {
  const { user, isAuthenticated, logout } = useAuth();
  const { t } = useLanguage();
  const location = useLocation();
  const outlet = useOutlet(); // frozen per route so the exit animation shows the old page
  const reduce = useReducedMotion();

  if (!isAuthenticated || user?.role !== "admin") return <AdminLogin />;

  return (
    <div className="min-h-screen bg-muted/40 lg:grid lg:grid-cols-[250px_1fr]">
      <aside className="border-b border-border bg-background lg:sticky lg:top-0 lg:h-screen lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between p-5 lg:block">
          <Logo /><p className="eyebrow hidden lg:mt-3 lg:block">{t("admin.title")}</p>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:px-3">
          {NAV.map(([k, to, Icon]) => (
            <NavLink key={k} to={to} end={to === "/admin"} className={({ isActive }) => `relative isolate flex shrink-0 items-center gap-3 rounded-full px-4 py-2.5 text-sm transition-colors ${isActive ? "font-medium text-background" : "text-muted-foreground hover:text-foreground"}`}>
              {({ isActive }) => (
                <>
                  {isActive && <motion.span layoutId="admin-nav-pill" className="absolute inset-0 -z-10 rounded-full bg-foreground" transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 32 }} />}
                  <Icon className="h-4 w-4" />{t(`admin.${k}`)}
                </>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="hidden space-y-3 p-5 lg:absolute lg:bottom-0 lg:block lg:w-full">
          <div className="flex gap-2"><ThemeToggle /><LanguageSwitcher /></div>
          <button onClick={logout} className="text-sm text-muted-foreground hover:text-foreground">{t("admin.logout") || "Logout"}</button>
          <Link to="/" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"><ExternalLink className="h-4 w-4" />{t("admin.viewSite")}</Link>
        </div>
      </aside>
      <main className="min-w-0 p-5 md:p-10">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={location.pathname}
            initial={reduce ? false : { opacity: 0, y: 16, rotateX: -5 }}
            animate={{ opacity: 1, y: 0, rotateX: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformPerspective: 1200, transformOrigin: "50% 0%" }}
          >
            {outlet}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
