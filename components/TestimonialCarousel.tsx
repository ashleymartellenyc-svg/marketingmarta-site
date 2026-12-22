"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Star } from "lucide-react";

export interface Testimonial {
  name: string;
  company: string;
  stars: number;
  quote: string;
}

function StarRating({ count }: { count: number }) {
  return (
    <div className="flex justify-center gap-0.5 mb-4">
      {Array.from({ length: count }).map((_, i) => (
        <Star key={i} size={12} fill="#B33A2C" className="text-cherry" />
      ))}
    </div>
  );
}

function TestCard({ t, isCenter }: { t: Testimonial; isCenter: boolean }) {
  return (
    <div
      className={`rounded-sm p-6 md:p-8 flex flex-col w-full text-center transition-colors duration-500 ${
        isCenter ? "bg-cream border border-cherry/20 shadow-sm" : "bg-brown/5"
      }`}
    >
      <StarRating count={t.stars} />
      <p
        className={`font-sans leading-relaxed mb-4 transition-colors duration-500 ${
          isCenter ? "text-[15px] text-ink" : "text-[15px] text-brown/50"
        }`}
      >
        "{t.quote}"
      </p>
      <div className="mt-auto">
        <p
          className={`font-sans font-semibold text-sm transition-colors duration-500 ${
            isCenter ? "text-ink" : "text-brown/40"
          }`}
        >
          {t.name}
        </p>
        <p
          className={`font-sans text-xs transition-colors duration-500 ${
            isCenter ? "text-brown" : "text-brown/30"
          }`}
        >
          {t.company}
        </p>
      </div>
    </div>
  );
}


export default function TestimonialCarousel({
  testimonials,
}: {
  testimonials: Testimonial[];
}) {
  const [center, setCenter] = useState(0);
  const n = testimonials.length;
  const mod = (x: number) => ((x % n) + n) % n;

  const getOffset = (i: number): number => {
    const fwd = (i - center + n) % n;
    const bwd = (center - i + n) % n;
    const raw = fwd <= bwd ? fwd : -bwd;
    return Math.max(-2, Math.min(2, raw));
  };

  const getX = (offset: number) => offset * 380;
  const getScale = (offset: number) =>
    offset === 0 ? 1 : Math.abs(offset) === 1 ? 0.72 : 0.52;
  const getOpacity = (offset: number) =>
    offset === 0 ? 1 : Math.abs(offset) === 1 ? 0.5 : 0.22;
  const getZ = (offset: number) => 10 - Math.abs(offset) * 2;

  return (
    <div>
      {/* Desktop — 3D perspective carousel */}
      <div
        className="hidden md:block relative overflow-hidden"
        style={{ perspective: "1200px", height: 520 }}
      >
        {testimonials.map((t, i) => {
          const offset = getOffset(i);
          const isCenter = offset === 0;
          const isAdj = Math.abs(offset) === 1;
          return (
            <motion.div
              key={i}
              className="absolute top-0"
              style={{
                left: "50%",
                width: 340,
                marginLeft: -170,
                pointerEvents: isAdj ? "auto" : "none",
                cursor: isAdj ? "pointer" : "default",
              }}
              animate={{
                x: getX(offset),
                scale: getScale(offset),
                opacity: getOpacity(offset),
                rotateY: offset * -4,
                zIndex: getZ(offset),
              }}
              transition={{ type: "spring", stiffness: 140, damping: 22, mass: 0.9 }}
              onClick={() => { if (isAdj) setCenter(i); }}
            >
              <TestCard t={t} isCenter={isCenter} />
            </motion.div>
          );
        })}
      </div>

      {/* Mobile — single card + buttons */}
      <div className="md:hidden">
        <motion.div
          key={center}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
        >
          <TestCard t={testimonials[center]} isCenter />
        </motion.div>
        <div className="flex gap-3 mt-4">
          <button
            onClick={() => setCenter(mod(center - 1))}
            className="flex-1 py-2 text-sm font-medium text-brown border border-brown/20 rounded"
          >
            ← Prev
          </button>
          <button
            onClick={() => setCenter(mod(center + 1))}
            className="flex-1 py-2 text-sm font-medium text-brown border border-brown/20 rounded"
          >
            Next →
          </button>
        </div>
      </div>

      {/* Arrows + dots */}
      <div className="hidden md:flex items-center justify-center gap-5 mt-4">
        <button onClick={() => setCenter(mod(center - 1))} aria-label="Previous testimonial" className="h-9 w-9 rounded-full border border-brown/25 text-brown hover:border-cherry hover:text-cherry transition-colors">←</button>
        <div className="flex gap-2">
          {testimonials.map((_, i) => (
            <button
              key={i}
              onClick={() => setCenter(i)}
              aria-label={`Testimonial ${i + 1}`}
              className={`h-1.5 rounded-full transition-all duration-300 ${i === center ? "w-6 bg-cherry" : "w-2 bg-brown/25"}`}
            />
          ))}
        </div>
        <button onClick={() => setCenter(mod(center + 1))} aria-label="Next testimonial" className="h-9 w-9 rounded-full border border-brown/25 text-brown hover:border-cherry hover:text-cherry transition-colors">→</button>
      </div>
      <div className="md:hidden flex justify-center gap-2 mt-6">
        {testimonials.map((_, i) => (
          <div key={i} className={`h-1 rounded-full transition-all duration-300 ${i === center ? "w-6 bg-cherry" : "w-2 bg-brown/25"}`} />
        ))}
      </div>
    </div>
  );
}
