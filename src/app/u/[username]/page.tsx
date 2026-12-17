import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { getT } from "@/lib/i18n-server";
import { STATUSES, type Status } from "@/lib/dict";
import type { ProfileStats } from "@/lib/profile";
import { backfillTitleMeta } from "@/lib/backfill";
import { Avatar } from "@/components/Avatar";
import { BannerBg } from "@/components/BannerBg";
import { BannerEditor } from "@/components/BannerEditor";
import { FollowButton } from "@/components/FollowButton";
import { RequestsPanel, type Person } from "@/components/RequestsPanel";
import { ProfilePills } from "@/components/ProfilePills";
import { ShowMore } from "@/components/ShowMore";
import { BellIcon, EyeIcon, ListIcon, LockIcon, MessageIcon } from "@/components/NavIcons";
import { ShareProfile } from "@/components/ShareProfile";
import { BlockButton } from "@/components/BlockButton";
import { StatsPanel } from "@/components/StatsPanel";
import { TitleCard } from "@/components/TitleCard";
import { Reveal } from "@/components/Reveal";
import { CountUp } from "@/components/CountUp";
import { AchievementsPanel } from "@/components/AchievementsPanel";
import type { AchStats } from "@/lib/achievements";

type Props = {
  params: Promise<{ username: string }>;
  searchParams: Promise<{ estado?: string }>;
};

const clean = (raw: string) => decodeURIComponent(raw).toLowerCase();

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const username = clean((await params).username);
  const supabase = await createClient();
  const { data: p } = await supabase
    .from("profiles")
    .select("display_name, bio, avatar_url")
    .eq("username", username)
    .maybeSingle();
  if (!p) return { title: `@${username}` };
  const name = p.display_name ? `${p.display_name} (@${username})` : `@${username}`;
  const description = p.bio || `Lo que ve ${p.display_name ?? "@" + username} en Claqueta: pelis, series y notas.`;
  // Vista previa al compartir el perfil: nombre, bio y foto
  return {
    title: name,
    description,
    alternates: { canonical: `/u/${username}` },
    openGraph: {
      type: "profile",
      title: `${name} · Claqueta`,
      description,
      ...(p.avatar_url ? { images: [{ url: p.avatar_url as string, width: 400, height: 400, alt: name }] } : {}),
    },
    twitter: { card: "summary", title: name, description },
  };
}

