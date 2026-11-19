import React, { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import { motion } from "framer-motion";
import { NAV_ITEMS } from "@/config/site";
import { useLanguage } from "@/lib/LanguageContext";
import Logo from "./Logo";
import LanguageSwitcher from "./LanguageSwitcher";
import ThemeToggle from "./ThemeToggle";
import CartButton from "./CartButton";
import WishlistLink from "./WishlistLink";
import MobileMenu from "./MobileMenu";

export default function Header() {
  const { t } = useLanguage();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`sticky top-0 z-40 border-b transition-all duration-500 ${scrolled ? "border-border bg-background/80 backdrop-blur-xl" : "border-transparent bg-background"}`}>
      <div className="container-lb grid h-16 grid-cols-[auto_1fr_auto] items-center gap-4 md:h-[72px]">
        <Logo />
        <nav className="hidden items-center justify-center gap-1 lg:flex">
          {NAV_ITEMS.map((item) => (
            <NavLink key={item.key} to={item.to} end={item.to === "/"} className={({ isActive }) => `relative isolate rounded-full px-4 py-2 text-sm font-medium transition-colors ${isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground"}`}>
              {({ isActive }) => (
                <>
                  {isActive && <motion.span layoutId="site-nav-pill" className="absolute inset-0 -z-10 rounded-full bg-muted" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                  {t(`nav.${item.key}`)}
                </>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="col-start-3 flex items-center justify-self-end gap-2">
          <div className="hidden items-center gap-2 lg:flex"><ThemeToggle /><LanguageSwitcher /></div>
          <WishlistLink />
          <CartButton />
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}
