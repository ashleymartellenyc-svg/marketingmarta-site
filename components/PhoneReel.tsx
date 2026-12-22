"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ugcClips, clipSrc, clipPoster } from "@/lib/ugcClips";
import { useLocale } from "@/lib/useLocale";
import { t } from "@/lib/t";

// Swipe segments inside /videos/ugc/hand.(webm|mov): start offset, duration and the
// moment (seconds from segment start) when the finger reaches the top of its stroke.
const SEGMENTS = [
  { off: 0, dur: 2.17, peak: 1.12 },
  { off: 2.17, dur: 1.97, peak: 0.99 },
  { off: 4.14, dur: 1.78, peak: 0.99 },
  { off: 5.92, dur: 1.64, peak: 0.78 },
  { off: 7.56, dur: 1.5, peak: 0.78 },
  { off: 9.06, dur: 1.17, peak: 0.58 },
  { off: 10.23, dur: 0.97, peak: 0.45 },
  { off: 11.2, dur: 0.9, peak: 0.38 },
];
const SLIDE_MS = 520;
const SLIDE_LEAD = 0.5; // seconds before the finger's peak that the slide starts

const N = ugcClips.length;

const ico = { viewBox: "0 0 24 24", width: 26, height: 26, fill: "none", stroke: "#fff", strokeWidth: 1.9, strokeLinejoin: "round" as const, strokeLinecap: "round" as const, "aria-hidden": true };
function HeartIcon() {
  return (<svg {...ico}><path d="M12 20.5s-7.5-4.6-9.2-9.4C1.6 7.6 3.7 4.5 7 4.5c2 0 3.5 1 5 3 1.5-2 3-3 5-3 3.3 0 5.4 3.1 4.2 6.6-1.7 4.8-9.2 9.4-9.2 9.4z" /></svg>);
}
function CommentIcon() {
  return (<svg {...ico}><path d="M20.5 12A8.5 8.5 0 1 1 12 3.5 8.5 8.5 0 0 1 20.5 12z" /></svg>);
}
function RepostIcon() {
  return (<svg {...ico}><path d="M4 11V9.5A2.5 2.5 0 0 1 6.5 7H19m0 0-3-3m3 3-3 3M20 13v1.5a2.5 2.5 0 0 1-2.5 2.5H5m0 0 3 3m-3-3 3-3" /></svg>);
}
function SendIcon() {
  return (<svg {...ico}><path d="M21 3 3 10.5l7 3 3 7L21 3zM10 13.5 21 3" /></svg>);
}
function BookmarkIcon() {
  return (<svg {...ico}><path d="M6 3.5h12v17l-6-4.5-6 4.5z" /></svg>);
}
const AVATAR = "/images/avatar.jpg";

