import { useState, lazy, Suspense } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiPlay,
  FiPause,
  FiSkipBack,
  FiSkipForward,
  FiExternalLink,
  FiAlertCircle,
} from "react-icons/fi";
import { FaSpotify } from "react-icons/fa";
import { profile } from "../data/profile";
import Reveal from "./ui/Reveal";
import AnimatedText from "./ui/AnimatedText";
import Magnetic from "./ui/Magnetic";
import LazyMount3D from "./ui/LazyMount3D";
import AudioFrequency from "./AudioFrequency";

const SpotifyVinyl3D = lazy(() => import("./SpotifyVinyl3D"));

function MiniFrequencyBars({ active = false }) {
  const peaks = [0.45, 0.95, 0.62, 0.86];
  return (
    <span className="inline-flex items-end gap-[2px] h-4 w-4 shrink-0" aria-hidden>
      {peaks.map((p, i) => (
        <motion.span
          key={i}
          className="w-[3px] rounded-full bg-black dark:bg-accent"
          animate={
            active
              ? {
                  height: [
                    "25%",
                    `${Math.round(p * 100)}%`,
                    "32%",
                    `${Math.round(p * 78)}%`,
                  ],
                }
              : { height: "22%" }
          }
          transition={
            active
              ? {
                  duration: 0.55 + i * 0.11,
                  repeat: Infinity,
                  repeatType: "mirror",
                  ease: "easeInOut",
                }
              : { duration: 0.25 }
          }
        />
      ))}
    </span>
  );
}

function getInitialPlayerView() {
  try {
    return localStorage.getItem("spotifyPlayerView") === "card" ? "card" : "embed";
  } catch {
    return "embed";
  }
}

