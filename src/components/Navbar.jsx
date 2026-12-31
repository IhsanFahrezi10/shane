import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  FiSun,
  FiMoon,
  FiHome,
  FiUser,
  FiBriefcase,
  FiCode,
  FiFolder,
  FiActivity,
  FiMail,
} from "react-icons/fi";
import { FaSpotify } from "react-icons/fa";
import { profile } from "../data/profile";
import { useTheme } from "../hooks/useTheme";

const NAV_LINKS = [
  { name: "Home", shortName: "Home", href: "#hero", icon: FiHome, id: "hero" },
  { name: "About", shortName: "About", href: "#about", icon: FiUser, id: "about" },
  { name: "Experience", shortName: "Exp", href: "#experience", icon: FiBriefcase, id: "experience" },
  { name: "Skills", shortName: "Skills", href: "#skills", icon: FiCode, id: "skills" },
  { name: "Projects", shortName: "Projects", href: "#projects", icon: FiFolder, id: "projects" },
  { name: "Running", shortName: "Run", href: "#running", icon: FiActivity, id: "running" },
  { name: "Spotify", shortName: "Spotify", href: "#spotify", icon: FaSpotify, id: "spotify" },
  { name: "Contact", shortName: "Contact", href: "#contact", icon: FiMail, id: "contact" },
];

