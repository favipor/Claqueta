// Banner de la tarjeta de perfil (Descubrir gente y cabecera del perfil).
// Se guarda en profiles.banner: «g:<clave>» (degradado) o «b:/ruta.jpg» (imagen de una peli o serie de TMDB).

// Colores lisos y apagados, como los de un cartel de cine (nada de degradados): las claves se mantienen
// porque son lo que está guardado en profiles.banner
export const BANNER_GRADIENTS: Record<string, string> = {
  teal: "bg-teal-800",
  violeta: "bg-violet-900",
  rojo: "bg-red-800",
  fuego: "bg-orange-800",
  atardecer: "bg-rose-800",
  bosque: "bg-emerald-900",
  oceano: "bg-sky-900",
  neon: "bg-fuchsia-900",
  oro: "bg-amber-700",
  noche: "bg-slate-800",
  menta: "bg-teal-600",
  cine: "bg-stone-700",
};

const AUTO = ["teal", "noche", "bosque", "oceano", "cine", "violeta", "atardecer"];

export type Banner = { kind: "gradient"; key: string; cls: string } | { kind: "image"; path: string };

// Lo guardado, o null si no hay o no es válido
export function parseBanner(v: string | null | undefined): Banner | null {
  if (!v) return null;
  if (v.startsWith("g:")) {
    const key = v.slice(2);
    return BANNER_GRADIENTS[key] ? { kind: "gradient", key, cls: BANNER_GRADIENTS[key] } : null;
  }
  if (/^b:\/[A-Za-z0-9_-]{6,64}\.(jpg|png)$/.test(v)) return { kind: "image", path: v.slice(2) };
  return null;
}

// Si no has elegido nada: un color liso fijo según tu nombre de usuario (cada persona siempre el mismo)
export function autoGradient(username: string): string {
  const key = AUTO[[...username].reduce((a, c) => a + c.charCodeAt(0), 0) % AUTO.length];
  return BANNER_GRADIENTS[key];
}

export function isValidBanner(v: string | null): boolean {
  return v === null || parseBanner(v) !== null;
}
