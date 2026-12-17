import Link from "next/link";
import { getDiscover, getTrending, type CatalogKind, type TmdbItem } from "@/lib/tmdb";
import { getT } from "@/lib/i18n-server";
import { TitleCard } from "./TitleCard";
import { Reveal } from "./Reveal";
import { HeroBackdrop } from "./HeroBackdrop";
import { ScrollRow } from "./ScrollRow";
import { GuideVideoButton } from "./GuideVideo";
import { InfiniteCatalog } from "./InfiniteCatalog";
import { SearchBox } from "./SearchBox";
import { BookmarkIcon, FilmIcon, SwipeIcon, TvIcon } from "./NavIcons";
import { createClient } from "@/lib/supabase/server";
import { cookies } from "next/headers";
import { computeRecs, likedTitles, RECS_COOKIE, type LikedTitle, type RecsResult } from "@/lib/recs";
import { ForYouRow } from "./ForYouRow";

function TrendingRow({ title, items }: { title: string; items: TmdbItem[] }) {
  if (items.length === 0) return null;
  return (
    <section>
      <h2 className="mb-1 text-xl font-bold">{title}</h2>
      <ScrollRow label={title}>
        {items.slice(0, 16).map((it) => (
          <div key={`${it.media_type}-${it.id}`} className="w-36 shrink-0 snap-start sm:w-44">
            <TitleCard
              id={it.id}
              type={it.media_type}
              title={it.title}
              posterPath={it.poster_path}
              tmdbRating={it.vote_average}
              year={it.year}
              reveal={false}
            />
          </div>
        ))}
      </ScrollRow>
    </section>
  );
}

// Botón grande del banner. El de la sección en la que estás aparece relleno de blanco.
function HeroLink({
  href,
  active,
  icon,
  children,
}: {
  href: string;
  active: boolean;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <Link prefetch={false}
      href={href}
      aria-current={active ? "page" : undefined}
      className={`inline-flex items-center gap-2.5 rounded-2xl px-6 py-3 text-base font-bold shadow-lg ring-1 transition duration-200 hover:-translate-y-0.5 hover:scale-[1.03] hover:shadow-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
        active
          ? "bg-white text-teal-800 ring-white"
          : "bg-white/15 text-white ring-white/40 backdrop-blur hover:bg-white/25"
      }`}
    >
      {icon}
      {children}
    </Link>
  );
}

// «Para ti»: se abre con la base que elegiste la última vez (mezcla, un título o un género)
async function forYou(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  kind: CatalogKind,
  lang: string
): Promise<{ initial: RecsResult; liked: LikedTitle[]; providers: number[]; onlyMine: boolean }> {
  const jar = await cookies();
  const saved = jar.get(`${RECS_COOKIE}_${kind}`)?.value ?? "mix";
  const [liked, { data: prof }] = await Promise.all([
    likedTitles(supabase, userId, kind),
    supabase.from("profiles").select("providers").eq("id", userId).maybeSingle(),
  ]);
  const providers = ((prof?.providers as number[] | null) ?? []).filter(Number.isInteger);
  const onlyMine = providers.length > 0 && jar.get(`${RECS_COOKIE}_prov`)?.value === "1";
  const initial = await computeRecs(supabase, userId, kind, lang, saved, liked, onlyMine ? providers : []);
  return { initial, liked, providers, onlyMine };
}

// Vista compartida por la portada (películas y series), /peliculas y /series:
// banner + Tendencias de hoy + Tendencias de la semana + catálogo completo.
export async function HomeView({ kind }: { kind: CatalogKind }) {
  const { lang, t } = await getT();
  const noItems: TmdbItem[] = [];

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const loggedIn = !!user;

  const [week, day, first, myProviders, recs] = await Promise.all([
    getTrending(lang, "week", kind).catch(() => noItems),
    getTrending(lang, "day", kind).catch(() => noItems),
    getDiscover(kind, "popularity", 1, lang).catch(() => ({ items: noItems, totalPages: 1 })),
    // Tus plataformas para el interruptor «Solo en mis plataformas» (phase9.sql)
    user
      ? supabase
          .from("profiles")
          .select("providers")
          .eq("id", user.id)
          .maybeSingle()
          .then(({ data, error }) => (error ? null : ((data?.providers as number[] | null) ?? [])))
      : Promise.resolve(null),
    user ? forYou(supabase, user.id, kind, lang) : Promise.resolve(null),
  ]);

  // Carátulas del fondo del banner: se mezclan varias listas para tener variedad
  const posters = Array.from(
    new Set(
      [...week, ...day, ...first.items]
        .map((i) => i.poster_path)
        .filter((p): p is string => !!p)
    )
  ).slice(0, 36);

  return (
    <div className="space-y-10">
      <Reveal>
        <section className="relative left-1/2 -mt-8 w-screen -translate-x-1/2 overflow-hidden flex min-h-[calc(100svh-4.5rem)] items-center px-6 py-16 text-white">
          <HeroBackdrop posters={posters} />
          <div className="relative z-10 mx-auto w-full max-w-3xl text-center">
            <h1 className="text-4xl font-extrabold drop-shadow sm:text-6xl">{t("home.hero")}</h1>
            <p className="mx-auto mt-3 max-w-xl text-white/90 drop-shadow">{t("home.heroSub")}</p>
            <SearchBox
              dark
              className="mx-auto mt-6 max-w-xl"
              inputClassName="w-full rounded-xl bg-white px-5 py-3 text-neutral-900 shadow-lg outline-none focus-visible:ring-4 focus-visible:ring-white/50"
            />
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <HeroLink href="/peliculas" active={kind === "movie"} icon={<FilmIcon className="h-6 w-6" />}>
                {t("nav.movies")}
              </HeroLink>
              <HeroLink href="/series" active={kind === "tv"} icon={<TvIcon className="h-6 w-6" />}>
                {t("nav.series")}
              </HeroLink>
              {loggedIn && (
                <HeroLink href="/mi-lista" active={false} icon={<BookmarkIcon className="h-6 w-6" />}>
                  {t("nav.myList")}
                </HeroLink>
              )}
              {loggedIn && (
                <HeroLink href="/desliza" active={false} icon={<SwipeIcon className="h-6 w-6" />}>
                  {lang === "en" ? "Swipe" : "Desliza"}
                </HeroLink>
              )}
            </div>
            <div className="mt-4 flex justify-center">
              <GuideVideoButton />
            </div>
          </div>
        </section>
      </Reveal>

      {recs && (recs.liked.length > 0 || recs.initial.items.length > 0) && <ForYouRow kind={kind} initial={recs.initial} liked={recs.liked} hasProviders={recs.providers.length > 0} initialOnlyMine={recs.onlyMine} />}
      <TrendingRow title={t("home.trendingToday")} items={day} />
      <TrendingRow title={t("home.trending")} items={week} />

      <InfiniteCatalog
        kind={kind}
        initialItems={first.items}
        initialTotalPages={first.totalPages}
        myProviders={myProviders}
      />
    </div>
  );
}