export default function PhoneReel() {
  const locale = useLocale();
  const [active, setActive] = useState(0); // which slot (0/1) is on screen
  const [clipIdx, setClipIdx] = useState<[number, number]>([0, 1]);
  const [sliding, setSliding] = useState(false);
  const [sound, setSound] = useState(false);
  const [hinted, setHinted] = useState(false);
  const [handReady, setHandReady] = useState(false);
  const [useMov, setUseMov] = useState(false);

  const slotRefs = [useRef<HTMLVideoElement>(null), useRef<HTMLVideoElement>(null)];
  const handRef = useRef<HTMLVideoElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const busy = useRef(false);
  const swipeCount = useRef(0);
  const visible = useRef(false);
  const state = useRef({ active: 0, clipIdx: [0, 1] as [number, number] });
  state.current = { active, clipIdx };

  useEffect(() => {
    const ua = navigator.userAgent;
    setUseMov(/^((?!chrome|android|crios|fxios).)*safari/i.test(ua));
  }, []);

  // Play only the visible slot, and only while the phone is on screen
  const syncPlayback = useCallback(() => {
    slotRefs.forEach((r, i) => {
      const v = r.current;
      if (!v) return;
      if (visible.current && i === state.current.active) {
        v.muted = !sound;
        v.play().catch(() => {});
      } else {
        v.pause();
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sound]);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        visible.current = e.isIntersecting;
        syncPlayback();
      },
      { threshold: 0.25 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [syncPlayback]);

  useEffect(() => {
    syncPlayback();
  }, [active, clipIdx, sound, syncPlayback]);

  // Subtle 3D tilt that follows the pointer
  useEffect(() => {
    const wrap = wrapRef.current;
    const stage = stageRef.current;
    if (!wrap || !stage) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const move = (e: PointerEvent) => {
      const r = wrap.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width - 0.5) * 2;
      const y = ((e.clientY - r.top) / r.height - 0.5) * 2;
      stage.style.setProperty("--ry", `${-24 + Math.max(-1, Math.min(1, x)) * 10}deg`);
      stage.style.setProperty("--rx", `${8 - Math.max(-1, Math.min(1, y)) * 6}deg`);
    };
    wrap.addEventListener("pointermove", move);
    return () => wrap.removeEventListener("pointermove", move);
  }, []);

  const swipe = useCallback(() => {
    if (busy.current) return;
    busy.current = true;
    setHinted(true);
    const seg = SEGMENTS[swipeCount.current % SEGMENTS.length];
    swipeCount.current += 1;
    const hand = handRef.current;

    const finish = () => {
      if (hand) {
        hand.pause();
        setHandReady(false);
      }
      busy.current = false;
    };

    const startSlide = () => {
      setSliding(true);
      window.setTimeout(() => {
        const cur = state.current;
        const next = 1 - cur.active;
        // The slot that just left the screen gets the clip after the one now showing
        const following = (cur.clipIdx[next] + 1) % N;
        const ci: [number, number] = [...cur.clipIdx] as [number, number];
        ci[cur.active] = following;
        setClipIdx(ci);
        setActive(next);
        setSliding(false);
      }, SLIDE_MS);
    };

    if (hand && hand.readyState >= 2) {
      hand.currentTime = seg.off;
      setHandReady(true);
      hand.play().catch(() => {});
      window.setTimeout(startSlide, Math.max(0, (seg.peak - SLIDE_LEAD) * 1000));
      window.setTimeout(finish, seg.dur * 1000 + 80);
    } else {
      // Hand video not ready: still swipe
      startSlide();
      window.setTimeout(finish, SLIDE_MS + 100);
    }
  }, []);

  const slotStyle = (i: number): React.CSSProperties => {
    const isActive = active === i;
    let y = "100%";
    if (isActive) y = sliding ? "-100%" : "0%";
    else if (sliding) y = "0%";
    return {
      transform: `translateY(${y})`,
      transition: sliding ? `transform ${SLIDE_MS}ms cubic-bezier(.3,.7,.2,1)` : "none",
    };
  };

  const brandOf = (i: number) => ugcClips[clipIdx[i]].brand;

  return (
    <div ref={wrapRef} className="relative mx-auto w-full max-w-[420px] select-none">
      <div className="[perspective:1600px]">
        <div
          ref={stageRef}
          className="relative mx-auto w-[260px] sm:w-[280px] [transform-style:preserve-3d] transition-transform duration-300 ease-out"
          style={{ transform: "rotateY(var(--ry,-24deg)) rotateX(var(--rx,8deg)) rotateZ(1.5deg)" }}
        >
          {/* Phone thickness: stacked frame layers behind the body */}
          {Array.from({ length: 16 }).map((_, i) => (
            <div
              key={i}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-[46px]"
              style={{
                transform: `translateZ(${-(i + 1) * 1.6}px)`,
                background: i % 2 ? "#2b2b2e" : "#3b3b3f",
              }}
            />
          ))}
          {/* Phone body */}
          <div
            className="relative rounded-[46px] p-[9px] shadow-[0_40px_70px_-25px_rgba(26,22,18,0.55),0_0_0_2px_#3a3a3c_inset]"
            style={{ background: "linear-gradient(145deg,#5b5b5f 0%,#2a2a2d 35%,#1a1a1c 65%,#47474b 100%)" }}
          >
            {/* side buttons */}
            <span className="absolute -left-[3px] top-[96px] h-9 w-[3px] rounded-l bg-[#444]" />
            <span className="absolute -left-[3px] top-[148px] h-14 w-[3px] rounded-l bg-[#444]" />
            <span className="absolute -left-[3px] top-[214px] h-14 w-[3px] rounded-l bg-[#444]" />
            <span className="absolute -right-[3px] top-[160px] h-20 w-[3px] rounded-r bg-[#444]" />

            <div
              role="button"
              tabIndex={0}
              onClick={swipe}
              onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); swipe(); } }}
              aria-label="Swipe to the next UGC example"
              className="relative block w-full overflow-hidden rounded-[38px] bg-black text-left cursor-pointer"
              style={{ aspectRatio: "9 / 19.5" }}
            >
              {/* video slots */}
              {[0, 1].map((i) => (
                <div key={i} className="pointer-events-none absolute inset-0 will-change-transform" style={slotStyle(i)}>
                  <video
                    ref={slotRefs[i]}
                    src={clipSrc(ugcClips[clipIdx[i]].slug)}
                    poster={clipPoster(ugcClips[clipIdx[i]].slug)}
                    muted
                    loop
                    playsInline
                    preload="auto"
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                </div>
              ))}

              {/* glass glare */}
              <div className="pointer-events-none absolute inset-0 z-10 rounded-[38px]" style={{ background: "linear-gradient(115deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0) 32%)" }} />

              {/* Instagram Reels UI */}
              <div className="pointer-events-none absolute inset-0 text-white" style={{ textShadow: "0 1px 6px rgba(0,0,0,.45)" }}>
                <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/45 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-black/60 to-transparent" />

                {/* status bar */}
                <div className="absolute inset-x-0 top-[10px] flex items-center justify-between px-6 text-[11px] font-semibold">
                  <span>9:41</span>
                  <span className="absolute left-1/2 top-[-1px] h-[22px] w-[74px] -translate-x-1/2 rounded-full bg-black" />
                  <span className="flex items-center gap-1">
                    <svg width="16" height="10" viewBox="0 0 16 10" fill="#fff" aria-hidden="true"><rect x="0" y="6" width="3" height="4" rx="1"/><rect x="4" y="4" width="3" height="6" rx="1"/><rect x="8" y="2" width="3" height="8" rx="1"/><rect x="12" y="0" width="3" height="10" rx="1"/></svg>
                    <svg width="22" height="10" viewBox="0 0 22 10" aria-hidden="true"><rect x="0.5" y="0.5" width="18" height="9" rx="2.5" fill="none" stroke="#fff" opacity=".6"/><rect x="2" y="2" width="14" height="6" rx="1.5" fill="#fff"/></svg>
                  </span>
                </div>

                {/* header */}
                <div className="absolute inset-x-0 top-[38px] flex items-center justify-between px-4">
                  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
                  <span className="flex items-center gap-3 text-[16px] font-bold tracking-tight">
                    <span>Reels</span>
                    <span className="flex items-center gap-1.5 opacity-80">Friends
                      <span className="flex -space-x-1.5">
                        {[0, 1, 2].map((n) => (<span key={n} className="h-4 w-4 rounded-full border border-white/70 bg-white/40" />))}
                      </span>
                    </span>
                  </span>
                  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#fff" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 8h9M17 8h3M4 16h3M11 16h9" /><circle cx="15" cy="8" r="2" /><circle cx="9" cy="16" r="2" /></svg>
                </div>

                {/* right rail */}
                <div className="absolute bottom-[84px] right-3 flex flex-col items-center gap-[18px]">
                  <HeartIcon />
                  <CommentIcon />
                  <RepostIcon />
                  <SendIcon />
                  <BookmarkIcon />
                  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M5 9h14M5 15h14" /></svg>
                </div>

                {/* caption */}
                <div className="absolute bottom-[78px] left-4 right-16">
                  <div className="flex items-center gap-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={AVATAR} alt="" className="h-8 w-8 shrink-0 rounded-full object-cover ring-2 ring-white/80" />
                    <span className="text-[13px] font-semibold">nomadicmarta</span>
                    <span className="rounded-md border border-white/80 px-2.5 py-[2px] text-[11px] font-semibold">Follow</span>
                  </div>
                  <p className="mt-2 text-[12px] leading-snug">UGC for {brandOf(active)}</p>
                  <p className="mt-1.5 truncate whitespace-nowrap text-[11px] opacity-90">♫ Original audio · nomadicmarta</p>
                </div>

                {/* bottom nav: floating pill */}
                <div className="absolute inset-x-3 bottom-3 flex h-[50px] items-center justify-around rounded-full bg-black/55 px-1 backdrop-blur-md ring-1 ring-white/15">
                  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#fff" strokeWidth="2" strokeLinejoin="round" aria-hidden="true"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/></svg>
                  <span className="flex h-9 w-12 items-center justify-center rounded-full bg-white/25">
                    <svg viewBox="0 0 24 24" width="20" height="20" fill="#fff" aria-hidden="true"><path d="M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm4.5 5v8l6.5-4z" fillRule="evenodd"/></svg>
                  </span>
                  <span className="relative">
                    <SendIcon />
                    <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-[#ff3040]" />
                  </span>
                  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={AVATAR} alt="" className="h-7 w-7 rounded-full object-cover ring-1 ring-white/60" />
                </div>
              </div>

              {/* sound toggle: stops the click so it never triggers a swipe */}
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); setSound((v) => !v); }}
                onKeyDown={(e) => e.stopPropagation()}
                aria-label={sound ? "Mute video" : "Turn video sound on"}
                className="absolute left-3 top-[72px] z-20 flex h-8 w-8 items-center justify-center rounded-full bg-black/45 text-sm text-white backdrop-blur-sm"
              >
                {sound ? "🔊" : "🔇"}
              </button>
            </div>
          </div>

          {/* Hand, floated in front of the phone. The wrapper reaches beyond the phone on every side;
              the mask keeps the hand fully visible over the phone and only fades it out past the phone's right/bottom edge. */}
          <div
            className="pointer-events-none absolute z-30 transition-opacity duration-200"
            style={{
              inset: "-40%",
              opacity: handReady ? 1 : 0,
              transform: "translateZ(70px)",
              WebkitMaskImage: "linear-gradient(to right, #000 0%, #000 76%, transparent 85%), linear-gradient(to bottom, #000 0%, #000 80%, transparent 95%)",
              WebkitMaskComposite: "source-in",
              maskImage: "linear-gradient(to right, #000 0%, #000 76%, transparent 85%), linear-gradient(to bottom, #000 0%, #000 80%, transparent 95%)",
              maskComposite: "intersect",
            }}
          >
            <video
              ref={handRef}
              key={useMov ? "mov" : "webm"}
              muted
              playsInline
              preload="auto"
              aria-hidden="true"
              className="absolute block max-w-none"
              style={{
                left: "11.1%",
                bottom: "18.9%",
                width: "63.3%",
                transform: "scale(1.45)",
                transformOrigin: "60% 29%",
                filter: "brightness(1.28) contrast(1.02) drop-shadow(0 16px 16px rgba(26,22,18,0.4))",
              }}
            >
              {useMov ? (
                <source src="/videos/ugc/hand.mov" type='video/mp4; codecs="hvc1"' />
              ) : (
                <source src="/videos/ugc/hand.webm" type="video/webm" />
              )}
            </video>
          </div>
        </div>
      </div>

      {/* tap hint */}
      <div className={`mt-10 flex items-center justify-center gap-2 font-sans text-sm font-semibold text-cherry transition-opacity duration-500 ${hinted ? "opacity-0" : "opacity-100"}`}>
        <span className="inline-block animate-bounce">↑</span>
        {t("ugc.phoneHint", locale)}
      </div>
    </div>
  );
}
