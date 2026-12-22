/* eslint-disable @next/next/no-img-element */
interface LaneBrand {
  name: string;
  logo?: string;
  h?: number;
}

// Entries without a logo render as a text wordmark until a logo file is added to /public/logos/lane/.
const laneBrands: LaneBrand[] = [
  { name: "Call of Duty: Warzone Mobile", logo: "/logos/lane/call-of-duty.png", h: 30 },
  { name: "Holafly", logo: "/logos/lane/holafly.png", h: 34 },
  { name: "Monopoly GO!", logo: "/logos/lane/monopoly-go.png", h: 56 },
  { name: "LaceLinks", logo: "/logos/lane/lacelinks.png", h: 66 },
  { name: "Diablo IV", logo: "/logos/lane/diablo-iv.png", h: 58 },
  { name: "Kilos Gear", logo: "/logos/lane/kilos-gear.png", h: 56 },
  { name: "Immerse VR", logo: "/logos/lane/immerse.png", h: 34 },
  { name: "TakeDrop", logo: "/logos/lane/takedrop.png", h: 34 },
  { name: "Awesome Maps", logo: "/logos/lane/awesome-maps.png", h: 50 },
  { name: "LiveXP" },
  { name: "Zoombinis", logo: "/logos/lane/zoombinis.png", h: 52 },
  { name: "DELIBROS" },
];

function Star() {
  return (
    <span className="spin-slow inline-block text-cream/70 text-xl select-none shrink-0" aria-hidden>
      ✶
    </span>
  );
}

function Set({ hidden }: { hidden?: boolean }) {
  return (
    <div className="flex items-center gap-10 md:gap-16 pr-10 md:pr-16 shrink-0" aria-hidden={hidden || undefined}>
      {laneBrands.map((b) => (
        <div key={b.name} className="flex items-center gap-10 md:gap-16 shrink-0">
          {b.logo ? (
            <img src={b.logo} alt={hidden ? "" : b.name} className="brand-lane-logo object-contain shrink-0" style={{ ["--h" as string]: b.h }} />
          ) : (
            <span className="font-sans font-bold text-cream text-xl md:text-3xl tracking-tight whitespace-nowrap">{b.name}</span>
          )}
          <Star />
        </div>
      ))}
    </div>
  );
}

export default function BrandLane() {
  return (
    <section className="brand-lane relative w-full overflow-hidden pt-10 pb-8 md:pt-16 md:pb-12" aria-label="Brands I've made UGC for">
      <h2 className="font-sans font-bold text-ink text-center text-4xl md:text-6xl tracking-tight mb-8 md:mb-10 px-6">Trusted by</h2>
      <div className="bg-cherry py-5 md:py-7 shadow-[0_10px_30px_-12px_rgba(26,22,18,0.45)]">
        <div className="brand-lane-track flex w-max items-center">
          <Set />
          <Set hidden />
          <Set hidden />
          <Set hidden />
        </div>
      </div>
    </section>
  );
}
