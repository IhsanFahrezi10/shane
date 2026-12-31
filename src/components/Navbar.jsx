import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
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
  FiMenu,
  FiX,
} from "react-icons/fi";
import { FaSpotify } from "react-icons/fa";
import { profile } from "../data/profile";
import { useTheme } from "../hooks/useTheme";

const NAV_LINKS = [
  { name: "Home", href: "#hero", icon: FiHome, id: "hero" },
  { name: "About", href: "#about", icon: FiUser, id: "about" },
  { name: "Experience", href: "#experience", icon: FiBriefcase, id: "experience" },
  { name: "Skills", href: "#skills", icon: FiCode, id: "skills" },
  { name: "Projects", href: "#projects", icon: FiFolder, id: "projects" },
  { name: "Running", href: "#running", icon: FiActivity, id: "running" },
  { name: "Spotify", href: "#spotify", icon: FaSpotify, id: "spotify" },
  { name: "Contact", href: "#contact", icon: FiMail, id: "contact" },
];

const SCROLL_SECTIONS = [
  { selector: "#hero", navId: "hero" },
  { selector: "#about", navId: "about" },
  { selector: "#experience", navId: "experience" },
  { selector: "#skills", navId: "skills" },
  { selector: "#projects", navId: "projects" },
  { selector: "#gallery", navId: "projects" },
  { selector: "#running", navId: "running" },
  { selector: "#spotify", navId: "spotify" },
  { selector: "#contact", navId: "contact" },
];

const MOBILE_PRIMARY_IDS = ["hero", "about", "projects", "contact"];
const MOBILE_MORE_IDS = ["experience", "skills", "running", "spotify"];

const MOBILE_PRIMARY_LINKS = MOBILE_PRIMARY_IDS.map((id) =>
  NAV_LINKS.find((l) => l.id === id)
).filter(Boolean);

const MOBILE_MORE_LINKS = MOBILE_MORE_IDS.map((id) =>
  NAV_LINKS.find((l) => l.id === id)
).filter(Boolean);

export default function Navbar() {
  const { theme, toggle } = useTheme();
  const [activeSection, setActiveSection] = useState("hero");
  const [moreOpen, setMoreOpen] = useState(false);
  const dockRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => {
      if (
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 40
      ) {
        setActiveSection("contact");
        return;
      }

      const scrollLine = window.scrollY + 220;
      let current = "hero";
      for (const sec of SCROLL_SECTIONS) {
        const el = document.querySelector(sec.selector);
        if (!el) continue;
        const top = el.getBoundingClientRect().top + window.scrollY;
        if (top <= scrollLine) {
          current = sec.navId;
        }
      }
      setActiveSection(current);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!moreOpen) return;

    const handleOutside = (e) => {
      if (dockRef.current && !dockRef.current.contains(e.target)) {
        setMoreOpen(false);
      }
    };
    const handleKey = (e) => {
      if (e.key === "Escape") setMoreOpen(false);
    };

    document.addEventListener("pointerdown", handleOutside);
    window.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("pointerdown", handleOutside);
      window.removeEventListener("keydown", handleKey);
    };
  }, [moreOpen]);

  const handleNavClick = (e, href, id) => {
    e.preventDefault();
    setActiveSection(id);
    setMoreOpen(false);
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

  const isMoreActive = MOBILE_MORE_IDS.includes(activeSection);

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
        <a
          href="#hero"
          onClick={(e) => handleNavClick(e, "#hero", "hero")}
          className="pointer-events-auto liquid-glass px-4 py-2 rounded-full flex items-center gap-1 font-display text-sm tracking-tight border border-white/30 dark:border-white/10 shadow-md"
        >
          <span className="refraction-layer" aria-hidden />
          <span>{profile.brand}</span>
          <span className="text-accent font-bold">.</span>
        </a>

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
          3. MOBILE BOTTOM DOCK (5 COMFORTABLE ITEMS + MORE POPOVER)
         ======================================================== */}
      <motion.nav
        ref={dockRef}
        initial={{ y: 80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="md:hidden fixed bottom-4 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-1.5rem)] max-w-sm pointer-events-auto"
      >
        {/* More sections floating drawer */}
        <AnimatePresence>
          {moreOpen && (
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.94 }}
              transition={{ type: "spring", stiffness: 420, damping: 30 }}
              className="absolute bottom-[4.35rem] right-0 w-48 liquid-glass rounded-2xl p-2 shadow-[0_18px_45px_rgba(0,0,0,0.4)] border border-white/40 dark:border-white/15 backdrop-blur-2xl"
            >
              <span className="refraction-layer" aria-hidden />
              <div className="relative z-10 flex flex-col gap-1">
                {MOBILE_MORE_LINKS.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeSection === item.id;
                  return (
                    <a
                      key={item.id}
                      href={item.href}
                      onClick={(e) => handleNavClick(e, item.href, item.id)}
                      className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                        isActive
                          ? "bg-accent text-black font-semibold"
                          : "text-neutral-700 dark:text-neutral-200 hover:bg-black/5 dark:hover:bg-white/10"
                      }`}
                    >
                      <Icon size={16} />
                      <span>{item.name}</span>
                    </a>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main 5-item Dock */}
        <div className="liquid-glass rounded-full px-2 py-1.5 flex items-center justify-between shadow-[0_12px_40px_rgba(0,0,0,0.35)] border border-white/40 dark:border-white/15 backdrop-blur-2xl">
          <span className="refraction-layer" aria-hidden />

          {MOBILE_PRIMARY_LINKS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id && !moreOpen;

            return (
              <a
                key={item.id}
                href={item.href}
                onClick={(e) => handleNavClick(e, item.href, item.id)}
                className="relative flex-1 flex flex-col items-center justify-center py-2 rounded-full transition-colors"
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
                  whileTap={{ scale: 0.84 }}
                  className={`flex flex-col items-center transition-colors ${
                    isActive
                      ? "text-black"
                      : "text-neutral-600 dark:text-neutral-400 hover:text-black dark:hover:text-white"
                  }`}
                >
                  <Icon size={17} strokeWidth={isActive ? 2.5 : 2} />
                  <span className="text-[9px] font-medium tracking-tight mt-0.5 leading-none">
                    {item.name}
                  </span>
                </motion.div>
              </a>
            );
          })}

          <button
            type="button"
            onClick={() => setMoreOpen((prev) => !prev)}
            aria-label="More sections"
            aria-expanded={moreOpen}
            className="relative flex-1 flex flex-col items-center justify-center py-2 rounded-full transition-colors"
          >
            {(moreOpen || isMoreActive) && (
              <motion.div
                layoutId="mobileActiveDockBubble"
                className="absolute inset-0 bg-accent rounded-full -z-10 shadow-md"
                transition={{ type: "spring", stiffness: 450, damping: 32 }}
              />
            )}

            <motion.div
              whileTap={{ scale: 0.84 }}
              className={`flex flex-col items-center transition-colors ${
                moreOpen || isMoreActive
                  ? "text-black"
                  : "text-neutral-600 dark:text-neutral-400 hover:text-black dark:hover:text-white"
              }`}
            >
              {moreOpen ? <FiX size={17} strokeWidth={2.5} /> : <FiMenu size={17} strokeWidth={isMoreActive ? 2.5 : 2} />}
              <span className="text-[9px] font-medium tracking-tight mt-0.5 leading-none">
                {moreOpen ? "Close" : "More"}
              </span>
            </motion.div>
          </button>
        </div>
      </motion.nav>
    </>
  );
}