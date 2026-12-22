"use client";

import { useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

import { ugcClips, clipSrc, clipPoster } from "@/lib/ugcClips";
import type { Niche } from "@/lib/ugcClips";

type Example = { id: number; niche: Niche; src?: string; poster?: string };

const niches: Niche[] = ["Travel", "Apps", "Lifestyle"];

const examples: Example[] = ugcClips.map((c, i) => ({
  id: i + 1,
  niche: c.niche,
  src: clipSrc(c.slug),
  poster: clipPoster(c.slug),
}));

function Tile({ ex, index }: { ex: Example; index: number }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [sound, setSound] = useState(false);

  const play = () => ref.current?.play().catch(() => {});
  const stop = () => {
    const v = ref.current;
    if (!v) return;
    v.pause();
    v.currentTime = 0;
    v.muted = true;
    setSound(false);
  };
  const toggleSound = () => {
    const v = ref.current;
    if (!v) return;
    v.muted = !v.muted;
    setSound(!v.muted);
    play();
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35, delay: index * 0.03 }}
      className="w-[calc(50%-8px)] md:w-[calc(25%-18px)] md:[&:nth-child(even)]:translate-y-8"
    >
      <div
        className="group relative aspect-[9/16] overflow-hidden rounded-lg bg-brown/10 transition-transform duration-300 hover:scale-[1.04] hover:shadow-xl cursor-pointer"
        onMouseEnter={play}
        onMouseLeave={stop}
        onClick={toggleSound}
      >
        {ex.src ? (
          <video
            ref={ref}
            src={ex.src}
            poster={ex.poster}
            muted
            loop
            playsInline
            preload="none"
            className="absolute inset-0 w-full h-full object-cover"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center border border-dashed border-brown/30 rounded-lg">
            <span className="font-sans text-sm font-medium text-brown/60">Example {ex.id}</span>
          </div>
        )}
        {ex.src && (
          <span className="absolute bottom-2 right-2 rounded-full bg-ink/60 px-2 py-1 text-[10px] text-cream opacity-0 group-hover:opacity-100 transition-opacity">
            {sound ? "🔊" : "🔇"}
          </span>
        )}
      </div>
    </motion.div>
  );
}

export default function UGCExamples() {
  const [open, setOpen] = useState(false);
  const [niche, setNiche] = useState<Niche | "All">("All");
  const shown = niche === "All" ? examples : examples.filter((e) => e.niche === niche);

  return (
    <div className="mt-12 md:mt-14">
      <div className="flex justify-center">
        <button
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="inline-flex items-center gap-3 px-9 py-4 bg-cherry text-cream font-sans font-medium text-base tracking-wide rounded hover:bg-ink transition-colors duration-200"
        >
          {open ? "Hide examples" : "See more examples"}
          <span className={`inline-block transition-transform duration-300 ${open ? "rotate-180" : ""}`}>↓</span>
        </button>
      </div>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="panel"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="pt-12 pb-10">
              <div className="flex flex-wrap justify-center gap-2 mb-12">
                {(["All", ...niches] as const).map((n) => (
                  <button
                    key={n}
                    onClick={() => setNiche(n)}
                    className={`px-5 py-2 rounded-full font-sans text-sm font-medium border transition-colors duration-200 ${
                      niche === n
                        ? "bg-ink text-cream border-ink"
                        : "border-brown/30 text-brown hover:border-cherry hover:text-cherry"
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>

              <motion.div layout className="flex flex-wrap justify-center gap-4 md:gap-6 pb-10">
                <AnimatePresence mode="popLayout">
                  {shown.map((ex, i) => (
                    <Tile key={ex.id} ex={ex} index={i} />
                  ))}
                </AnimatePresence>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
