import React from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Package, ShoppingCart, Mail, Images, MessageSquareQuote, Wallet } from "lucide-react";
import { api } from "@/lib/api";
import { useLanguage } from "@/lib/LanguageContext";
import { formatPrice } from "@/lib/format";
import Tilt from "@/components/shared/Tilt";

export default function AdminDashboard() {
  const { t } = useLanguage();
  const products = useQuery({ queryKey: ["admin", "Product"], queryFn: api.listAllProducts }).data || [];
  const orders = useQuery({ queryKey: ["admin", "Order"], queryFn: api.listOrders }).data || [];
  const messages = useQuery({ queryKey: ["admin", "ContactMessage"], queryFn: api.listMessages }).data || [];
  const portfolio = useQuery({ queryKey: ["admin", "PortfolioItem"], queryFn: api.listPortfolio }).data || [];
  const testimonials = useQuery({ queryKey: ["admin", "Testimonial"], queryFn: api.listTestimonials }).data || [];
  const revenue = orders.filter((o) => o.status !== "cancelled").reduce((s, o) => s + (o.total || 0), 0);

  const stats = [
    [Package, t("admin.totalProducts"), products.length, "/admin/products"],
    [ShoppingCart, t("admin.totalOrders"), orders.length, "/admin/orders"],
    [Mail, t("admin.totalMessages"), messages.length, "/admin/messages"],
    [Images, t("admin.portfolioItems"), portfolio.length, "/admin/portfolio"],
    [MessageSquareQuote, t("admin.totalTestimonials"), testimonials.length, "/admin/testimonials"],
    [Wallet, t("admin.revenue"), formatPrice(revenue, t("common.currency")), "/admin/orders"]
  ];

  return (
    <div>
      <h1 className="mb-8 text-2xl font-semibold tracking-tighter md:text-4xl">{t("admin.dashboard")}</h1>
      <div className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-3">
        {stats.map(([Icon, label, value, to], i) => (
          <Tilt key={label} index={i}>
            <Link to={to} className="block h-full rounded-2xl border border-border bg-card p-5 shadow-sm transition hover:border-gold hover:shadow-[0_24px_40px_-28px_rgba(0,0,0,0.35)] md:p-6">
              <Icon className="h-5 w-5 text-gold" />
              <p className="mt-6 text-xl font-semibold tracking-tight md:text-3xl">{value}</p>
              <p className="mt-1 text-xs text-muted-foreground md:text-sm">{label}</p>
            </Link>
          </Tilt>
        ))}
      </div>
      <h2 className="mb-4 mt-12 text-lg font-semibold">{t("admin.recentOrders")}</h2>
      {orders.length === 0 ? <p className="text-sm text-muted-foreground">{t("admin.empty")}</p> : (
        <ul className="divide-y divide-border rounded-2xl border border-border bg-card">
          {orders.slice(0, 5).map((o) => (
            <li key={o.id} className="flex items-center justify-between gap-3 p-4 text-sm">
              <span className="min-w-0 truncate">{o.order_number} · {o.customer_name}</span>
              <span className="shrink-0 text-muted-foreground">{t(`admin.statuses.${o.status || "new"}`)} · {formatPrice(o.total, t("common.currency"))}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}