import Image from "next/image";
import Link from "next/link";
import { getT } from "@/lib/i18n-server";
import { genreName } from "@/lib/genres";
import { getDetail, img, type MediaType } from "@/lib/tmdb";
import { Avatar } from "./Avatar";

type Pick = { tmdb_id: number; media_type: string; title: string; poster_path: string | null; me: number; them: number };
export type Compat = { common: number; rated: number; percent: number; genres: number[]; best: Pick | null; clash: Pick | null };

const fmt = (n: number, lang: string) => Number(n).toLocaleString(lang, { maximumFractionDigits: 1 });

// Cabecera de pareja en «Juntos», como una entrada de cine: en el resguardo vuestras caras y la
// compatibilidad; al otro lado de la línea troquelada, géneros, favorita común y dónde no coincidís.
// El fondo es la imagen de vuestra película favorita en común (el color sale de ahí, no de un degradado).
export async function TogetherHero({
  me,
  friend,
  compat,
}: {
  me: { avatar_url: string | null };
  friend: { username: string; display_name: string | null; avatar_url: string | null };
  compat: Compat | null;
}) {
  const { lang } = await getT();
  const L = lang === "en";
  const name = friend.display_name ?? `@${friend.username}`;
  const pct = compat?.percent ?? null;
  const headline =
    pct === null
      ? L ? `You and ${name}` : `${name} y tú`
      : pct >= 80
        ? L ? `You and ${name} agree on almost everything` : `${name} y tú coincidís en casi todo`
        : pct >= 60
          ? L ? `You and ${name} have very similar taste` : `${name} y tú tenéis gustos muy parecidos`
          : pct >= 40
            ? L ? `You and ${name} agree on quite a lot` : `${name} y tú coincidís en bastantes cosas`
            : L ? `You and ${name} have pretty different taste` : `${name} y tú tenéis gustos bastante distintos`;

  const ref = compat?.best ?? compat?.clash ?? null;
  const backdrop = ref ? (await getDetail(ref.media_type as MediaType, ref.tmdb_id, lang).catch(() => null))?.backdrop_path ?? null : null;

  const film = (p: Pick, label: string, line: string) => (
    <Link prefetch={false} href={`/titulo/${p.media_type}/${p.tmdb_id}`} className="group flex min-w-0 items-center gap-3">
      <span className="relative h-16 w-11 shrink-0 overflow-hidden rounded-md bg-white/10 ring-1 ring-white/15">
        {p.poster_path && <Image src={img(p.poster_path, "w92")!} alt="" fill sizes="44px" className="object-cover" />}
      </span>
      <span className="min-w-0">
        <span className="block text-[11px] font-semibold uppercase tracking-wider text-white/55">{label}</span>
        <span className="block truncate font-bold group-hover:underline">{p.title}</span>
        <span className="block text-xs text-white/70">{line}</span>
      </span>
    </Link>
  );

  return (
    <section className="grain relative overflow-hidden rounded-2xl bg-neutral-900 text-white shadow-lg ring-1 ring-white/10">
      {backdrop && (
        <div className="absolute inset-0" aria-hidden="true">
          <Image src={img(backdrop, "w1280")!} alt="" fill sizes="1100px" className="object-cover" />
        </div>
      )}
      <div className="absolute inset-0 bg-gradient-to-r from-neutral-950 via-neutral-950/90 to-neutral-950/55" aria-hidden="true" />

      <div className="relative grid md:grid-cols-[15rem_minmax(0,1fr)]">
        {/* Resguardo de la entrada */}
        <div className="flex flex-row items-center justify-center gap-5 border-b border-dashed border-white/25 p-6 md:flex-col md:gap-4 md:border-b-0 md:border-r md:p-8">
          <div className="flex items-center">
            <span className="rounded-full ring-2 ring-neutral-950">
              <Avatar url={me.avatar_url} size={56} />
            </span>
            <span className="-ml-3 rounded-full ring-2 ring-neutral-950">
              <Avatar url={friend.avatar_url} size={56} />
            </span>
          </div>
          {pct !== null && (
            <div className="text-center">
              <p className="text-5xl font-black leading-none tabular-nums">
                {pct}
                <span className="text-2xl text-white/60">%</span>
              </p>
              <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-fg">{L ? "compatible" : "compatibles"}</p>
            </div>
          )}
        </div>
        {/* Muescas de la entrada a los lados de la línea troquelada (solo en ordenador) */}
        <span className="absolute -top-3 left-[15rem] hidden h-6 w-6 -translate-x-1/2 rounded-full bg-neutral-50 md:block dark:bg-neutral-950" aria-hidden="true" />
        <span className="absolute -bottom-3 left-[15rem] hidden h-6 w-6 -translate-x-1/2 rounded-full bg-neutral-50 md:block dark:bg-neutral-950" aria-hidden="true" />

        <div className="space-y-4 p-6 md:p-8">
          <div>
            <h2 className="text-2xl font-extrabold leading-tight sm:text-3xl">{headline}</h2>
            {compat && (
              <p className="mt-1.5 text-sm text-white/70">
                {L ? `${compat.common} titles in common` : `${compat.common} títulos en común`}
                {compat.rated ? (L ? ` · ${compat.rated} rated by both` : ` · ${compat.rated} puntuados por los dos`) : ""}
                {compat.genres.length > 0 && <> · {compat.genres.map((g) => genreName(g, lang)).join(", ")}</>}
              </p>
            )}
          </div>
          {compat && (compat.best || compat.clash) && (
            <div className="grid gap-4 border-t border-white/15 pt-4 sm:grid-cols-2 sm:divide-x sm:divide-white/15">
              {compat.best &&
                film(compat.best, L ? "Your shared favourite" : "Vuestra favorita", L ? `You ${fmt(compat.best.me, lang)} · ${name} ${fmt(compat.best.them, lang)}` : `Tú un ${fmt(compat.best.me, lang)} · ${name} un ${fmt(compat.best.them, lang)}`)}
              {compat.clash && (
                <div className="sm:pl-4">
                  {film(compat.clash, L ? "Where you disagree" : "Donde no coincidís", L ? `You ${fmt(compat.clash.me, lang)} · ${name} ${fmt(compat.clash.them, lang)}` : `Tú un ${fmt(compat.clash.me, lang)} · ${name} un ${fmt(compat.clash.them, lang)}`)}
                </div>
              )}
            </div>
          )}
          {!compat && <p className="text-sm text-white/70">{L ? `${name} keeps their activity private, but you can still cross your watchlists below.` : `${name} no comparte su actividad, pero podéis cruzar vuestros pendientes aquí debajo.`}</p>}
        </div>
      </div>
    </section>
  );
}
