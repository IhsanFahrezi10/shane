import { useEffect, useRef } from "react";

function hashString(str = "") {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export default function AudioFrequency({
  trackKey = "default",
  modeKey = "coding",
  isPlaying = true,
  className = "",
}) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const isPlayingRef = useRef(isPlaying);
  const profileRef = useRef({ seed: 1, bpm: 100, isRunnin: false });
  const impulseRef = useRef(0);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    const hash = hashString(`${modeKey}:${trackKey}`);
    const isRunnin = modeKey === "runnin";
    profileRef.current = {
      seed: (hash % 1000) / 100,
      bpm: isRunnin ? 124 + (hash % 24) : 84 + (hash % 22),
      isRunnin,
    };
    impulseRef.current = isPlayingRef.current ? 1 : 0;
  }, [trackKey, modeKey]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d");

    let width = 0;
    let height = 0;
    let barCount = 48;
    let values = [];
    let peaks = [];
    let hoverX = -1;
    let isDark = document.documentElement.classList.contains("dark");
    let isVisible = true;

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      width = Math.max(120, Math.floor(rect.width));
      height = Math.max(64, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const gap = width < 420 ? 3 : 4;
      const targetStep = width < 420 ? 7 : 8.5;
      const nextCount = Math.max(24, Math.min(72, Math.floor((width + gap) / targetStep)));

      if (nextCount !== barCount || values.length === 0) {
        barCount = nextCount;
        values = Array.from({ length: barCount }, (_, i) => values[i] ?? 0.06);
        peaks = Array.from({ length: barCount }, (_, i) => peaks[i] ?? 0.08);
      }
    };

    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { threshold: 0.05 }
    );
    io.observe(wrap);

    const themeObserver = new MutationObserver(() => {
      isDark = document.documentElement.classList.contains("dark");
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    const onPointerMove = (e) => {
      const rect = wrap.getBoundingClientRect();
      hoverX = (e.clientX - rect.left) / Math.max(1, rect.width);
    };
    const onPointerLeave = () => {
      hoverX = -1;
    };

    wrap.addEventListener("pointermove", onPointerMove);
    wrap.addEventListener("pointerleave", onPointerLeave);

    let frameId;
    const startTime = performance.now();

    const render = (now) => {
      frameId = requestAnimationFrame(render);
      if (!isVisible) return;

      const t = (now - startTime) * 0.001;
      const playing = isPlayingRef.current;
      const { seed, bpm, isRunnin } = profileRef.current;

      impulseRef.current *= 0.88;
      const impulse = impulseRef.current;

      ctx.clearRect(0, 0, width, height);

      const baseline = Math.round(height * 0.8);
      const maxBarH = baseline - 8;
      const gap = width < 420 ? 3 : 4;
      const barW = Math.max(2.5, (width - gap * (barCount - 1)) / barCount);

      // Subtle center baseline rule
      ctx.fillStyle = isDark ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.12)";
      ctx.fillRect(0, baseline, width, 1);

      // Adaptive bar gradient (crisp in both light and dark modes)
      const grad = ctx.createLinearGradient(0, baseline - maxBarH, 0, baseline);
      if (isDark) {
        grad.addColorStop(0, "#FACC15");
        grad.addColorStop(0.55, "rgba(250, 204, 21, 0.72)");
        grad.addColorStop(1, "rgba(255, 255, 255, 0.22)");
      } else {
        grad.addColorStop(0, "#FACC15");
        grad.addColorStop(0.42, "#d97706");
        grad.addColorStop(1, "#18181b");
      }

      const reflColor = isDark
        ? "rgba(250, 204, 21, 0.16)"
        : "rgba(24, 24, 27, 0.14)";
      const peakColor = isDark ? "#FEF08A" : "#0a0a0a";

      for (let i = 0; i < barCount; i++) {
        const nx = i / Math.max(1, barCount - 1);
        let target = 0.045;

        if (playing) {
          const arch = Math.pow(Math.sin(nx * Math.PI), 0.65);
          const bassZone = Math.exp(-Math.pow((nx - 0.14) / 0.18, 2));
          const midZone = Math.exp(-Math.pow((nx - 0.48) / 0.24, 2));
          const highZone = Math.exp(-Math.pow((nx - 0.82) / 0.16, 2));

          const beatPhase = t * (bpm / 60) * Math.PI * 2 + seed;
          const kick = isRunnin
            ? Math.pow(Math.max(0, Math.sin(beatPhase * 0.5)), 4)
            : Math.pow(Math.max(0, Math.sin(beatPhase * 0.25)), 2) * 0.52;

          const w1 =
            Math.sin(nx * 10.5 - t * (isRunnin ? 4.5 : 2.5) + seed) * 0.5 + 0.5;
          const w2 =
            Math.sin(nx * 23.0 + t * (isRunnin ? 6.4 : 3.6) + i * 0.43 + seed * 1.7) * 0.5 + 0.5;
          const w3 =
            Math.cos(nx * 5.2 - t * (isRunnin ? 3.2 : 1.6) + seed * 0.6) * 0.5 + 0.5;

          let hoverBoost = 0;
          if (hoverX >= 0) {
            hoverBoost = Math.exp(-Math.pow((nx - hoverX) / 0.1, 2)) * 0.28;
          }

          target =
            (w1 * 0.42 + w2 * 0.34 + w3 * 0.24) * (0.38 + arch * 0.56) +
            kick * (bassZone * (isRunnin ? 0.52 : 0.3) + midZone * 0.15) +
            w2 * highZone * (isRunnin ? 0.24 : 0.16) +
            impulse * 0.28 * (0.4 + arch * 0.6) +
            hoverBoost;

          target = Math.max(0.08, Math.min(0.98, target));
        }

        // Fast attack, smooth decay
        const ease = target > values[i] ? 0.28 : 0.1;
        values[i] += (target - values[i]) * ease;

        // Peak-hold cap drift
        if (values[i] >= peaks[i]) {
          peaks[i] = values[i];
        } else {
          peaks[i] = Math.max(values[i], peaks[i] - (playing ? 0.0085 : 0.015));
        }

        const x = i * (barW + gap);
        const barH = Math.max(3, values[i] * maxBarH);
        const y = baseline - barH;
        const r = Math.min(barW / 2, 3);

        // Primary bar
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.roundRect(x, y, barW, barH, [r, r, 1, 1]);
        ctx.fill();

        // Subtle reflection underneath baseline
        const reflH = Math.max(2, barH * 0.2);
        ctx.fillStyle = reflColor;
        ctx.beginPath();
        ctx.roundRect(x, baseline + 2, barW, reflH, [1, 1, r, r]);
        ctx.fill();

        // Peak-hold indicator cap
        if (peaks[i] > 0.09) {
          const py = Math.max(2, baseline - peaks[i] * maxBarH - 3);
          ctx.fillStyle = peakColor;
          ctx.fillRect(x, py, barW, 2);
        }
      }
    };

    frameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(frameId);
      ro.disconnect();
      io.disconnect();
      themeObserver.disconnect();
      wrap.removeEventListener("pointermove", onPointerMove);
      wrap.removeEventListener("pointerleave", onPointerLeave);
    };
  }, []);

  return (
    <div
      ref={wrapRef}
      aria-hidden
      className={`relative w-full h-[84px] md:h-[96px] select-none ${className}`}
    >
      <canvas ref={canvasRef} className="block w-full h-full" />
    </div>
  );
}