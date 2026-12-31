import { useState, useCallback, lazy, Suspense } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiGithub, FiLinkedin, FiInstagram, FiMail } from "react-icons/fi";
import { profile } from "../data/profile";
import Reveal from "./ui/Reveal";
import AnimatedText from "./ui/AnimatedText";
import Magnetic from "./ui/Magnetic";
import LazyMount3D from "./ui/LazyMount3D";

const Keycaps3D = lazy(() => import("./Keycaps3D"));

const KEY_LABELS = {
  code: "</>  Projects",
  it: "IT  Experience",
  hire: "GO!  Send Email",
};

export default function Contact() {
  const { socials } = profile;
  const [hoveredKey, setHoveredKey] = useState(null);

  const items = [
    { icon: FiGithub, label: "GitHub", href: socials.github },
    { icon: FiLinkedin, label: "LinkedIn", href: socials.linkedin },
    { icon: FiInstagram, label: "Instagram", href: socials.instagram },
    { icon: FiMail, label: "Email", href: socials.email },
  ];

  const handleKeyPress = useCallback(
    (keyId) => {
      if (keyId === "code") {
        document.getElementById("projects")?.scrollIntoView({ behavior: "smooth" });
      } else if (keyId === "it") {
        document.getElementById("experience")?.scrollIntoView({ behavior: "smooth" });
      } else if (keyId === "hire") {
        window.location.href = socials.email;
      }
    },
    [socials.email]
  );

  return (
    <section id="contact" className="py-16 md:py-20 px-4 md:px-6">
      <div className="max-w-4xl mx-auto text-center relative z-10">
        <h2 className="font-display text-5xl md:text-7xl mb-6">
          <AnimatedText text="Let's" />{" "}
          <span className="text-outline">
            <AnimatedText text="Talk" delay={0.2} />
          </span>
        </h2>
        <Reveal delay={0.2}>
          <p className="text-neutral-600 dark:text-neutral-400 mb-4">
            Feel free to reach out to me if you have any questions
          </p>
        </Reveal>

        {/* Interactive 3D Mechanical Keycaps (lazy-mounted + hover-only cue) */}
        <div className="max-w-md mx-auto mb-6">
          <LazyMount3D
            className="w-full"
            fallback={<div className="w-full h-[210px] md:h-[240px]" />}
          >
            <Suspense fallback={<div className="w-full h-[210px] md:h-[240px]" />}>
              <Keycaps3D
                onKeyPress={handleKeyPress}
                onHoverChange={setHoveredKey}
              />
            </Suspense>
          </LazyMount3D>

          <div className="h-7 flex items-center justify-center">
            <AnimatePresence mode="wait">
              {hoveredKey && KEY_LABELS[hoveredKey] && (
                <motion.span
                  key={hoveredKey}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.14 }}
                  className="inline-block text-[11px] font-mono px-3 py-1 rounded-full glass text-neutral-700 dark:text-neutral-200"
                >
                  {KEY_LABELS[hoveredKey]}
                </motion.span>
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-4">
          {items.map(({ icon: Icon, label, href }, i) => (
            <Reveal key={label} delay={0.3 + i * 0.08}>
              <Magnetic strength={0.3}>
                <motion.a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="glass inline-flex items-center gap-2 px-5 py-3 rounded-xl font-medium"
                  whileHover={{
                    backgroundColor: "#FACC15",
                    color: "#0a0a0a",
                    borderColor: "#FACC15",
                  }}
                  transition={{ duration: 0.2 }}
                >
                  <Icon size={18} /> {label}
                </motion.a>
              </Magnetic>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}