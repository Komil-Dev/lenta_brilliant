import React from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useLanguage } from "@/lib/LanguageContext";
import { useCategories, useProducts } from "@/hooks/useSiteData";
import { useIsMobile } from "@/hooks/use-mobile";
import { formatPrice } from "@/lib/format";
import ProductModal from "@/components/product/ProductModal";
import useSite from "@/hooks/useSite";

const SAG = 34; // how far the rail sags in the middle (% of the rail box height)
const railY = (x) => 4 * SAG * x * (1 - x); // x = 0..1 along the rail
const SWAP_MS = 5000; // the rail changes to the next set of ribbons every 5 seconds

// Entrance / exit of a ribbon; the parent group drives which state is active.
const VARS = {
  hidden: { opacity: 0, y: -60, rotateX: -35 },
  show: (i) => ({ opacity: 1, y: 0, rotateX: 0, transition: { duration: 1, delay: 0.1 + i * 0.07, ease: [0.22, 1, 0.36, 1] } }),
  exit: (i) => ({ opacity: 0, y: -90, rotateX: 40, transition: { duration: 0.5, delay: i * 0.03, ease: [0.4, 0, 1, 1] } })
};
const xAt = (i, n) => (n === 1 ? 0.5 : 0.07 + 0.86 * (i / (n - 1)));
const SWALLOW = "[clip-path:polygon(0_0,100%_0,100%_100%,50%_92%,0_100%)]";

const isLight = (hex = "") => {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  if (!/^[0-9a-f]{6}$/i.test(full)) return false;
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16));
  return 0.299 * r + 0.587 * g + 0.114 * b > 150;
};

function HangingRibbon({ product, x, index, active, reduce, label, onOpen }) {
  const mx = useMotionValue(0), my = useMotionValue(0);
  const rotY = useSpring(useTransform(mx, [-0.5, 0.5], [-26, 26]), { stiffness: 140, damping: 14 });
  const rotX = useSpring(useTransform(my, [-0.5, 0.5], [16, -16]), { stiffness: 140, damping: 14 });
  const color = product?.colors?.[0] || "#d7b56d";
  const price = product ? formatPrice(product.price, "").trim() : "";

  const move = (e) => {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };
  const leave = () => { mx.set(0); my.set(0); };

  return (
    <div className="absolute -translate-x-1/2" style={{ left: `${x * 100}%`, top: `${railY(x)}%` }}>
      <motion.div variants={VARS} custom={index} style={{ transformPerspective: 1000, transformOrigin: "50% 0%" }}>
        <motion.div
          style={{ transformOrigin: "50% 0%" }}
          animate={reduce ? undefined : { rotateZ: [-1.8, 1.8, -1.8], scale: active ? 1.05 : 1 }}
          transition={{ rotateZ: { duration: 5 + (index % 3) * 0.7, repeat: Infinity, ease: "easeInOut", delay: index * 0.2 }, scale: { type: "spring", stiffness: 200, damping: 18 } }}
        >
          {product ? (
            <motion.button
              type="button"
              onClick={onOpen}
              onPointerMove={move}
              onPointerLeave={leave}
              whileTap={reduce ? undefined : { scale: 0.97 }}
              style={{ rotateX: rotX, rotateY: rotY, transformPerspective: 900, transformOrigin: "50% 0%" }}
              aria-label={`${label}, ${price}`}
              className="group relative flex flex-col items-center rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-foreground/60"
            >
              <span className="h-5 w-px bg-foreground/40" />
              <span className="-mt-px h-2 w-2 rounded-full border border-foreground/50 bg-background" />
              <span className="relative mt-0.5 block drop-shadow-[0_18px_14px_rgba(0,0,0,0.18)]">
                <span className={`relative block h-[190px] w-14 sm:h-[250px] sm:w-[68px] ${SWALLOW}`} style={{ backgroundColor: color }}>
                  <span className="absolute inset-0 bg-gradient-to-r from-black/15 via-white/20 to-black/20" />
                  <span className="absolute inset-y-0 left-1.5 w-px bg-[#C9A45C]/80" />
                  <span className="absolute inset-y-0 right-1.5 w-px bg-[#C9A45C]/80" />
                  <span className="absolute inset-x-0 bottom-12 top-5 flex items-center justify-center overflow-hidden">
                    <span className="rotate-180 text-[9px] font-semibold uppercase tracking-[0.22em] [writing-mode:vertical-rl]" style={{ color: isLight(color) ? "#7a5a1f" : "#e2c27d" }}>{label}</span>
                  </span>
                </span>
                <span className={`absolute -right-4 top-10 origin-top-left rounded-[3px] bg-card px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-card-foreground shadow-sm ring-1 ring-foreground/10 transition-transform duration-300 group-hover:rotate-[22deg] ${active ? "rotate-[22deg]" : "rotate-[8deg]"}`}>{price}</span>
              </span>
            </motion.button>
          ) : (
            <div className="flex flex-col items-center" aria-hidden>
              <span className="h-5 w-px bg-foreground/30" />
              <span className={`mt-1 block h-[190px] w-14 animate-pulse bg-muted sm:h-[250px] sm:w-[68px] ${SWALLOW}`} />
            </div>
          )}
        </motion.div>
      </motion.div>
    </div>
  );
}

