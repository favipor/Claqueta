import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getDetail, getRelated, getTvSeasons, getUpcoming, img, type MediaType, type TvSeason } from "@/lib/tmdb";
import { readTvState } from "@/lib/tv-state";
import type { TvState } from "@/lib/series-types";
import { TvTracking } from "@/components/TvTracking";
import { TrailerPlayer } from "@/components/TrailerPlayer";
import { Conversation, type Viewer } from "@/components/Conversation";
import { fetchComments, type CommentPage } from "@/lib/comments";
import { getT } from "@/lib/i18n-server";
import { createClient } from "@/lib/supabase/server";
import { TrackPanel } from "@/components/TrackPanel";
import { FriendsOnTitle, type FriendEntry } from "@/components/FriendsOnTitle";
import { TitleReactions, type TitleReaction } from "@/components/TitleReactions";
import { AddToList } from "@/components/AddToList";
import { UpcomingInfo } from "@/components/UpcomingInfo";
import { ScrollRow } from "@/components/ScrollRow";
import { TitleCard } from "@/components/TitleCard";
import { RecommendButton } from "@/components/RecommendButton";
import { Reveal } from "@/components/Reveal";
import { CastCard } from "@/components/CastCard";
import { ParallaxBackdrop } from "@/components/ParallaxBackdrop";
import { CountUp } from "@/components/CountUp";
import type { Status } from "@/lib/dict";

type Props = { params: Promise<{ type: string; id: string }> };

function parse(type: string, id: string): { type: MediaType; id: number } | null {
  const n = Number(id);
  if ((type !== "movie" && type !== "tv") || !Number.isInteger(n) || n <= 0) return null;
  return { type, id: n };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = parse((await params).type, (await params).id);
  if (!p) return {};
  const { lang } = await getT();
  const d = await getDetail(p.type, p.id, lang);
  if (!d) return { title: "Claqueta" };
  // Vista previa al compartir (WhatsApp, redes...): carátula, título, año y sinopsis
  const year = d.year ? ` (${d.year})` : "";
  const nota = d.vote_average ? `★ ${d.vote_average.toFixed(1)} · ` : "";
  const description = `${nota}${(d.overview || "").slice(0, 180)}`.trim() || undefined;
  const images = [img(d.backdrop_path, "w1280"), img(d.poster_path, "w500")].filter((x): x is string => !!x);
  return {
    title: `${d.title}${year}`,
    description,
    alternates: { canonical: `/titulo/${p.type}/${p.id}` },
    openGraph: {
      type: p.type === "movie" ? "video.movie" : "video.tv_show",
      title: `${d.title}${year} · Claqueta`,
      description,
      images: images.slice(0, 1).map((url) => ({ url, width: 1280, height: 720, alt: d.title })),
    },
    twitter: { card: "summary_large_image", title: `${d.title}${year}`, description, images: images.slice(0, 1) },
  };
}

