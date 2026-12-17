import Link from "next/link";
import { getT } from "@/lib/i18n-server";

// Pestañas de la sección Amigos: actividad, ver juntos y descubrir gente
export async function FriendsTabs({ current }: { current: "feed" | "together" | "challenges" | "people" }) {
  const { t } = await getT();
  const tabs = [
    { id: "feed", href: "/actividad", label: t("act.tabFeed") },
    { id: "together", href: "/juntos", label: t("together.tab") },
    { id: "challenges", href: "/retos", label: t("together.retos") },
    { id: "people", href: "/descubrir", label: t("act.tabPeople") },
  ] as const;
  return (
    <nav className="no-scrollbar flex max-w-full overflow-x-auto rounded-xl bg-neutral-100 p-1 text-sm font-semibold dark:bg-neutral-800" aria-label={t("nav.friends")}>
      {tabs.map((tab) =>
        tab.id === current ? (
          <span key={tab.id} aria-current="page" className="shrink-0 rounded-lg bg-brand px-3 py-1.5 text-white shadow">
            {tab.label}
          </span>
        ) : (
          <Link prefetch={false} key={tab.id} href={tab.href} className="shrink-0 rounded-lg px-3 py-1.5 text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200">
            {tab.label}
          </Link>
        )
      )}
    </nav>
  );
}

// Cabecera común de las cuatro páginas de Amigos: icono, título y subtítulo a la izquierda y las
// pestañas a la derecha, a la altura del título. `extra` va debajo del subtítulo (p. ej. «Invitar»).
export function FriendsHeader({
  current,
  icon,
  title,
  subtitle,
  extra,
}: {
  current: "feed" | "together" | "challenges" | "people";
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  extra?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
      <div className="min-w-0">
        <h1 className="flex items-center gap-2.5 text-3xl font-extrabold tracking-tight">
          {icon}
          {title}
        </h1>
        {subtitle && <p className="mt-1 max-w-xl text-sm text-neutral-500">{subtitle}</p>}
        {extra && <div className="mt-3">{extra}</div>}
      </div>
      <FriendsTabs current={current} />
    </div>
  );
}