export default function Navbar() {
  const { theme, toggle } = useTheme();
  const [activeSection, setActiveSection] = useState("hero");

  // Observasi section yang sedang aktif di viewport
  useEffect(() => {
    const handleScroll = () => {
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40) {
        setActiveSection("contact");
        return;
      }

      const scrollPos = window.scrollY + 200;
      for (const link of NAV_LINKS) {
        const el = document.querySelector(link.href);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPos >= top && scrollPos < top + height) {
            setActiveSection(link.id);
            break;
          }
        }
      }
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleNavClick = (e, href, id) => {
    e.preventDefault();
    setActiveSection(id);
    if (window.__lenis) {
      window.__lenis.scrollTo(href === "#hero" ? 0 : href, {
        offset: href === "#hero" ? 0 : -40,
        duration: 1.2,
      });
    } else {
      const target = href === "#hero" ? document.body : document.querySelector(href);
      if (target) {
        target.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

  return (
    <>
      {/* ========================================================
          1. DESKTOP FLOATING NAVBAR (MD+)
         ======================================================== */}
      <motion.nav
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
        className="hidden md:block fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-6xl"
      >
        <div className="liquid-glass rounded-2xl flex items-center justify-between px-4 lg:px-6 py-3.5 shadow-xl border border-white/40 dark:border-white/10 backdrop-blur-2xl">
          <span className="refraction-layer" aria-hidden />

          {/* Brand Logo */}
          <motion.a
            href="#hero"
            onClick={(e) => handleNavClick(e, "#hero", "hero")}
            className="font-display text-lg lg:text-xl tracking-tight relative z-10 flex items-center gap-0.5 group shrink-0"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
          >
            <span>{profile.brand}</span>
            <span className="text-accent inline-block transition-transform duration-300 group-hover:scale-150">
              .
            </span>
          </motion.a>

          {/* Desktop Menu Links */}
          <div className="flex items-center gap-0.5 lg:gap-1.5 text-xs lg:text-sm font-medium relative z-10">
            {NAV_LINKS.map((l) => {
              const isActive = activeSection === l.id;
              return (
                <a
                  key={l.id}
                  href={l.href}
                  onClick={(e) => handleNavClick(e, l.href, l.id)}
                  className={`relative px-2.5 lg:px-3.5 py-1.5 rounded-full transition-colors duration-300 whitespace-nowrap ${
                    isActive
                      ? "text-black font-semibold dark:text-black"
                      : "text-neutral-700 dark:text-neutral-300 hover:text-black dark:hover:text-white"
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="desktopNavActivePill"
                      className="absolute inset-0 bg-accent rounded-full -z-10 shadow-sm"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                  {l.name}
                </a>
              );
            })}
          </div>

          {/* Theme Toggle Button */}
          <motion.button
            onClick={toggle}
            aria-label="Toggle theme"
            className="relative z-10 p-2.5 rounded-full bg-black/5 dark:bg-white/10 hover:bg-accent hover:text-black dark:hover:bg-accent dark:hover:text-black transition-colors shrink-0"
            whileTap={{ scale: 0.85, rotate: 180 }}
            whileHover={{ scale: 1.1 }}
          >
            {theme === "light" ? <FiMoon size={16} /> : <FiSun size={16} />}
          </motion.button>
        </div>
      </motion.nav>

      {/* ========================================================
          2. MOBILE TOP MINIMAL BAR (MD:HIDDEN)
         ======================================================== */}
      <motion.header
        initial={{ y: -40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="md:hidden fixed top-3 left-3 right-3 z-40 flex items-center justify-between pointer-events-none"
      >
        {/* Brand Pill */}
        <a
          href="#hero"
          onClick={(e) => handleNavClick(e, "#hero", "hero")}
          className="pointer-events-auto liquid-glass px-4 py-2 rounded-full flex items-center gap-1 font-display text-sm tracking-tight border border-white/30 dark:border-white/10 shadow-md"
        >
          <span className="refraction-layer" aria-hidden />
          <span>{profile.brand}</span>
          <span className="text-accent font-bold">.</span>
        </a>

        {/* Theme Toggle Pill */}
        <motion.button
          onClick={toggle}
          aria-label="Toggle theme"
          className="pointer-events-auto liquid-glass p-2.5 rounded-full border border-white/30 dark:border-white/10 shadow-md flex items-center justify-center hover:bg-accent active:scale-90 transition-transform"
          whileTap={{ scale: 0.85 }}
        >
          <span className="refraction-layer" aria-hidden />
          {theme === "light" ? <FiMoon size={16} /> : <FiSun size={16} />}
        </motion.button>
      </motion.header>

      {/* ========================================================
          3. MOBILE BOTTOM DOCK NAVIGATION (MD:HIDDEN) - LIQUID GLASS
         ======================================================== */}
      <motion.nav
        initial={{ y: 80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="md:hidden fixed bottom-4 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-1.5rem)] max-w-md pointer-events-auto"
      >
        <div className="liquid-glass rounded-full px-1.5 py-1.5 flex items-center justify-between shadow-[0_12px_40px_rgba(0,0,0,0.35)] border border-white/40 dark:border-white/15 backdrop-blur-2xl">
          <span className="refraction-layer" aria-hidden />

          {NAV_LINKS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;

            return (
              <a
                key={item.id}
                href={item.href}
                onClick={(e) => handleNavClick(e, item.href, item.id)}
                className="relative flex-1 min-w-0 flex flex-col items-center justify-center px-0.5 py-1.5 rounded-full transition-colors"
                aria-label={item.name}
              >
                {isActive && (
                  <motion.div
                    layoutId="mobileActiveDockBubble"
                    className="absolute inset-0 bg-accent rounded-full -z-10 shadow-md"
                    transition={{ type: "spring", stiffness: 450, damping: 32 }}
                  />
                )}

                <motion.div
                  whileTap={{ scale: 0.8 }}
                  className={`flex flex-col items-center transition-colors ${
                    isActive
                      ? "text-black"
                      : "text-neutral-600 dark:text-neutral-400 hover:text-black dark:hover:text-white"
                  }`}
                >
                  {item.id === "spotify" ? (
                    <Icon size={16} />
                  ) : (
                    <Icon size={16} strokeWidth={isActive ? 2.5 : 2} />
                  )}
                  <span className="text-[8px] font-medium tracking-tight mt-0.5 leading-none whitespace-nowrap">
                    {item.shortName}
                  </span>
                </motion.div>
              </a>
            );
          })}
        </div>
      </motion.nav>
    </>
  );
}