export default async function ProfilePage({ params, searchParams }: Props) {
  const username = clean((await params).username);
  const sp = await searchParams;
  const { t } = await getT();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, username, display_name, bio, avatar_url, is_private, banner")
    .eq("username", username)
    .maybeSingle();

  if (!profile) notFound();

  const isOwner = user?.id === profile.id;

  // ¿Puedo ver su actividad? (público, yo mismo, o seguidor aceptado)
  const { data: canViewData } = await supabase.rpc("can_view_profile", { p_owner: profile.id });
  const canView = canViewData === true;

  const { data: countsData } = await supabase.rpc("follow_counts", { p_user: profile.id });
  const counts = (countsData ?? { followers: 0, following: 0 }) as {
    followers: number;
    following: number;
  };

  // Relación entre quien mira y este perfil
  let rel: "none" | "pending" | "accepted" = "none";
  if (user && !isOwner) {
    const { data } = await supabase
      .from("follows")
      .select("status")
      .eq("follower_id", user.id)
      .eq("following_id", profile.id)
      .maybeSingle();
    if (data) rel = data.status as "pending" | "accepted";
  }

  // Visitas: se cuentan las de otras personas; solo el dueño ve el número
  let unread = 0;
  let unreadMsgs = 0;
  let iBlocked = false;
  let visits: number | null = null;
  let requests: Person[] = [];
  if (user && !isOwner) {
    const { data: b } = await supabase
      .from("user_blocks")
      .select("blocked_id")
      .eq("blocker_id", user.id)
      .eq("blocked_id", profile.id)
      .maybeSingle();
    iBlocked = !!b;
  }
  if (isOwner) {
    await backfillTitleMeta(supabase, profile.id);

    const { count: unreadCount } = await supabase
      .from("notifications")
      .select("id", { count: "exact", head: true })
      .eq("user_id", profile.id)
      .is("read_at", null);
    unread = unreadCount ?? 0;
    const { count: msgCount } = await supabase
      .from("notifications")
      .select("id", { count: "exact", head: true })
      .eq("user_id", profile.id)
      .in("type", ["message", "recommendation"])
      .is("read_at", null);
    unreadMsgs = msgCount ?? 0;

    const { data: v } = await supabase
      .from("profile_visits")
      .select("visits")
      .eq("user_id", profile.id)
      .maybeSingle();
    visits = Number(v?.visits ?? 0);

    const { data: reqs } = await supabase
      .from("follows")
      .select("follower_id")
      .eq("following_id", profile.id)
      .eq("status", "pending")
      .order("created_at", { ascending: true });
    const ids = (reqs ?? []).map((r) => r.follower_id as string);
    if (ids.length > 0) {
      const { data: people } = await supabase
        .from("profiles")
        .select("id, username, display_name, avatar_url")
        .in("id", ids);
      requests = (people ?? []).filter((p) => p.username) as Person[];
    }
  } else {
    try {
      await supabase.rpc("register_visit", { p_user: profile.id });
    } catch {
      // las visitas son un extra: si falla no se interrumpe la página
    }
  }

  let stats: ProfileStats | null = null;
  let ach: AchStats | null = null;
  let titles: {
    tmdb_id: number;
    media_type: string;
    title: string;
    poster_path: string | null;
    status: string | null;
    rating: number | string | null;
  }[] = [];
  if (canView) {
    const [s, tt, a] = await Promise.all([
      supabase.rpc("profile_stats", { p_user: profile.id }),
      supabase.rpc("profile_titles", { p_user: profile.id }),
      supabase.rpc("achievement_stats", { p_user: profile.id }),
    ]);
    ach = (a.data ?? null) as AchStats | null;
    stats = (s.data ?? null) as ProfileStats | null;
    titles = (tt.data ?? []) as typeof titles;
  }

  const estado = STATUSES.includes(sp.estado as Status) ? (sp.estado as Status) : null;
  const shown = estado ? titles.filter((r) => r.status === estado) : titles;

  const chip = (active: boolean) =>
    `rounded-xl border px-4 py-1.5 text-sm font-medium transition-colors ${
      active
        ? "border-brand bg-brand text-white"
        : "border-neutral-300 hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-800"
    }`;
  const base = `/u/${profile.username}`;
  const name = profile.display_name || profile.username!;

  return (
    <div className="space-y-8">
      <Reveal>
        <header className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
          {/* Banner elegido por la persona (color o imagen de una peli/serie) */}
          <div className="relative h-28 overflow-hidden sm:h-40">
            <BannerBg banner={profile.banner} username={profile.username!} sizes="1200px" />
            <div className="absolute inset-0 bg-gradient-to-b from-black/0 to-black/40" aria-hidden="true" />
          </div>
          <div className="flex flex-col items-center gap-5 px-6 pb-6 text-center sm:flex-row sm:items-start sm:text-left">
          <div className="relative z-10 -mt-14 shrink-0 rounded-full ring-4 ring-white sm:-mt-16 dark:ring-neutral-900">
            <Avatar url={profile.avatar_url} size={112} className="shadow-md" />
          </div>
          <div className="min-w-0 flex-1 space-y-3 sm:pt-4">
            <div>
              <h1 className="flex flex-wrap items-center justify-center gap-2 text-2xl font-extrabold sm:justify-start">
                {name}
                {profile.is_private && (
                  <span
                    title={t("profile.private")}
                    className="rounded-md bg-neutral-200 px-2.5 py-0.5 text-xs font-semibold dark:bg-neutral-800"
                  >
                    <LockIcon className="inline-block h-3.5 w-3.5 align-[-2px]" /> {t("profile.private")}
                  </span>
                )}
              </h1>
              <p className="text-neutral-500">@{profile.username}</p>
            </div>

            {profile.bio && <p className="max-w-xl text-sm">{profile.bio}</p>}

            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm sm:justify-start">
              {canView ? (
                <>
                  <Link prefetch={false} href={`${base}/seguidores?tipo=seguidores`} className="hover:underline">
                    <strong className="text-base">
                      <CountUp value={counts.followers} />
                    </strong>{" "}
                    {t("profile.followers")}
                  </Link>
                  <Link prefetch={false} href={`${base}/seguidores?tipo=seguidos`} className="hover:underline">
                    <strong className="text-base">
                      <CountUp value={counts.following} />
                    </strong>{" "}
                    {t("profile.following")}
                  </Link>
                </>
              ) : (
                <>
                  <span>
                    <strong className="text-base">{counts.followers}</strong> {t("profile.followers")}
                  </span>
                  <span>
                    <strong className="text-base">{counts.following}</strong> {t("profile.following")}
                  </span>
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 sm:justify-start">
              {isOwner ? (
                <>
                <Link prefetch={false}
                  href="/ajustes"
                  className="rounded-xl border border-neutral-300 px-5 py-2 text-sm font-bold transition hover:-translate-y-0.5 hover:bg-neutral-100 hover:shadow-hover dark:border-neutral-700 dark:hover:bg-neutral-800"
                >
                  {t("profile.edit")}
                </Link>
                <ShareProfile username={profile.username!} />
                <BannerEditor current={profile.banner ?? null} username={profile.username!} displayName={profile.display_name} avatarUrl={profile.avatar_url} />
                </>
              ) : (
                <>
                  {!iBlocked && <FollowButton targetId={profile.id} initial={rel} loggedIn={!!user} />}
                  {user && !iBlocked && (
                    <Link prefetch={false}
                      href={`/mensajes/${profile.username}`}
                      className="rounded-xl border border-neutral-300 px-5 py-2 text-sm font-bold transition hover:-translate-y-0.5 hover:bg-neutral-100 hover:shadow-hover dark:border-neutral-700 dark:hover:bg-neutral-800"
                    >
                      {t("msg.start")}
                    </Link>
                  )}
                  {user && <BlockButton targetId={profile.id} initialBlocked={iBlocked} />}
                </>
              )}
              {visits !== null && (
                <span
                  className="text-xs text-neutral-500"
                  title={t("profile.visitsHint")}
                >
                  <EyeIcon className="inline-block h-3.5 w-3.5 align-[-2px]" /> <strong>{visits}</strong> {t("profile.visits")} · {t("profile.visitsHint")}
                </span>
              )}
            </div>
          </div>
          {isOwner ? (
            <ProfilePills
              items={[
                { href: "/notificaciones", label: t("notif.title"), Icon: BellIcon, badge: unread - unreadMsgs },
                { href: "/mensajes", label: t("msg.title"), Icon: MessageIcon, badge: unreadMsgs },
                { href: `${base}/listas`, label: t("lists.mine"), Icon: ListIcon },
              ]}
            />
          ) : (
            canView && (
              <ProfilePills items={[{ href: `${base}/listas`, label: t("lists.title"), Icon: ListIcon }]} />
            )
          )}
          </div>
        </header>
      </Reveal>

      {canView && (
        <Reveal>
          <Link prefetch={false}
            href={`${base}/resumen`}
            className="group flex items-center justify-between gap-4 overflow-hidden rounded-2xl grain bg-teal-900 px-5 py-4 text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-hover"
          >
            <span>
              <span className="block text-xs font-bold uppercase tracking-widest text-teal-200">{t("year.menu")}</span>
              <span className="block text-lg font-extrabold">
                {isOwner ? t("year.titleMine") : t("year.titleOther")} {new Date().getFullYear()} en Claqueta
              </span>
            </span>
            <span aria-hidden="true" className="text-2xl transition-transform group-hover:translate-x-1">→</span>
          </Link>
        </Reveal>
      )}

      {isOwner && requests.length > 0 && <RequestsPanel requests={requests} />}

      {!canView ? (
        <Reveal>
          <div className="rounded-2xl border border-dashed border-neutral-300 p-10 text-center dark:border-neutral-700">
            <LockIcon className="mx-auto h-8 w-8 text-neutral-400" />
            <p className="mt-2 font-semibold">{t("profile.private")}</p>
            <p className="mt-1 text-sm text-neutral-500">
              {user ? t("profile.privateMsg") : t("profile.privateLogin")}
            </p>
          </div>
        </Reveal>
      ) : (
        <>
          {stats && (
            <Reveal>
              <StatsPanel stats={stats} />
            </Reveal>
          )}

          {ach && (
            <Reveal>
              <AchievementsPanel stats={ach} own={isOwner} />
            </Reveal>
          )}

          <Reveal>
            <section className="space-y-4">
              <h2 className="text-lg font-bold">{t("profile.activity")}</h2>
              <nav className="flex flex-wrap gap-2" aria-label={t("profile.activity")}>
                <Link prefetch={false} href={base} className={chip(!estado)} scroll={false}>
                  {t("list.all")}
                </Link>
                {STATUSES.map((s) => (
                  <Link prefetch={false} key={s} href={`${base}?estado=${s}`} className={chip(estado === s)} scroll={false}>
                    {t(`status.${s}` as const)}
                  </Link>
                ))}
              </nav>

              {shown.length === 0 ? (
                <p className="py-8 text-center text-neutral-500">{t("profile.noActivity")}</p>
              ) : (
                <ShowMore key={estado ?? "todo"} className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                  {shown.map((r, i) => (
                    <TitleCard
                      key={`${r.media_type}-${r.tmdb_id}`}
                      id={r.tmdb_id}
                      type={r.media_type as "movie" | "tv"}
                      title={r.title}
                      posterPath={r.poster_path}
                      status={r.status as Status | null}
                      rating={r.rating === null ? null : Number(r.rating)}
                      index={i}
                    />
                  ))}
                </ShowMore>
              )}
            </section>
          </Reveal>
        </>
      )}
    </div>
  );
}
