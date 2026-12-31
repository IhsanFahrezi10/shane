import { useState, useEffect, useRef } from "react";
import { motion, useInView } from "framer-motion";
import { FiActivity, FiArrowUpRight } from "react-icons/fi";
import { profile } from "../data/profile";
import Reveal from "./ui/Reveal";
import AnimatedText from "./ui/AnimatedText";
import Magnetic from "./ui/Magnetic";

export default function Running() {
  const running = profile.running || {};
  const photos = running.photos || [];
  const stats = running.stats || [];

  const stageRef = useRef(null);
  const hoveredRef = useRef(null);
  const isTouchRef = useRef(false);
  const isPointerDownRef = useRef(false);
  const pressedOnRef = useRef(null);
  const activeBeforeDownRef = useRef(null);
  const didDragSelectRef = useRef(false);
  const pressStartTimeRef = useRef(0);
  const pressStartPosRef = useRef({ x: 0, y: 0 });
  const deckMetricsRef = useRef({
    stepX: 110,
    cardW: 198,
    center: 0,
    maxAbs: 0,
    topOffset: 40,
    hoverLift: 20,
    stageH: 400,
    photosLen: 0,
  });

  const inView = useInView(stageRef, { once: true, amount: 0.15 });

  const [stageWidth, setStageWidth] = useState(1200);
  const [hovered, setHovered] = useState(null);
  const [settled, setSettled] = useState(false);
  const [failed, setFailed] = useState({});

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const updateWidth = () => setStageWidth(el.clientWidth || window.innerWidth);
    updateWidth();

    const ro = new ResizeObserver(updateWidth);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Matikan delay stagger setelah animasi masuk pertama selesai
  useEffect(() => {
    if (!inView || settled) return;
    const timer = setTimeout(() => setSettled(true), 650);
    return () => clearTimeout(timer);
  }, [inView, settled]);

  const updateHovered = (nextIdx) => {
    if (hoveredRef.current !== nextIdx) {
      hoveredRef.current = nextIdx;
      setHovered(nextIdx);
    }
  };

  const isCompact = stageWidth < 640;
  const isTablet = stageWidth >= 640 && stageWidth < 1024;
  const cardW = isCompact
    ? Math.max(104, Math.floor(Math.min(144, stageWidth / 2.85)))
    : isTablet
      ? Math.max(146, Math.floor(Math.min(214, stageWidth / 4.2)))
      : Math.max(216, Math.floor(Math.min(264, stageWidth / 4.7)));
  const cardH = Math.round((cardW * 16) / 9);

  // Jarak horizontal & lengkungan kalem yang proporsional dengan ukuran besar
  const spreadFactor = isCompact ? 0.28 : isTablet ? 0.47 : 0.55;
  const stepX = cardW * spreadFactor;
  const rotStep = isCompact ? 1.8 : isTablet ? 2.2 : 2.5;
  const yCurveFactor = 0.028;
  const hoverLift = isCompact ? 14 : isTablet ? 20 : 26;

  const center = photos.length > 0 ? (photos.length - 1) / 2 : 0;
  const maxAbs = Math.max(0, center);
  const maxRotRad = (maxAbs * rotStep * Math.PI) / 180;
  const maxScale = Math.max(0.86, 1 - maxAbs * 0.03);
  const maxY = Math.pow(maxAbs, 1.7) * cardW * yCurveFactor;

  // Hitung clearance atas & bawah pas tanpa ruang kosong berlebih
  const topOffset = Math.ceil(hoverLift + cardH * 0.04 + 12);
  const cornerDrop = maxScale * (cardW / 2) * Math.sin(maxRotRad);
  const stageH = Math.ceil(topOffset + cardH + maxY + cornerDrop + 8);

  deckMetricsRef.current = {
    stepX,
    cardW,
    center,
    maxAbs,
    topOffset,
    hoverLift,
    stageH,
    photosLen: photos.length,
  };

  const hasStrava = Boolean(running.strava && running.strava !== "#");

  // Cari indeks kartu berdasarkan koordinat X dasar (anti loop enter/leave)
  const findCardIndexAt = (clientX, clientY) => {
    const el = stageRef.current;
    const m = deckMetricsRef.current;
    if (!el || m.photosLen === 0) return null;

    const rect = el.getBoundingClientRect();
    const relX = clientX - rect.left - rect.width / 2;
    const relY = clientY - rect.top;

    const deckHalfW = m.maxAbs * m.stepX + m.cardW * 0.62;
    const minY = Math.max(0, m.topOffset - m.hoverLift - 14);
    const maxAllowedY = m.stageH - 6;

    if (Math.abs(relX) > deckHalfW || relY < minY || relY > maxAllowedY) {
      return null;
    }

    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < m.photosLen; i++) {
      const dist = Math.abs(relX - (i - m.center) * m.stepX);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = i;
      }
    }

    // Hysteresis 10px di batas antar kartu supaya tidak goyang
    const current = hoveredRef.current;
    if (current !== null && current !== bestIdx && current >= 0 && current < m.photosLen) {
      const currentDist = Math.abs(relX - (current - m.center) * m.stepX);
      if (currentDist - bestDist < 10) return current;
    }

    return bestIdx;
  };

  // Release jari & klik/tap di luar deck
  useEffect(() => {
    const onPointerUp = (e) => {
      if (!isPointerDownRef.current) return;
      const heldMs = Date.now() - pressStartTimeRef.current;
      const pressedIdx = pressedOnRef.current;
      const prevIdx = activeBeforeDownRef.current;
      const dragged = didDragSelectRef.current;

      isPointerDownRef.current = false;
      pressedOnRef.current = null;
      didDragSelectRef.current = false;

      if (e.pointerType === "touch") {
        // Kalau tahan jari >= 320ms atau geser antar foto: turun lagi pas dilepas.
        // Kalau tap cepat pada foto yang sama: toggle turun.
        if (dragged || heldMs >= 320) {
          updateHovered(null);
        } else if (pressedIdx !== null && pressedIdx === prevIdx) {
          updateHovered(null);
        }
      }
    };

    const onPointerCancel = () => {
      if (!isPointerDownRef.current) return;
      isPointerDownRef.current = false;
      pressedOnRef.current = null;
      didDragSelectRef.current = false;
      updateHovered(null);
    };

    const onOutsidePointerDown = (e) => {
      if (hoveredRef.current === null) return;
      if (stageRef.current && !stageRef.current.contains(e.target)) {
        updateHovered(null);
      }
    };

    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerCancel);
    document.addEventListener("pointerdown", onOutsidePointerDown);
    return () => {
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerCancel);
      document.removeEventListener("pointerdown", onOutsidePointerDown);
    };
  }, []);

  const handlePointerDown = (e) => {
    if (e.pointerType !== "touch") {
      isTouchRef.current = false;
      return;
    }

    isTouchRef.current = true;
    if (!settled) setSettled(true);

    let idx = findCardIndexAt(e.clientX, e.clientY);
    if (idx === null) {
      const btn = e.target.closest?.("[data-card-index]");
      if (btn) idx = Number(btn.getAttribute("data-card-index"));
    }

    if (idx === null || Number.isNaN(idx)) {
      updateHovered(null);
      return;
    }

    activeBeforeDownRef.current = hoveredRef.current;
    pressedOnRef.current = idx;
    isPointerDownRef.current = true;
    didDragSelectRef.current = false;
    pressStartTimeRef.current = Date.now();
    pressStartPosRef.current = { x: e.clientX, y: e.clientY };

    updateHovered(idx);
  };

  const handlePointerMove = (e) => {
    if (e.pointerType === "touch") {
      if (!isPointerDownRef.current) return;

      const dx = e.clientX - pressStartPosRef.current.x;
      const dy = e.clientY - pressStartPosRef.current.y;

      // Kalau user scroll vertikal, lepaskan tracking biar scroll halaman mulus
      if (!didDragSelectRef.current && Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) {
        isPointerDownRef.current = false;
        pressedOnRef.current = null;
        updateHovered(null);
        return;
      }

      if (Math.abs(dx) > 8 && Math.abs(dx) >= Math.abs(dy)) {
        didDragSelectRef.current = true;
      }

      const idx = findCardIndexAt(e.clientX, e.clientY);
      if (idx !== null) updateHovered(idx);
      return;
    }

    if (photos.length === 0) return;
    isTouchRef.current = false;
    if (!settled) setSettled(true);
    updateHovered(findCardIndexAt(e.clientX, e.clientY));
  };

  // Klik di semua perangkat murni cuma memicu state hover, tanpa popup
  const handleCardClick = (e, idx) => {
    e.preventDefault();
    if (!settled) setSettled(true);
    if (isTouchRef.current) return;
    updateHovered(idx);
  };

  return (
    <section id="running" className="py-16 md:py-20 px-4 md:px-6 overflow-x-clip">
      {/* Header tetap sejajar max-w-6xl dengan section lain */}
      <div className="max-w-6xl mx-auto relative z-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-8 md:mb-10">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl leading-tight flex items-center gap-3">
              <Reveal>
                <span className="w-3 h-3 rounded-full bg-accent inline-block shrink-0" />
              </Reveal>
              <AnimatedText
                text={`${running.eyebrow || "Catch Me"} ${running.headline || "On The Track"}`.trim()}
              />
            </h2>
          </div>

          {(stats.length > 0 || hasStrava) && (
            <Reveal delay={0.15}>
              <div className="flex flex-wrap items-center gap-2.5">
                {stats.map((s) => (
                  <div
                    key={s.label}
                    className="glass px-4 py-2 rounded-full inline-flex items-baseline gap-2"
                  >
                    <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                      {s.label}
                    </span>
                    <span className="text-sm font-bold text-black dark:text-white">
                      {s.value}
                    </span>
                  </div>
                ))}

                {hasStrava && (
                  <Magnetic strength={0.28}>
                    <motion.a
                      href={running.strava}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="glass inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs md:text-sm font-medium hover:bg-accent hover:text-black hover:border-accent transition-colors"
                      whileTap={{ scale: 0.95 }}
                    >
                      Strava <FiArrowUpRight size={14} />
                    </motion.a>
                  </Magnetic>
                )}
              </div>
            </Reveal>
          )}
        </div>
      </div>

      {/* Stage kipas max-w-7xl: klik / tap / hold cuma efek hover, tanpa modal popup */}
      <div className="max-w-7xl mx-auto relative z-10">
        <div
          ref={stageRef}
          className="relative w-full flex justify-center touch-pan-y"
          style={{ height: `${stageH}px`, WebkitTouchCallout: "none" }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerLeave={(e) => {
            if (e.pointerType === "touch") return;
            updateHovered(null);
          }}
          onContextMenu={(e) => e.preventDefault()}
        >
          {photos.map((photo, i) => {
            const offset = i - center;
            const abs = Math.abs(offset);

            const xBase = offset * stepX;
            const yBase = Math.pow(abs, 1.7) * cardW * yCurveFactor;
            const rotBase = offset * rotStep;
            const scaleBase = Math.max(0.86, 1 - abs * 0.03);
            const zBase = 30 - abs * 4;

            let x = xBase;
            let y = yBase;
            let rotate = rotBase;
            let scale = scaleBase;
            let zIndex = zBase;

            if (hovered !== null) {
              if (i === hovered) {
                y = yBase - hoverLift;
                rotate = 0;
                scale = 1.055;
                zIndex = 50;
              } else {
                const dist = i - hovered;
                const push =
                  (isCompact ? 8 : isTablet ? 14 : 20) /
                  Math.max(1, Math.abs(dist) * 0.75);
                x += Math.sign(dist) * push;
                rotate += Math.sign(dist) * 0.6;
                zIndex = 40 - Math.abs(dist) * 5;
              }
            }

            const isMissing = Boolean(failed[photo.image]);
            const isActive = hovered === i;

            return (
              <motion.button
                key={photo.image}
                type="button"
                data-card-index={i}
                aria-label={photo.title}
                onFocus={(e) => {
                  if (!e.currentTarget.matches?.(":focus-visible")) return;
                  if (!settled) setSettled(true);
                  updateHovered(i);
                }}
                onBlur={() => {
                  if (isTouchRef.current || isCompact) return;
                  updateHovered(null);
                }}
                onClick={(e) => handleCardClick(e, i)}
                initial={false}
                animate={
                  inView
                    ? { opacity: 1, x, y, rotate, scale }
                    : {
                        opacity: 0,
                        x: xBase,
                        y: yBase + 36,
                        rotate: rotBase,
                        scale: scaleBase * 0.94,
                      }
                }
                transition={{
                  type: "spring",
                  stiffness: 220,
                  damping: 30,
                  mass: 0.9,
                  delay: inView && !settled ? abs * 0.045 : 0,
                }}
                style={{
                  width: `${cardW}px`,
                  height: `${cardH}px`,
                  top: `${topOffset}px`,
                  zIndex,
                  transformOrigin: "center center",
                  WebkitTouchCallout: "none",
                  WebkitTapHighlightColor: "transparent",
                }}
                className={`absolute rounded-2xl md:rounded-[26px] overflow-hidden border will-change-transform transition-[border-color,box-shadow] duration-300 ${
                  isActive
                    ? "border-accent shadow-[0_24px_50px_-14px_rgba(250,204,21,0.34)]"
                    : "border-black/10 dark:border-white/15 shadow-[0_20px_40px_-16px_rgba(0,0,0,0.4)]"
                } bg-neutral-900 cursor-pointer select-none focus:outline-none`}
              >
                {!isMissing ? (
                  <>
                    <img
                      src={photo.image}
                      alt={photo.title}
                      draggable={false}
                      onError={() =>
                        setFailed((prev) => ({ ...prev, [photo.image]: true }))
                      }
                      className="w-full h-full object-cover object-center pointer-events-none"
                    />
                    <div
                      className={`absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent transition-opacity duration-300 pointer-events-none ${
                        isActive ? "opacity-100" : "opacity-0"
                      }`}
                    />
                    <div
                      className={`absolute bottom-3.5 left-4 right-4 text-left transition-all duration-300 pointer-events-none ${
                        isActive
                          ? "opacity-100 translate-y-0"
                          : "opacity-0 translate-y-2"
                      }`}
                    >
                      <span className="text-[11px] md:text-xs font-medium text-white truncate block">
                        {photo.title}
                      </span>
                    </div>
                  </>
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-4 bg-gradient-to-br from-neutral-800 via-neutral-900 to-black text-center pointer-events-none">
                    <FiActivity
                      className="text-accent mb-2"
                      size={isCompact ? 18 : 24}
                    />
                    <span className="font-mono text-xs md:text-sm font-bold text-accent">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="mt-1 text-[9px] md:text-[11px] font-mono text-neutral-400 break-all">
                      {photo.image.split("/").pop()}
                    </span>
                  </div>
                )}
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
}