import { FiArrowUp } from "react-icons/fi";
import { profile } from "../data/profile";
import Reveal from "./ui/Reveal";

export default function Footer() {
  const scrollToTop = () => {
    if (window.__lenis) {
      window.__lenis.scrollTo(0, { duration: 1.2 });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <footer className="relative w-full mt-20">
      <div className="w-full bg-black dark:bg-accent rounded-t-[2rem] md:rounded-t-[4rem] px-6 pt-12 pb-28 md:py-16 relative overflow-hidden">
        {/* Soft sheen */}
        <div className="absolute inset-0 bg-gradient-to-br from-white/[0.06] via-transparent to-transparent dark:from-black/[0.06] pointer-events-none" />

        {/* Inner top highlight */}
        <div className="absolute top-0 inset-x-[10%] h-px bg-gradient-to-r from-transparent via-white/40 to-transparent dark:via-black/40" />

        <div className="relative z-10 max-w-6xl mx-auto text-center">
          <Reveal>
            <p className="font-display text-3xl md:text-5xl text-white dark:text-black mb-4">
              {profile.brand}
              <span className="text-accent dark:text-black">.</span>
            </p>
          </Reveal>

          <Reveal delay={0.1}>
            <p className="text-sm text-white/70 dark:text-black/70 mb-8">
              &copy; {new Date().getFullYear()} {profile.brand}
            </p>
          </Reveal>

          <Reveal delay={0.15}>
            <div className="flex items-center justify-center gap-2 text-xs uppercase tracking-[0.3em] text-accent dark:text-black/75 mb-8">
              <span className="w-8 h-px bg-accent/60 dark:bg-black/30" />
              <span>Righty Tighty, Lefty Loosey</span>
              <span className="w-8 h-px bg-accent/60 dark:bg-black/30" />
            </div>
          </Reveal>

          <Reveal delay={0.2}>
            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Back to top"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium border border-white/20 dark:border-black/20 text-white/85 dark:text-black/85 hover:bg-accent hover:text-black hover:border-accent dark:hover:bg-black dark:hover:text-accent dark:hover:border-black transition-colors cursor-pointer"
            >
              <FiArrowUp size={14} />
              <span>Back to top</span>
            </button>
          </Reveal>
        </div>
      </div>
    </footer>
  );
}