export default async function TitlePage({ params }: Props) {
  const raw = await params;
  const { lang, t } = await getT();
  const p = parse(raw.type, raw.id);
  if (!p) notFound();

  // Todo lo que no depende de nada se pide a la vez (antes iba uno detrás de otro)
  const supabase = await createClient();
  const [d, authRes, upcoming, related, comments] = await Promise.all([
    getDetail(p.type, p.id, lang),
    supabase.auth.getUser(),
    getUpcoming(p.type, p.id, lang).catch(() => null),
    getRelated(p.type, p.id, lang).catch(() => []),
    // Conversación del título (lo que cada persona puede ver lo decide la base de datos)
    fetchComments(supabase, p.id, p.type).catch(() => null as CommentPage | null),
  ]);
  if (!d) notFound();
  const user = authRes.data.user;

  let initial: { status: Status | null; rating: number | null; private_note: string | null; watched_on?: string | null } = {
    status: null,
    rating: null,
    private_note: null,
    watched_on: null,
  };
  let community: { average: number | null; votes: number } = { average: null, votes: 0 };
  // Series: temporadas de TMDB + lo que el usuario lleva visto.
  let tv: { seasons: TvSeason[]; state: TvState } | null = null;
  let viewer: Viewer | null = null;
  let friends: FriendEntry[] = [];
  let reactions: TitleReaction[] = [];
  let myReactions: Record<string, string> = {};

  if (user) {
    const [mineRes, commRes, tvRes, profRes, blockRes, adminRes, friendsRes, reactRes] = await Promise.all([
      supabase
        .from("user_titles")
        .select("status, rating, private_note, watched_on")
        .eq("user_id", user.id)
        .eq("tmdb_id", p.id)
        .eq("media_type", p.type)
        .maybeSingle(),
      supabase.rpc("community_rating", { p_tmdb_id: p.id, p_media_type: p.type }),
      p.type === "tv"
        ? Promise.all([getTvSeasons(p.id, lang), readTvState(supabase, user.id, p.id)])
            .then(([seasons, state]) => ({ seasons, state }))
            .catch(() => null) // si falla (p. ej. falta phase2.sql) se muestra el panel normal
        : Promise.resolve(null),
      supabase.from("profiles").select("username").eq("id", user.id).maybeSingle(),
      supabase.from("comment_blocks").select("user_id").eq("user_id", user.id).maybeSingle(),
      supabase.rpc("is_admin"),
      supabase.rpc("friends_on_title", { p_tmdb_id: p.id, p_media_type: p.type }),
      supabase
        .from("activity_reactions")
        .select("reactor_id, emoji, created_at")
        .eq("owner_id", user.id)
        .eq("tmdb_id", p.id)
        .eq("media_type", p.type)
        .order("created_at", { ascending: false }),
    ]);
    // Quién ha reaccionado a lo que marcaste de este título
    const rx = reactRes.data ?? [];
    if (rx.length) {
      const { data: people } = await supabase.from("profiles").select("id, username, display_name, avatar_url").in("id", rx.map((r) => r.reactor_id));
      const byId = new Map((people ?? []).map((x) => [x.id as string, x]));
      reactions = rx
        .map((r) => ({ r, pr: byId.get(r.reactor_id as string) }))
        .filter(({ pr }) => pr?.username)
        .map(({ r, pr }) => ({ emoji: r.emoji as string, created_at: r.created_at as string, username: pr!.username as string, display_name: (pr!.display_name as string | null) ?? null, avatar_url: (pr!.avatar_url as string | null) ?? null }));
    }
    friends = ((friendsRes.data ?? []) as FriendEntry[]).filter((f) => f.username);
    // Tus reacciones a lo que han marcado tus amigos de este título
    if (friends.length) {
      const { data: mr } = await supabase
        .from("activity_reactions")
        .select("owner_id, emoji")
        .eq("reactor_id", user.id)
        .eq("tmdb_id", p.id)
        .eq("media_type", p.type)
        .in("owner_id", friends.map((f) => f.user_id));
      myReactions = Object.fromEntries((mr ?? []).map((r) => [r.owner_id as string, r.emoji as string]));
    }
    const mine = mineRes.data;
    if (mine) {
      initial = {
        status: mine.status as Status | null,
        rating: mine.rating === null ? null : Number(mine.rating),
        private_note: mine.private_note,
        watched_on: (mine as { watched_on?: string | null }).watched_on ?? null,
      };
    }
    const comm = commRes.data;
    const row = Array.isArray(comm) ? comm[0] : null;
    if (row) community = { average: row.average === null ? null : Number(row.average), votes: Number(row.votes) };
    tv = tvRes;
    viewer = {
      id: user.id,
      username: profRes.data?.username ?? null,
      isAdmin: adminRes.data === true,
      blocked: !!blockRes.data,
    };
  }

  const backdrop = img(d.backdrop_path, "w1280");
  const poster = img(d.poster_path, "w500");

  return (
    <article className="space-y-12">
      <Reveal>
        <div className="relative overflow-hidden rounded-2xl bg-neutral-900">
          {backdrop && <ParallaxBackdrop src={backdrop} />}
          <TitleReactions reactions={reactions} />
          <div className="relative flex flex-col gap-6 p-6 text-white sm:flex-row sm:p-10">
            <div className="relative mx-auto aspect-[2/3] w-44 shrink-0 overflow-hidden rounded-xl shadow-2xl sm:mx-0 sm:w-56">
              {poster ? (
                <Image src={poster} alt={d.title} fill sizes="224px" priority className="object-cover" />
              ) : (
                <div className="grid h-full place-items-center bg-neutral-700 p-3 text-center">{d.title}</div>
              )}
            </div>
            <div className="space-y-3">
              <p className="text-sm font-semibold uppercase tracking-wide text-teal-300">
                {t(`kind.${d.kind}` as const)}
                {d.year ? ` · ${d.year}` : ""}
              </p>
              <h1 className="text-3xl font-extrabold sm:text-4xl">{d.title}</h1>
              {d.tagline && <p className="italic text-white/70">{d.tagline}</p>}
              <div className="flex flex-wrap gap-2">
                {d.genres.map((g) => (
                  <span key={g.id} className="rounded-md bg-white/15 px-3 py-0.5 text-xs">
                    {g.name}
                  </span>
                ))}
              </div>
              <p className="max-w-2xl text-sm leading-relaxed text-white/90">{d.overview}</p>
              <p className="text-sm text-white/70">
                {d.runtime ? `${d.runtime} min` : ""}
                {d.seasons ? ` · ${d.seasons} ${t("detail.seasons")} · ${d.episodes} ${t("detail.episodes")}` : ""}
              </p>

              <div className="flex flex-wrap gap-6 pt-2">
                <div>
                  <p className="text-xs uppercase text-white/60">{t("detail.tmdbRating")}</p>
                  <p className="text-2xl font-bold">
                    ★ {d.vote_average ? <CountUp value={d.vote_average} decimals={1} /> : "—"}
                  </p>
                </div>
                {user && (
                  <div>
                    <p className="text-xs uppercase text-white/60">{t("detail.communityRating")}</p>
                    <p className="text-2xl font-bold">
                      {community.average !== null ? (
                        <>
                          ★ <CountUp value={community.average} decimals={1} />
                        </>
                      ) : (
                        "—"
                      )}
                    </p>
                    <p className="text-xs text-white/60">
                      {community.votes > 0 ? (
                        <>
                          <CountUp value={community.votes} /> {t("detail.votes")}
                        </>
                      ) : (
                        t("detail.noVotes")
                      )}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </Reveal>

      <Reveal>
        {user && tv ? (
          <TvTracking
            meta={{ tmdb_id: d.id, title: d.title, poster_path: d.poster_path }}
            seasons={tv.seasons}
            initialState={tv.state}
            initial={initial}
          />
        ) : user ? (
          <TrackPanel
            tmdbId={d.id}
            mediaType={d.media_type}
            title={d.title}
            posterPath={d.poster_path}
            initial={initial}
          />
        ) : (
          <div className="rounded-2xl border border-dashed border-neutral-300 p-6 text-center dark:border-neutral-700">
            <p className="mb-3">{t("detail.loginToTrack")}</p>
            <Link prefetch={false} href="/login" className="rounded-lg bg-brand px-4 py-2 font-semibold text-white hover:bg-brand-dark">
              {t("nav.login")}
            </Link>
          </div>
        )}
        {user && (
          <div className="mt-4 flex flex-wrap gap-3">
            <AddToList
              meta={{ tmdb_id: d.id, media_type: d.media_type, title: d.title, poster_path: d.poster_path }}
            />
            <RecommendButton
              meta={{ tmdb_id: d.id, media_type: d.media_type, title: d.title, poster_path: d.poster_path }}
            />
          </div>
        )}
      </Reveal>

      {friends.length > 0 && (
        <Reveal>
          <FriendsOnTitle friends={friends} meId={user!.id} tmdbId={d.id} mediaType={d.media_type} myReactions={myReactions} />
        </Reveal>
      )}

      {upcoming && (
        <Reveal>
          <UpcomingInfo info={upcoming} />
        </Reveal>
      )}

      {d.providers.length > 0 && (
        <Reveal>
          <section>
            <h2 className="mb-3 text-lg font-bold">{t("detail.whereToWatch")}</h2>
            <ul className="flex flex-wrap gap-3">
              {d.providers.map((pr) => {
                const logo = img(pr.logo_path, "w92");
                const inner = (
                  <>
                    {logo && <Image src={logo} alt="" width={28} height={28} className="rounded" />}
                    {pr.name}
                  </>
                );
                const cls =
                  "flex items-center gap-2 rounded-lg bg-neutral-100 px-3 py-2 text-sm dark:bg-neutral-900";
                return (
                  <li key={pr.name}>
                    {d.providersLink ? (
                      <a
                        href={d.providersLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`${cls} transition hover:-translate-y-0.5 hover:shadow-hover hover:ring-2 hover:ring-brand-fg focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-fg`}
                      >
                        {inner}
                      </a>
                    ) : (
                      <span className={cls}>{inner}</span>
                    )}
                  </li>
                );
              })}
            </ul>
            <p className="mt-2 text-xs text-neutral-500">{t("detail.justwatch")}</p>
          </section>
        </Reveal>
      )}

      {d.cast.length > 0 && (
        <Reveal>
          <section>
            <h2 className="mb-3 text-lg font-bold">{t("detail.cast")}</h2>
            <ul className="-mx-3 -my-5 flex gap-4 overflow-x-auto px-5 py-9">
              {d.cast.map((c) => (
                <CastCard
                  key={c.id}
                  id={c.id}
                  name={c.name}
                  character={c.character}
                  profilePath={c.profile_path}
                />
              ))}
            </ul>
          </section>
        </Reveal>
      )}

      {d.trailerKey && (
        <Reveal>
          <section>
            <h2 className="mb-4 text-center text-lg font-bold">{t("detail.trailer")}</h2>
            <TrailerPlayer videoKey={d.trailerKey} title={d.title} />
          </section>
        </Reveal>
      )}

      {comments && (
        <Reveal>
          <div id="conversacion" className="scroll-mt-24" />
          <Conversation tmdbId={d.id} mediaType={d.media_type} initial={comments} viewer={viewer} />
        </Reveal>
      )}

      {related.length > 0 && (
        <section>
          <h2 className="mb-1 text-lg font-bold">{t("rel.title")}</h2>
          <ScrollRow label={t("rel.title")}>
            {related.map((it) => (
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
      )}
    </article>
  );
}