export default function Spotify() {
  const spotify = profile.spotify || {};
  const modes = spotify.modes || [];

  const [activeModeKey, setActiveModeKey] = useState(modes[0]?.key || "coding");
  const [trackIndexByMode, setTrackIndexByMode] = useState({});
  const [isPlaying, setIsPlaying] = useState(true);
  const [playerView, setPlayerView] = useState(getInitialPlayerView);

  if (modes.length === 0) return null;

  const activeMode = modes.find((m) => m.key === activeModeKey) || modes[0];
  const tracks = activeMode.tracks || [];
  const activeIndex = trackIndexByMode[activeMode.key] ?? 0;
  const activeTrack = tracks[activeIndex] || tracks[0];

  const selectTrack = (index) => {
    setTrackIndexByMode((prev) => ({ ...prev, [activeMode.key]: index }));
    setIsPlaying(true);
  };

  const stepTrack = (dir) => {
    if (tracks.length === 0) return;
    selectTrack((activeIndex + dir + tracks.length) % tracks.length);
  };

  const handleModeSwitch = (key) => {
    setActiveModeKey(key);
    setIsPlaying(true);
  };

  const togglePlayerView = () => {
    setPlayerView((prev) => {
      const next = prev === "embed" ? "card" : "embed";
      try {
        localStorage.setItem("spotifyPlayerView", next);
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  return (
    <section id="spotify" className="py-16 md:py-20 px-4 md:px-6">
      <div className="max-w-6xl mx-auto relative z-10">
        <div className="liquid-glass p-6 sm:p-8 md:p-12 lg:p-14">
          <span className="refraction-layer" aria-hidden />

          {/* Header */}
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5 mb-8 md:mb-10">
            <h2 className="font-display text-4xl md:text-5xl flex items-center gap-3">
              <Reveal>
                <span className="w-3 h-3 rounded-full bg-accent inline-block" />
              </Reveal>
              <AnimatedText text={spotify.headline || "Heavy Rotation"} />
            </h2>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="glass inline-flex items-center p-1 rounded-full">
                {modes.map((m) => {
                  const selected = m.key === activeMode.key;
                  return (
                    <button
                      key={m.key}
                      type="button"
                      onClick={() => handleModeSwitch(m.key)}
                      className={`relative px-4 py-1.5 rounded-full text-xs md:text-sm font-medium transition-colors ${
                        selected
                          ? "text-black font-semibold"
                          : "text-neutral-600 dark:text-neutral-300 hover:text-black dark:hover:text-white"
                      }`}
                    >
                      {selected && (
                        <motion.span
                          layoutId="spotifyModeActivePill"
                          transition={{ type: "spring", stiffness: 380, damping: 30 }}
                          className="absolute inset-0 bg-accent rounded-full -z-10 shadow-sm"
                        />
                      )}
                      {m.label}
                    </button>
                  );
                })}
              </div>

              {spotify.profileUrl && (
                <Magnetic strength={0.28}>
                  <motion.a
                    href={spotify.profileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="glass inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs md:text-sm font-medium hover:bg-accent hover:text-black hover:border-accent transition-colors"
                    whileTap={{ scale: 0.95 }}
                  >
                    <FaSpotify size={15} /> Profile
                  </motion.a>
                </Magnetic>
              )}
            </div>
          </div>

          {/* Row 1: Now-Playing Stage */}
          {activeTrack && (
            <div className="relative z-10 grid md:grid-cols-12 gap-6 lg:gap-10 items-center pb-8 border-b border-black/10 dark:border-white/10">
              <div className="md:col-span-4 flex justify-center">
                <LazyMount3D
                  className="w-full max-w-[290px] md:max-w-none h-[220px] sm:h-[240px]"
                  fallback={<div className="w-full h-full" />}
                >
                  <Suspense fallback={<div className="w-full h-full" />}>
                    <SpotifyVinyl3D
                      track={activeTrack}
                      trackIndex={activeIndex}
                      modeKey={activeMode.key}
                      modeLabel={activeMode.label}
                      isPlaying={isPlaying}
                      onTogglePlay={() => setIsPlaying((prev) => !prev)}
                    />
                  </Suspense>
                </LazyMount3D>
              </div>

              <div className="md:col-span-8 flex flex-col gap-5 min-w-0">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <span className="text-[11px] font-mono uppercase tracking-widest text-neutral-500 dark:text-neutral-400 block mb-1">
                      {activeMode.vibe} &middot;{" "}
                      {String(activeIndex + 1).padStart(2, "0")}/
                      {String(tracks.length).padStart(2, "0")}
                    </span>
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={`${activeMode.key}-${activeTrack.title}`}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.18 }}
                      >
                        <h3 className="font-display text-2xl sm:text-3xl md:text-4xl leading-tight truncate">
                          {activeTrack.title}
                        </h3>
                        <p className="text-sm md:text-base text-neutral-600 dark:text-neutral-400 truncate mt-0.5">
                          {activeTrack.artist}
                        </p>
                      </motion.div>
                    </AnimatePresence>
                  </div>

                  <MiniFrequencyBars active={isPlaying} />
                </div>

                <AudioFrequency
                  trackKey={`${activeTrack.title}-${activeTrack.artist}`}
                  modeKey={activeMode.key}
                  isPlaying={isPlaying}
                />

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="inline-flex items-center gap-2.5">
                    <motion.button
                      type="button"
                      aria-label="Previous track"
                      onClick={() => stepTrack(-1)}
                      whileHover={{ scale: 1.07 }}
                      whileTap={{ scale: 0.92 }}
                      className="glass w-10 h-10 rounded-full inline-flex items-center justify-center hover:bg-accent hover:text-black transition-colors"
                    >
                      <FiSkipBack size={16} />
                    </motion.button>

                    <motion.button
                      type="button"
                      aria-label={isPlaying ? "Pause" : "Play"}
                      onClick={() => setIsPlaying((prev) => !prev)}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.94 }}
                      className="h-10 px-5 rounded-full bg-accent text-black text-xs md:text-sm font-semibold inline-flex items-center gap-2 shadow-[0_10px_24px_-8px_rgba(250,204,21,0.6)] transition"
                    >
                      {isPlaying ? (
                        <>
                          <FiPause size={15} /> Pause
                        </>
                      ) : (
                        <>
                          <FiPlay size={15} /> Play
                        </>
                      )}
                    </motion.button>

                    <motion.button
                      type="button"
                      aria-label="Next track"
                      onClick={() => stepTrack(1)}
                      whileHover={{ scale: 1.07 }}
                      whileTap={{ scale: 0.92 }}
                      className="glass w-10 h-10 rounded-full inline-flex items-center justify-center hover:bg-accent hover:text-black transition-colors"
                    >
                      <FiSkipForward size={16} />
                    </motion.button>
                  </div>

                  {activeTrack.url && (
                    <motion.a
                      href={activeTrack.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      whileHover={{ scale: 1.04 }}
                      whileTap={{ scale: 0.96 }}
                      className="glass inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs md:text-sm font-medium hover:bg-accent hover:text-black transition-colors"
                    >
                      <FaSpotify size={14} /> Open <FiExternalLink size={12} />
                    </motion.a>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Row 2: Tracklist (Left) + Spotify Embed / Card Fallback (Right) */}
          <div className="relative z-10 grid lg:grid-cols-12 gap-6 lg:gap-10 items-center pt-8">
            <div className="lg:col-span-7">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeMode.key}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.18 }}
                  className="divide-y divide-black/10 dark:divide-white/10"
                >
                  {tracks.map((item, i) => {
                    const isSelected = i === activeIndex;
                    return (
                      <button
                        key={`${activeMode.key}-${item.title}`}
                        type="button"
                        onClick={() => selectTrack(i)}
                        className={`group w-full text-left flex items-center gap-3.5 px-3 py-3 rounded-xl transition-colors ${
                          isSelected
                            ? "bg-black/5 dark:bg-white/10"
                            : "hover:bg-black/[0.03] dark:hover:bg-white/[0.05]"
                        }`}
                      >
                        <span
                          className={`w-7 h-7 rounded-full inline-flex items-center justify-center font-mono text-[11px] font-semibold shrink-0 transition-colors ${
                            isSelected
                              ? "bg-accent text-black"
                              : "text-neutral-500 dark:text-neutral-400 group-hover:text-black dark:group-hover:text-white"
                          }`}
                        >
                          {String(i + 1).padStart(2, "0")}
                        </span>

                        <div className="min-w-0 flex-1 flex flex-col sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                          <span
                            className={`font-display text-sm md:text-base truncate leading-snug ${
                              isSelected
                                ? "text-black dark:text-white"
                                : "text-neutral-800 dark:text-neutral-200"
                            }`}
                          >
                            {item.title}
                          </span>
                          <span className="text-xs text-neutral-600 dark:text-neutral-400 truncate sm:text-right shrink-0">
                            {item.artist}
                          </span>
                        </div>

                        <span className="w-5 flex justify-end shrink-0">
                          {isSelected ? (
                            <MiniFrequencyBars active={isPlaying} />
                          ) : (
                            <FiPlay
                              size={13}
                              className="text-neutral-400 opacity-0 group-hover:opacity-100 transition-opacity"
                            />
                          )}
                        </span>
                      </button>
                    );
                  })}
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="lg:col-span-5 flex flex-col gap-2">
              {!activeTrack?.trackId ? (
                <div className="glass rounded-2xl min-h-[152px] px-5 py-5 flex items-center gap-3 text-xs text-neutral-600 dark:text-neutral-400">
                  <FiAlertCircle className="text-accent shrink-0" size={18} />
                  <span>
                    No Spotify track link configured for{" "}
                    <strong className="text-black dark:text-white">
                      {activeTrack?.title}
                    </strong>{" "}
                    in <code className="font-mono">src/data/profile.js</code>.
                  </span>
                </div>
              ) : playerView === "embed" ? (
                <div className="rounded-2xl overflow-hidden bg-[#121212] border border-black/10 dark:border-white/10 shadow-md">
                  <iframe
                    key={activeTrack.trackId}
                    title={`Spotify player - ${activeTrack.title}`}
                    src={`https://open.spotify.com/embed/track/${activeTrack.trackId}?utm_source=generator&theme=0`}
                    width="100%"
                    height="152"
                    frameBorder="0"
                    allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                    loading="lazy"
                    className="block"
                  />
                </div>
              ) : (
                <div className="glass rounded-2xl min-h-[152px] p-5 flex flex-col justify-between">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-500 dark:text-neutral-400 block mb-1">
                        {activeMode.label} &middot; {activeMode.vibe}
                      </span>
                      <div className="font-display text-lg md:text-xl truncate leading-tight">
                        {activeTrack.title}
                      </div>
                      <div className="text-xs md:text-sm text-neutral-600 dark:text-neutral-400 truncate mt-0.5">
                        {activeTrack.artist}
                      </div>
                    </div>
                    <FaSpotify size={22} className="text-accent shrink-0" />
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-4">
                    <span className="text-[11px] font-mono text-neutral-500 dark:text-neutral-400">
                      Track {String(activeIndex + 1).padStart(2, "0")}/{String(tracks.length).padStart(2, "0")}
                    </span>
                    {activeTrack.url && (
                      <a
                        href={activeTrack.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-accent text-black text-xs font-semibold hover:opacity-90 transition"
                      >
                        Listen on Spotify <FiExternalLink size={12} />
                      </a>
                    )}
                  </div>
                </div>
              )}

              {activeTrack?.trackId && (
                <button
                  type="button"
                  onClick={togglePlayerView}
                  className="self-end text-[11px] text-neutral-500 dark:text-neutral-400 hover:text-black dark:hover:text-accent transition-colors"
                >
                  {playerView === "embed"
                    ? "Preview blocked? Switch to card view"
                    : "Show Spotify embed"}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}