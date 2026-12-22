export type Niche = "Travel" | "Apps" | "Lifestyle";

export type UgcClip = {
  slug: string;
  brand: string;
  niche: Niche;
};

// Files live in /public/videos/ugc/{slug}.mp4 with a poster in /public/videos/ugc/posters/{slug}.jpg
export const ugcClips: UgcClip[] = [
  { slug: "holafly", brand: "Holafly", niche: "Apps" },
  { slug: "immerse", brand: "Immerse VR", niche: "Apps" },
  { slug: "nicha-clinic", brand: "Nicha Clinic", niche: "Lifestyle" },
  { slug: "casa-moraira", brand: "Casa Moraira", niche: "Travel" },
  { slug: "laptop-stand", brand: "Laptop stand", niche: "Lifestyle" },
  { slug: "takedrop", brand: "TakeDrop", niche: "Apps" },
  { slug: "karpacz", brand: "Karpacz", niche: "Travel" },
  { slug: "neutrogena", brand: "Neutrogena", niche: "Lifestyle" },
  { slug: "indrive", brand: "inDrive", niche: "Apps" },
  { slug: "casa-di-pino", brand: "Casa di Pino", niche: "Travel" },
  { slug: "packing", brand: "Packing for the mountains", niche: "Lifestyle" },
  { slug: "awesome-maps", brand: "Awesome Maps", niche: "Travel" },
  { slug: "compeed", brand: "Compeed", niche: "Lifestyle" },
];

export const clipSrc = (slug: string) => `/videos/ugc/${slug}.mp4`;
export const clipPoster = (slug: string) => `/videos/ugc/posters/${slug}.jpg`;
