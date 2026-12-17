import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getT } from "@/lib/i18n-server";
import { ActivityFeed } from "@/components/ActivityFeed";
import { FriendsHeader } from "@/components/FriendsTabs";
import { FriendsRanking } from "@/components/FriendsRanking";
import { FriendsTrending } from "@/components/FriendsTrending";
import type { ActivityRow } from "@/app/profile-actions";
import { EyeOffIcon } from "@/components/NavIcons";
import { UsersIcon } from "@/components/NavIcons";

export const metadata = { title: "Actividad", robots: { index: false } };

// Lo último que han visto y puntuado las personas que sigues
export default async function ActivityPage() {
  const { t, lang } = await getT();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [{ data }, { data: me }] = await Promise.all([
    supabase.rpc("friends_activity", { p_limit: 100 }),
    supabase.from("profiles").select("username, share_activity").eq("id", user.id).maybeSingle(),
  ]);

  const rows = (data ?? []) as ActivityRow[];
  const posters = [...new Set(rows.map((r) => r.poster_path).filter((p): p is string => !!p))].slice(0, 12);

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-5 lg:h-[calc(100dvh-8.5rem)]">
      <FriendsHeader current="feed" icon={<UsersIcon className="h-7 w-7" />} title={t("act.title")} subtitle={lang === "en" ? "What your friends are watching and rating." : "Lo que ven y puntúan tus amigos."} />
      {me && me.share_activity === false && (
        <p className="rounded-xl bg-neutral-100 px-4 py-2.5 text-sm text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">
          <EyeOffIcon className="inline-block h-4 w-4 align-[-3px]" /> {t("act.youHidden")}{" "}
          <Link prefetch={false} href="/ajustes" className="font-semibold text-brand-fg underline">
            {t("nav.settings")}
          </Link>
        </p>
      )}
      {/* Izquierda: ranking + lo más visto · Derecha: actividad con su propio scroll. En ordenador ocupa justo la pantalla */}
      <div className="grid min-h-0 flex-1 gap-5 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)]">
        <div className="flex min-h-0 flex-col gap-5 lg:h-full">
          <FriendsRanking hidden={me?.share_activity === false} posters={posters} />
          <FriendsTrending rows={rows} fallback={posters.slice(6)} />
        </div>
        <div className="min-h-0">
          <ActivityFeed initial={rows.slice(0, 30)} myUsername={me?.username ?? null} />
        </div>
      </div>
    </div>
  );
}