export default function Hero() {
  const { t, loc } = useLanguage();
  const site = useSite();
  const reduce = useReducedMotion();
  const isMobile = useIsMobile();
  const { data: products = [], isLoading } = useProducts();
  const { data: categories = [] } = useCategories();
  const count = isMobile ? 4 : 8;
  // Pages of ribbons. With more products than fit, each page is a different set (wrapping around).
  const pages = React.useMemo(() => {
    const N = products.length;
    if (!N) return [];
    if (N <= count) return [products];
    return Array.from({ length: Math.ceil(N / count) }, (_, p) => Array.from({ length: count }, (_, k) => products[(p * count + k) % N]));
  }, [products, count]);
  const [page, setPage] = React.useState(0);
  const [spot, setSpot] = React.useState(0);
  const [paused, setPaused] = React.useState(false);
  const [open, setOpen] = React.useState(null);
  const pageIdx = pages.length ? page % pages.length : 0;
  const items = pages[pageIdx] || [];
  const slots = items.length || (isLoading ? count : 0);
  const multi = pages.length > 1;

  React.useEffect(() => {
    if (reduce || paused || open || !items.length) return;
    const id = window.setTimeout(() => {
      if (multi) setPage((v) => (v + 1) % pages.length);
      else setSpot((v) => (v + 1) % items.length);
    }, SWAP_MS);
    return () => window.clearTimeout(id);
  }, [reduce, paused, open, multi, pages.length, items.length, page, spot]);

  const title = loc(site, "hero_title") || "Premium bitiruv lentalari";
  const words = title.split(" ");
  const tailLen = words.length >= 3 ? 2 : 1;
  const head = words.slice(0, -tailLen).join(" ");
  const tail = words.slice(-tailLen).join(" ");
  const up = (d) => ({ initial: reduce ? false : { opacity: 0, y: 24 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.9, delay: d, ease: [0.22, 1, 0.36, 1] } });
  const catName = (p) => { const c = categories.find((x) => x.slug === p?.category); return c ? loc(c, "name") : ""; };

  return (
    <section className="relative isolate overflow-hidden bg-background text-foreground">
      <div className="container-lb pt-14 text-center md:pt-20">
        <motion.p {...up(0.05)} className="text-[11px] font-semibold uppercase tracking-[0.3em]">
          {t("hero.eyebrow1")}<span className="mx-3 text-muted-foreground/50">|</span><span className="text-muted-foreground">{t("hero.eyebrow2")}</span>
        </motion.p>
        <motion.h1 {...up(0.15)} className="mx-auto mt-6 max-w-5xl text-[2.6rem] font-semibold leading-[1.02] tracking-tighter sm:text-6xl md:text-7xl lg:text-[5.5rem]">
          {head} <span className="text-muted-foreground/70">{tail}</span>
        </motion.h1>
      </div>

      <div className="relative mt-10 h-[330px] w-full sm:h-[390px] md:mt-14" onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)}>
        <div className="relative mx-auto h-24 w-full max-w-[1600px]">
          <svg viewBox="0 0 1000 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
            <path d={`M0 0 Q500 ${2 * SAG} 1000 0`} fill="none" strokeWidth="8" vectorEffect="non-scaling-stroke" className="stroke-foreground/10" />
            <path d={`M0 0 Q500 ${2 * SAG} 1000 0`} fill="none" strokeWidth="2" vectorEffect="non-scaling-stroke" className="stroke-foreground/50" />
          </svg>
          <AnimatePresence mode="wait">
            <motion.div key={pageIdx} className="absolute inset-0" initial={reduce ? false : "hidden"} animate="show" exit="exit">
              {Array.from({ length: slots }).map((_, i) => (
                <HangingRibbon
                  key={`${items[i]?.id || "s"}-${i}`}
                  product={items[i]}
                  x={xAt(i, slots)}
                  index={i}
                  active={!multi && !!items.length && i === spot}
                  reduce={reduce}
                  label={items[i] ? loc(items[i], "name") : ""}
                  onOpen={() => setOpen(items[i])}
                />
              ))}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <div className="container-lb grid items-end gap-8 pb-14 md:grid-cols-3 md:pb-20">
        <p className="order-3 text-center text-xs text-muted-foreground md:order-1 md:text-left">{t("hero.hint")}</p>
        <div className="order-2 mx-auto flex w-full max-w-[220px] flex-col items-center gap-2">
          <div className="h-[2px] w-full bg-foreground/15" aria-hidden>
            <motion.span className="block h-[2px] bg-foreground" animate={{ width: `${(multi ? ((pageIdx + 1) / pages.length) : items.length ? (spot + 1) / items.length : 0) * 100}%` }} transition={{ type: "spring", stiffness: 120, damping: 20 }} />
          </div>
          {multi ? (
            <div className="flex items-center gap-1" role="group" aria-label="Ribbon sets">
              {pages.map((_, i) => (
                <button key={i} onClick={() => setPage(i)} aria-label={`${i + 1} / ${pages.length}`} aria-current={i === pageIdx} className="group grid h-6 w-6 place-items-center">
                  <span className={`block h-1.5 rounded-full transition-all ${i === pageIdx ? "w-5 bg-foreground" : "w-1.5 bg-foreground/25 group-hover:bg-foreground/50"}`} />
                </button>
              ))}
            </div>
          ) : (
            <span className="text-[11px] tabular-nums text-muted-foreground" aria-hidden>{String(items.length ? spot + 1 : 0).padStart(2, "0")} / {String(items.length).padStart(2, "0")}</span>
          )}
        </div>
        <div className="order-1 text-center md:order-3 md:text-right">
          <p className="ml-auto max-w-xs text-sm leading-6 text-muted-foreground md:max-w-[19rem]">{loc(site, "hero_subtitle")}</p>
          <div className="mt-4 flex items-center justify-center gap-6 md:justify-end">
            <Link to="/products" className="group inline-flex items-center gap-2 text-sm font-semibold underline underline-offset-[6px] decoration-foreground/40 transition hover:decoration-foreground">
              {t("common.viewProducts")} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <Link to="/contact" className="text-sm text-muted-foreground underline underline-offset-[6px] decoration-foreground/20 transition hover:text-foreground">{t("common.contactUs")}</Link>
          </div>
        </div>
      </div>

      <ProductModal product={open} categoryName={catName(open)} onClose={() => setOpen(null)} />
    </section>
  );
}
