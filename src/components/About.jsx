import { lazy, Suspense } from "react";
import { FiCode, FiDatabase, FiServer } from "react-icons/fi";
import { profile } from "../data/profile";
import Reveal from "./ui/Reveal";
import AnimatedText from "./ui/AnimatedText";

const Lanyard3D = lazy(() => import("./Lanyard3D"));

export default function About() {
  const highlights = [
    { icon: FiCode, label: "Full-Stack Web", desc: "React, Next.js, Laravel & TypeScript" },
    { icon: FiDatabase, label: "Database", desc: "PostgreSQL, MySQL & Schema Design" },
    { icon: FiServer, label: "IT Operations", desc: "Governance, Network & Asset Support" },
  ];

  return (
    <section id="about" className="py-16 md:py-20 px-4 md:px-6">
      <div className="max-w-6xl mx-auto relative z-10">
        <div className="liquid-glass p-8 md:p-12 lg:p-16">
          <span className="refraction-layer" aria-hidden />

          <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left Content */}
            <div className="lg:col-span-7">
              <h2 className="font-display text-4xl md:text-5xl mb-6 flex items-center gap-3">
                <Reveal>
                  <span className="w-3 h-3 rounded-full bg-accent inline-block" />
                </Reveal>
                <AnimatedText text="About Me" />
              </h2>

              <Reveal delay={0.12}>
                <p className="text-base md:text-lg text-neutral-700 dark:text-neutral-300 leading-relaxed mb-4">
                  Informatics Engineering fresh graduate from Universitas Sumatera Utara focused on{" "}
                  <span className="font-semibold text-black dark:text-white">
                    Web Development
                  </span>{" "}
                  and{" "}
                  <span className="font-semibold text-black dark:text-white">
                    Database Management
                  </span>
                  .
                </p>
              </Reveal>

              <Reveal delay={0.18}>
                <p className="text-sm md:text-base text-neutral-600 dark:text-neutral-400 leading-relaxed mb-8">
                  Experienced in building internal enterprise portals, digital ordering platforms, and handling hands-on IT infrastructure and operational support.
                </p>
              </Reveal>

              <div className="grid sm:grid-cols-3 gap-3">
                {highlights.map(({ icon: Icon, label, desc }, i) => (
                  <Reveal key={label} delay={0.22 + i * 0.08}>
                    <div className="glass p-4 rounded-2xl h-full">
                      <Icon className="text-accent mb-2" size={18} />
                      <h3 className="font-display text-sm font-bold mb-1">{label}</h3>
                      <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                        {desc}
                      </p>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>

            {/* Right 3D Lanyard ID Card */}
            <div className="lg:col-span-5 flex items-center justify-center">
              <Suspense fallback={<div className="w-full h-[380px] md:h-[440px]" />}>
                <Lanyard3D
                  name={profile.name}
                  role="IT & Full-Stack Developer"
                  brand={profile.brand}
                  photoUrl="/profile.png"
                />
              </Suspense>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}