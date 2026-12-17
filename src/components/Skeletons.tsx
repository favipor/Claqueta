// Esqueletos de carga: cada página tiene el suyo, con la misma forma que la página real
// (mismos anchos, columnas y cajas), para que al llegar los datos nada «salte».
// Decorativos: ocultos para lectores de pantalla.
import type { ReactNode } from "react";

const pulse = "animate-pulse bg-neutral-200 dark:bg-neutral-800";
// Banda de color de perfil (algo más clara que los bloques) y borde de la foto montada encima
const banner = "bg-neutral-300 dark:bg-neutral-700/70";
const ring = "ring-4 ring-white dark:ring-neutral-900";
const box = "rounded-2xl border border-neutral-200 bg-white shadow-sm dark:border-neutral-800 dark:bg-neutral-900";

// Bloque gris (por defecto con esquinas suaves)
function B({ className = "" }: { className?: string }) {
  // Esquinas suaves salvo que se pidan otras (si no, «rounded-xl» pisaría a «rounded-full»)
  return <div className={`${pulse} ${/(^|\s)rounded-/.test(className) ? "" : "rounded-xl"} ${className}`} />;
}
const list = (n: number) => Array.from({ length: n }, (_, i) => i);
function Wrap({ className = "", children }: { className?: string; children: ReactNode }) {
  return (
    <div aria-hidden="true" className={className}>
      {children}
    </div>
  );
}

// ---------- Piezas comunes ----------

// Tarjeta de carátula (como TitleCard): cartel 2:3 y dos líneas
function Poster({ className = "", lines = true }: { className?: string; lines?: boolean }) {
  return (
    <div className={`space-y-2 ${className}`}>
      <B className="aspect-[2/3] w-full rounded-2xl" />
      {lines && (
        <>
          <B className="h-3.5 w-3/4" />
          <B className="h-3 w-1/2" />
        </>
      )}
    </div>
  );
}

export function CardGridSkeleton({ count = 10, lines = true }: { count?: number; lines?: boolean }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
      {list(count).map((i) => (
        <Poster key={i} lines={lines} />
      ))}
    </div>
  );
}

// Fila deslizable de carátulas con su título
function PosterRow({ title = "w-40" }: { title?: string }) {
  return (
    <div className="space-y-3">
      <B className={`h-6 ${title}`} />
      <div className="flex gap-4 overflow-hidden">
        {list(7).map((i) => (
          <Poster key={i} className="w-36 shrink-0 sm:w-44" />
        ))}
      </div>
    </div>
  );
}

// Cabecera de sección: emoji, título y contador
function RowHeading({ w = "w-44" }: { w?: string }) {
  return (
    <div className="flex items-center gap-2">
      <B className="h-6 w-6 rounded-lg" />
      <B className={`h-6 ${w}`} />
      <B className="h-5 w-7 rounded-full" />
    </div>
  );
}

// Pestañas de Amigos (Actividad · Juntos · Retos · Descubrir gente); `active` = cuál va en verde
function FriendsTabsSk({ active = 0 }: { active?: number }) {
  return (
    <div className="flex gap-1 rounded-xl bg-neutral-100 p-1 dark:bg-neutral-800">
      {["w-20", "w-16", "w-14", "w-32"].map((w, i) => (
        <div key={i} className={`h-8 rounded-lg ${w} ${i === active ? "animate-pulse bg-brand/40" : ""}`} />
      ))}
    </div>
  );
}

// Fila de una lista (avatar, dos líneas y algo a la derecha)
function PersonRow({ right = "h-3 w-10" }: { right?: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl px-3 py-2.5">
      <B className="h-10 w-10 shrink-0 rounded-full" />
      <div className="flex-1 space-y-2">
        <B className="h-3.5 w-1/2" />
        <B className="h-3 w-1/4" />
      </div>
      <B className={right} />
    </div>
  );
}

// Tarjeta de perfil (Descubrir gente y Juntos): banda arriba, avatar montado y líneas
function ProfileCardSk({ className = "", wide = false }: { className?: string; wide?: boolean }) {
  return (
    <div className={`overflow-hidden rounded-3xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900 ${className}`}>
      <div className={`h-24 ${pulse} ${banner}`} />
      <div className={`px-4 pb-4 ${wide ? "" : "flex flex-col items-center text-center"}`}>
        <B className={`relative z-10 -mt-8 h-16 w-16 rounded-full ${ring}`} />
        <B className="mt-2 h-4 w-28" />
        <B className="mt-1.5 h-3 w-20" />
        {wide ? (
          <>
            <B className="mt-4 h-3 w-4/5" />
            <div className="mt-2 flex gap-1.5">
              {list(3).map((i) => (
                <B key={i} className="h-[4.2rem] w-11 rounded-lg" />
              ))}
            </div>
            <B className="mt-4 h-9 w-24 rounded-full" />
          </>
        ) : (
          <B className="mt-3 h-7 w-40 rounded-full" />
        )}
      </div>
    </div>
  );
}

// ---------- Esqueletos por página ----------

// Inicio, Películas y Series: portada a pantalla completa con buscador y botones, y filas de carátulas
export function HomeSkeleton() {
  return (
    <Wrap className="space-y-10">
      <section className="relative left-1/2 -mt-8 flex min-h-[calc(100svh-4.5rem)] w-screen -translate-x-1/2 items-center bg-neutral-100 px-6 py-16 dark:bg-neutral-900">
        <div className="mx-auto flex w-full max-w-3xl flex-col items-center gap-4">
          <B className="h-10 w-[min(36rem,90%)] sm:h-14" />
          <B className="h-10 w-[min(24rem,70%)] sm:h-14" />
          <B className="mt-1 h-4 w-[min(26rem,80%)]" />
          <B className="mt-4 h-12 w-full max-w-xl rounded-full" />
          <div className="mt-2 flex flex-wrap justify-center gap-3">
            {list(4).map((i) => (
              <B key={i} className="h-12 w-28 rounded-2xl sm:w-32" />
            ))}
          </div>
          <B className="mt-1 h-10 w-44 rounded-full" />
        </div>
      </section>
      <PosterRow title="w-24" />
      <PosterRow title="w-48" />
    </Wrap>
  );
}

// Esqueleto general (páginas sin uno propio)
export function PageSkeleton() {
  return (
    <Wrap className="space-y-6">
      <B className="h-8 w-48" />
      <B className="h-12 w-full" />
      <CardGridSkeleton />
    </Wrap>
  );
}

// Mi lista: título con 4 botones, caja de filtros (estados, tipo, orden) y cuadrícula de carátulas
export function MyListSkeleton() {
  return (
    <Wrap className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <B className="h-9 w-36" />
        <div className="flex gap-2">
          <B className="h-10 flex-1 sm:w-36 sm:flex-none" />
          <B className="h-10 w-24 sm:w-28" />
          <B className="h-10 w-20 sm:w-56" />
        </div>
      </div>
      <div className={`${box} overflow-hidden`}>
        <div className="flex gap-5 border-b border-neutral-200 px-4 py-3.5 dark:border-neutral-800">
          {["w-14", "w-24", "w-20", "w-16", "w-24"].map((w, i) => (
            <B key={i} className={`h-4 ${w} shrink-0`} />
          ))}
        </div>
        <div className="flex items-center justify-between gap-3 p-3">
          <B className="h-10 w-64 rounded-xl" />
          <B className="h-10 w-48 rounded-xl" />
        </div>
      </div>
      <CardGridSkeleton count={10} lines={false} />
    </Wrap>
  );
}

// Calendario: título, selector a la derecha y mes en cuadrícula de 7 columnas
export function CalendarSkeleton() {
  return (
    <Wrap className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-2">
          <B className="h-9 w-44" />
          <B className="h-3.5 w-60" />
        </div>
        <B className="h-10 w-64 rounded-xl" />
      </div>
      <div className={`${box} overflow-hidden`}>
        <div className="flex items-center justify-between px-5 py-4">
          <B className="h-6 w-52" />
          <B className="h-6 w-36 rounded-full" />
        </div>
        <div className="grid grid-cols-7 border-t border-neutral-200 dark:border-neutral-800">
          {list(7).map((i) => (
            <div key={i} className="flex justify-center py-2.5">
              <B className="h-3 w-8" />
            </div>
          ))}
          {list(35).map((i) => (
            <div key={i} className="h-16 border-t border-neutral-200 p-2 sm:h-24 dark:border-neutral-800 [&:not(:nth-child(7n+1))]:border-l">
              <B className="h-3 w-4" />
            </div>
          ))}
        </div>
      </div>
    </Wrap>
  );
}

// Actividad: a la izquierda el ranking (morado) y «lo más visto» (rojo), a la derecha el feed
export function ActivitySkeleton() {
  return (
    <Wrap className="mx-auto flex max-w-6xl flex-col gap-5 lg:h-[calc(100dvh-8.5rem)]">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <B className="h-9 w-36" />
        <FriendsTabsSk active={0} />
      </div>
      <div className="grid min-h-0 flex-1 gap-5 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)]">
        <div className="flex min-h-0 flex-col gap-5">
          <div className="flex min-h-[20rem] animate-pulse flex-col rounded-3xl bg-violet-200 p-5 lg:min-h-0 lg:flex-1 dark:bg-violet-950/70">
            <div className="h-5 w-52 rounded-lg bg-white/40 dark:bg-white/10" />
            <div className="mt-auto flex items-end justify-center gap-3">
              {["h-14", "h-20", "h-10"].map((h, i) => (
                <div key={i} className="flex w-24 flex-col items-center gap-2">
                  <div className="h-11 w-11 rounded-full bg-white/40 dark:bg-white/10" />
                  <div className={`w-full rounded-t-xl bg-white/40 dark:bg-white/10 ${h}`} />
                </div>
              ))}
            </div>
          </div>
          <div className="flex min-h-[18rem] animate-pulse flex-col gap-2 rounded-3xl bg-rose-200 p-5 lg:min-h-0 lg:flex-1 dark:bg-rose-950/60">
            <div className="h-5 w-60 rounded-lg bg-white/40 dark:bg-white/10" />
            {list(3).map((i) => (
              <div key={i} className="h-16 rounded-2xl bg-white/30 dark:bg-white/5" />
            ))}
          </div>
        </div>
        <div className={`${box} min-h-0 space-y-3 overflow-hidden p-3`}>
          {list(7).map((i) => (
            <div key={i} className="flex items-center gap-3 rounded-2xl border border-neutral-200 p-3 dark:border-neutral-800">
              <B className="h-11 w-11 shrink-0 rounded-full" />
              <div className="flex-1 space-y-2">
                <B className="h-3.5 w-3/5" />
                <B className="h-3 w-20" />
                <B className="h-6 w-8 rounded-full" />
              </div>
              <B className="h-16 w-11 shrink-0 rounded-lg" />
            </div>
          ))}
        </div>
      </div>
    </Wrap>
  );
}

// ¿Qué vemos juntos?: título, «¿Con quién?» con chips y tarjetas de perfil de tus amigos
export function TogetherSkeleton() {
  return (
    <Wrap className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-2">
          <B className="h-9 w-72" />
          <B className="h-3.5 w-80 max-w-full" />
        </div>
        <FriendsTabsSk active={1} />
      </div>
      <div className="space-y-2">
        <B className="h-4 w-24" />
        <div className="flex flex-wrap gap-2">
          {list(4).map((i) => (
            <B key={i} className="h-11 w-28 rounded-full" />
          ))}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {list(4).map((i) => (
          <ProfileCardSk key={i} />
        ))}
      </div>
    </Wrap>
  );
}

// Retos: título y dos filas de tarjetas grandes de color
export function ChallengesSkeleton() {
  const tones = ["bg-orange-200 dark:bg-orange-950/60", "bg-sky-200 dark:bg-sky-950/60", "bg-emerald-200 dark:bg-emerald-950/60", "bg-violet-200 dark:bg-violet-950/60"];
  const row = (k: number) => (
    <div className="space-y-3">
      <RowHeading w={k ? "w-32" : "w-56"} />
      <div className="flex gap-4 overflow-hidden">
        {list(4).map((i) => (
          <div key={i} className={`flex h-[13.5rem] w-72 shrink-0 animate-pulse flex-col rounded-3xl p-5 sm:w-80 ${tones[(i + k) % tones.length]}`}>
            <div className="h-8 w-8 rounded-lg bg-white/40 dark:bg-white/10" />
            <div className="mt-2 h-5 w-40 rounded-lg bg-white/40 dark:bg-white/10" />
            <div className="mt-2 h-3 w-48 rounded bg-white/30 dark:bg-white/10" />
            <div className="mt-auto h-2 w-full rounded-full bg-white/40 dark:bg-white/10" />
            <div className="mt-3 flex gap-2">
              <div className="h-9 w-28 rounded-full bg-white/50 dark:bg-white/15" />
              <div className="h-9 w-24 rounded-full bg-white/30 dark:bg-white/10" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
  return (
    <Wrap className="mx-auto max-w-6xl space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-2">
          <B className="h-9 w-32" />
          <B className="h-3.5 w-80 max-w-full" />
        </div>
        <FriendsTabsSk active={2} />
      </div>
      {row(0)}
      {row(1)}
    </Wrap>
  );
}

// Descubrir gente: pestañas, título con «Invitar» y filas de tarjetas de perfil
export function DiscoverSkeleton() {
  const row = (k: number) => (
    <div className="space-y-3">
      <RowHeading w={k ? "w-52" : "w-48"} />
      <div className="flex gap-4 overflow-hidden">
        {list(4).map((i) => (
          <ProfileCardSk key={i} wide className="w-72 shrink-0" />
        ))}
      </div>
    </div>
  );
  return (
    <Wrap className="space-y-8">
      <div className="flex justify-end">
        <FriendsTabsSk active={3} />
      </div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0 flex-1 space-y-2">
          <B className="h-8 w-52" />
          <B className="h-3.5 w-96 max-w-full" />
          <B className="h-3.5 w-72 max-w-full" />
        </div>
        <B className="h-10 w-44 rounded-full" />
      </div>
      {row(0)}
      {row(1)}
    </Wrap>
  );
}

// Desliza: título, filtros, la carátula grande (mismo tamaño que la real) y los 4 botones
export function SwipeSkeleton() {
  return (
    <Wrap className="-mb-6 -mt-5 flex min-h-[calc(100dvh-6rem)] flex-col justify-center gap-2 sm:-my-4 sm:min-h-[calc(100dvh-8.5rem)] sm:gap-3">
      <div className="flex flex-col items-center gap-2">
        <B className="h-7 w-28" />
        <B className="hidden h-3 w-80 sm:block" />
      </div>
      <div className="swipe-page mx-auto w-full sm:w-[clamp(15rem,calc((100dvh-24rem)*0.6667),24rem)]">
        <div className="mb-2 flex items-center justify-between gap-2">
          <B className="h-9 w-52 rounded-full" />
          <B className="h-9 w-24 rounded-full" />
        </div>
        <B className="mx-auto mb-2 h-3 w-36" />
        <B className="h-[calc(100dvh-17.5rem)] max-h-[calc((100vw-2rem)*1.5)] min-h-[18rem] w-full rounded-3xl sm:aspect-[2/3] sm:h-auto sm:max-h-none sm:min-h-0" />
        <div className="mt-3 grid grid-cols-4 gap-2 sm:mt-4">
          {list(4).map((i) => (
            <B key={i} className="h-[4.5rem] rounded-2xl" />
          ))}
        </div>
      </div>
    </Wrap>
  );
}

// Notificaciones: título y lista en caja
export function NotificationsSkeleton() {
  return (
    <Wrap className="mx-auto max-w-2xl space-y-5">
      <B className="h-8 w-48" />
      <div className={`${box} space-y-1 p-2`}>
        {list(6).map((i) => (
          <PersonRow key={i} right="h-2.5 w-2.5 rounded-full" />
        ))}
      </div>
    </Wrap>
  );
}

// Mensajes: título, Chats / Solicitudes y conversaciones
export function MessagesSkeleton() {
  return (
    <Wrap className="mx-auto max-w-2xl space-y-5">
      <B className="h-8 w-36" />
      <div className="flex gap-1 rounded-full bg-neutral-200/70 p-1 w-max dark:bg-neutral-800/80">
        <div className="h-8 w-20 animate-pulse rounded-full bg-brand/40" />
        <div className="h-8 w-24 rounded-full" />
      </div>
      <div className="space-y-2">
        {list(5).map((i) => (
          <div key={i} className={box}>
            <PersonRow right="h-3 w-12" />
          </div>
        ))}
      </div>
    </Wrap>
  );
}

// Conversación: caja alta con burbujas y la barra de escribir abajo
export function ChatSkeleton() {
  return (
    <Wrap className="mx-auto max-w-2xl">
      <div className={`${box} flex h-[calc(100dvh-10rem)] flex-col overflow-hidden`}>
        <div className="flex items-center gap-3 border-b border-neutral-200 p-3 dark:border-neutral-800">
          <B className="h-10 w-10 rounded-full" />
          <B className="h-4 w-32" />
        </div>
        <div className="flex flex-1 flex-col justify-end gap-3 p-4">
          {["w-48 self-start", "w-64 self-end", "w-40 self-start", "w-56 self-end", "w-32 self-end"].map((c, i) => (
            <B key={i} className={`h-10 rounded-2xl ${c}`} />
          ))}
        </div>
        <div className="flex gap-2 border-t border-neutral-200 p-3 dark:border-neutral-800">
          <B className="h-11 flex-1 rounded-full" />
          <B className="h-11 w-20 rounded-full" />
        </div>
      </div>
    </Wrap>
  );
}

// Ajustes: cajas (foto, datos del perfil con campos, privacidad…)
export function SettingsSkeleton() {
  const field = (h = "h-10") => (
    <div className="space-y-1.5">
      <B className="h-3.5 w-28" />
      <B className={`${h} w-full`} />
    </div>
  );
  return (
    <Wrap className="mx-auto max-w-xl space-y-5">
      <B className="h-8 w-52" />
      <div className={`${box} space-y-4 p-5`}>
        <B className="h-3 w-24" />
        <div className="flex items-center gap-4">
          <B className="h-16 w-16 rounded-full" />
          <div className="space-y-2">
            <B className="h-8 w-28 rounded-full" />
            <B className="h-3 w-52" />
          </div>
        </div>
      </div>
      <div className={`${box} space-y-4 p-5`}>
        <B className="h-3 w-28" />
        {field()}
        {field()}
        {field("h-20")}
        <B className="h-9 w-20 rounded-xl" />
      </div>
      <div className={`${box} space-y-3 p-5`}>
        <B className="h-3 w-24" />
        <B className="h-4 w-40" />
        <B className="h-3 w-64" />
      </div>
    </Wrap>
  );
}

// Buscar: buscador, título de resultados y cuadrícula
export function SearchSkeleton() {
  return (
    <Wrap className="space-y-6">
      <B className="h-11 w-full max-w-sm rounded-full" />
      <B className="h-6 w-52" />
      <CardGridSkeleton count={10} />
    </Wrap>
  );
}

// Guía: portada de color, índice a la izquierda y apartados
export function GuideSkeleton() {
  return (
    <Wrap className="mx-auto max-w-5xl space-y-8">
      <div className="flex h-40 animate-pulse flex-col justify-center gap-3 rounded-3xl bg-teal-200 px-6 dark:bg-teal-950/70">
        <div className="h-8 w-48 rounded-lg bg-white/40 dark:bg-white/10" />
        <div className="h-3.5 w-96 max-w-full rounded bg-white/40 dark:bg-white/10" />
        <div className="flex gap-2">
          <div className="h-9 w-40 rounded-full bg-white/40 dark:bg-white/10" />
          <div className="h-9 w-44 rounded-full bg-white/50 dark:bg-white/15" />
        </div>
      </div>
      <div className="grid items-start gap-8 lg:grid-cols-[14rem_minmax(0,1fr)]">
        <div className={`${box} hidden space-y-3 p-4 lg:block`}>
          {list(10).map((i) => (
            <B key={i} className="h-3.5 w-full" />
          ))}
        </div>
        <div className="space-y-5">
          {list(3).map((i) => (
            <div key={i} className={`${box} space-y-3 p-5`}>
              <B className="h-5 w-52" />
              <B className="h-3.5 w-full" />
              <B className="h-3.5 w-11/12" />
              <B className="h-3.5 w-3/4" />
              <B className="h-8 w-32 rounded-full" />
            </div>
          ))}
        </div>
      </div>
    </Wrap>
  );
}

// Importar: título, zona para soltar el archivo y las tres fuentes
export function ImportSkeleton() {
  return (
    <Wrap className="mx-auto max-w-4xl space-y-6">
      <div className="space-y-2">
        <B className="h-8 w-52" />
        <B className="h-3.5 w-[min(36rem,100%)]" />
      </div>
      <div className={`${box} space-y-4 p-5`}>
        <div className="grid h-36 place-items-center rounded-2xl border-2 border-dashed border-neutral-300 dark:border-neutral-700">
          <div className="flex flex-col items-center gap-2">
            <B className="h-8 w-8 rounded-lg" />
            <B className="h-4 w-44" />
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {list(3).map((i) => (
            <B key={i} className="h-24 rounded-2xl" />
          ))}
        </div>
      </div>
    </Wrap>
  );
}

// Listas de un perfil: volver, título, «Nueva lista» y tarjetas
export function ListsSkeleton() {
  return (
    <Wrap className="space-y-6">
      <div className="flex items-center gap-3">
        <B className="h-3.5 w-20" />
        <B className="h-7 w-32" />
      </div>
      <B className="h-9 w-28 rounded-full" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list(3).map((i) => (
          <div key={i} className={`${box} overflow-hidden`}>
            <B className="aspect-[16/7] rounded-none" />
            <div className="space-y-2 p-4">
              <B className="h-4 w-1/2" />
              <B className="h-3 w-1/3" />
            </div>
          </div>
        ))}
      </div>
    </Wrap>
  );
}

// Una lista: título, descripción y sus carátulas
export function ListSkeleton() {
  return (
    <Wrap className="space-y-6">
      <div className="space-y-2">
        <B className="h-3.5 w-24" />
        <B className="h-9 w-64" />
        <B className="h-3.5 w-80 max-w-full" />
      </div>
      <CardGridSkeleton count={10} />
    </Wrap>
  );
}

// Seguidores / seguidos: volver, dos pestañas y la lista
export function FollowersSkeleton() {
  return (
    <Wrap className="mx-auto max-w-xl space-y-5">
      <B className="h-3.5 w-40" />
      <div className="flex gap-2">
        <div className="h-8 w-28 animate-pulse rounded-full bg-brand/40" />
        <B className="h-8 w-24 rounded-full" />
      </div>
      <div className={`${box} space-y-1 p-2`}>
        {list(5).map((i) => (
          <PersonRow key={i} right="h-0 w-0" />
        ))}
      </div>
    </Wrap>
  );
}

// Resumen del año: fondo verde a todo el ancho, «Tu 2026», cifra grande y 4 cifras
export function RecapSkeleton() {
  const w = "rounded-xl bg-white/15";
  return (
    <div aria-hidden="true" className="relative left-1/2 -mt-8 w-screen -translate-x-1/2 overflow-hidden bg-gradient-to-br from-teal-950 via-teal-800 to-teal-600 px-4 py-12">
      <div className="mx-auto flex max-w-4xl animate-pulse flex-col items-center gap-4">
        <div className="flex items-center gap-2">
          <div className="h-10 w-10 rounded-full bg-white/15" />
          <div className={`h-4 w-24 ${w}`} />
        </div>
        <div className={`h-14 w-64 ${w}`} />
        <div className={`h-3.5 w-80 max-w-full ${w}`} />
        <div className="flex gap-2">
          {list(3).map((i) => (
            <div key={i} className="h-7 w-14 rounded-full bg-white/15" />
          ))}
        </div>
        <div className="mt-6 h-36 w-full max-w-2xl rounded-3xl bg-white/10" />
        <div className="grid w-full max-w-2xl grid-cols-2 gap-3 sm:grid-cols-4">
          {list(4).map((i) => (
            <div key={i} className="h-28 rounded-3xl bg-white/10" />
          ))}
        </div>
      </div>
    </div>
  );
}

// Perfil: cabecera con banner y foto montada, «Mi resumen», estadísticas y géneros
export function ProfileSkeleton() {
  return (
    <Wrap className="space-y-8">
      <div className={`${box} overflow-hidden rounded-3xl`}>
        <div className={`h-28 sm:h-40 ${pulse} ${banner}`} />
        <div className="flex flex-col items-center gap-5 px-6 pb-6 sm:flex-row sm:items-start">
          <B className={`relative z-10 -mt-14 h-28 w-28 shrink-0 rounded-full sm:-mt-16 ${ring}`} />
          <div className="flex flex-1 flex-col items-center gap-3 sm:items-start sm:pt-4">
            <B className="h-7 w-44" />
            <B className="h-4 w-28" />
            <div className="flex gap-4">
              <B className="h-4 w-24" />
              <B className="h-4 w-24" />
            </div>
            <div className="flex flex-wrap justify-center gap-3">
              {["w-28", "w-40", "w-44"].map((x, i) => (
                <B key={i} className={`h-9 ${x} rounded-full`} />
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="h-16 animate-pulse rounded-2xl bg-teal-200 dark:bg-teal-950/70" />
      <div className="space-y-3">
        <B className="h-6 w-32" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {list(5).map((i) => (
            <B key={i} className="h-20 rounded-2xl" />
          ))}
        </div>
      </div>
      <div className={`${box} space-y-3 p-5`}>
        <B className="h-3 w-32" />
        {list(3).map((i) => (
          <B key={i} className="h-2.5 w-full rounded-full" />
        ))}
      </div>
    </Wrap>
  );
}

// Persona (actor, directora…): foto a la izquierda, datos y biografía, y «Conocido por»
export function PersonSkeleton() {
  return (
    <Wrap className="space-y-10">
      <div className="flex flex-col gap-6 sm:flex-row">
        <B className="mx-auto aspect-[2/3] w-44 shrink-0 rounded-2xl sm:mx-0 sm:w-56" />
        <div className="flex-1 space-y-3">
          <B className="h-3 w-20" />
          <B className="h-9 w-72 max-w-full" />
          <B className="h-3.5 w-96 max-w-full" />
          <div className="space-y-2 pt-3">
            {["w-full", "w-11/12", "w-full", "w-4/5", "w-2/3"].map((x, i) => (
              <B key={i} className={`h-3.5 ${x}`} />
            ))}
          </div>
        </div>
      </div>
      <PosterRow title="w-36" />
    </Wrap>
  );
}

// Ficha de un título: portada con cartel, datos y notas, y el panel de seguimiento
export function TitleSkeleton() {
  const on = "bg-neutral-300 dark:bg-neutral-700/60";
  return (
    <Wrap className="space-y-8">
      <div className="relative overflow-hidden rounded-3xl bg-neutral-200 p-6 dark:bg-neutral-900 sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row">
          <div className={`${pulse} ${on} mx-auto aspect-[2/3] w-44 shrink-0 rounded-2xl sm:mx-0 sm:w-56`} />
          <div className="flex-1 space-y-3">
            <div className={`${pulse} ${on} h-3 w-24 rounded-lg`} />
            <div className={`${pulse} ${on} h-9 w-2/3 rounded-xl`} />
            <div className={`${pulse} ${on} h-3.5 w-40 rounded-lg`} />
            <div className="flex gap-2">
              {list(3).map((i) => (
                <div key={i} className={`${pulse} ${on} h-6 w-20 rounded-full`} />
              ))}
            </div>
            <div className="space-y-2 pt-2">
              {["w-full", "w-11/12", "w-4/5"].map((x, i) => (
                <div key={i} className={`${pulse} ${on} h-3.5 ${x} rounded-lg`} />
              ))}
            </div>
            <div className="flex gap-6 pt-3">
              {list(2).map((i) => (
                <div key={i} className="space-y-2">
                  <div className={`${pulse} ${on} h-3 w-20 rounded`} />
                  <div className={`${pulse} ${on} h-7 w-16 rounded-lg`} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className={`${box} grid gap-6 p-5 sm:grid-cols-2`}>
        <div className="space-y-3">
          <B className="h-3 w-28" />
          <div className="flex flex-wrap gap-2">
            {["w-24", "w-20", "w-16", "w-28"].map((x, i) => (
              <B key={i} className={`h-9 ${x} rounded-full`} />
            ))}
          </div>
        </div>
        <div className="space-y-3">
          <B className="h-3 w-20" />
          <B className="h-7 w-64 max-w-full" />
        </div>
        <B className="h-24 sm:col-span-2" />
      </div>
    </Wrap>
  );
}

// Textos legales: título y párrafos
export function LegalSkeleton() {
  return (
    <Wrap className="mx-auto max-w-3xl space-y-6">
      <B className="h-9 w-64" />
      {list(3).map((k) => (
        <div key={k} className="space-y-2.5">
          <B className="h-5 w-48" />
          {["w-full", "w-full", "w-11/12", "w-3/4"].map((x, i) => (
            <B key={i} className={`h-3.5 ${x}`} />
          ))}
        </div>
      ))}
    </Wrap>
  );
}

// Entrar / crear cuenta: tarjeta en dos columnas (presentación verde y formulario)
export function LoginSkeleton() {
  return (
    <Wrap className="mx-auto grid max-w-4xl overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-xl shadow-black/5 md:grid-cols-[1fr_1.1fr] dark:border-neutral-800 dark:bg-neutral-900">
      <div className="hidden animate-pulse bg-teal-200 p-10 md:block dark:bg-teal-950/70">
        <div className="h-8 w-40 rounded-lg bg-white/40 dark:bg-white/10" />
        <div className="mt-6 space-y-3">
          {list(4).map((i) => (
            <div key={i} className="h-4 w-4/5 rounded bg-white/40 dark:bg-white/10" />
          ))}
        </div>
      </div>
      <div className="space-y-4 p-6 sm:p-10">
        <B className="h-11 w-full rounded-xl" />
        <B className="h-11 w-full rounded-xl" />
        <B className="mx-auto h-3 w-12" />
        <B className="h-11 w-full" />
        <B className="h-11 w-full" />
        <B className="h-11 w-full rounded-xl" />
      </div>
    </Wrap>
  );
}

// Tarjeta sola centrada (restablecer contraseña, primeros pasos)
export function CardFormSkeleton() {
  return (
    <Wrap className="mx-auto max-w-md space-y-4 rounded-3xl border border-neutral-200 bg-white p-6 shadow-xl shadow-black/5 sm:p-10 dark:border-neutral-800 dark:bg-neutral-900">
      <B className="mx-auto h-12 w-12 rounded-2xl" />
      <B className="mx-auto h-7 w-56" />
      <B className="mx-auto h-3.5 w-64" />
      <B className="h-11 w-full" />
      <B className="h-11 w-full" />
      <B className="h-11 w-full rounded-xl" />
    </Wrap>
  );
}

// Visita guiada: la pregunta inicial (tarjeta con carátulas arriba)
export function GuidedSkeleton() {
  return (
    <Wrap className="mx-auto max-w-lg overflow-hidden rounded-3xl bg-white shadow-2xl ring-1 ring-black/5 dark:bg-neutral-900 dark:ring-white/10">
      <div className="h-44 animate-pulse bg-teal-200 dark:bg-teal-950/70" />
      <div className="flex flex-col items-center gap-3 p-7">
        <B className="h-7 w-64" />
        <B className="h-3.5 w-72 max-w-full" />
        <div className="mt-3 flex gap-2">
          <B className="h-12 w-36 rounded-xl" />
          <B className="h-12 w-32 rounded-xl" />
        </div>
      </div>
    </Wrap>
  );
}

// Invitación: fondo verde a todo el ancho con una tarjeta en el centro
export function InviteSkeleton() {
  return (
    <div aria-hidden="true" className="relative left-1/2 -mt-8 flex min-h-[calc(100svh-4.5rem)] w-screen -translate-x-1/2 items-center justify-center bg-gradient-to-br from-teal-950 via-teal-800 to-teal-600 px-4 py-12">
      <div className="flex w-full max-w-md animate-pulse flex-col items-center gap-4 rounded-[2rem] bg-white/10 p-8 ring-1 ring-white/20">
        <div className="h-24 w-24 rounded-full bg-white/15" />
        <div className="h-7 w-56 rounded-xl bg-white/15" />
        <div className="h-3.5 w-64 rounded bg-white/15" />
        <div className="mt-2 h-12 w-full rounded-xl bg-white/20" />
      </div>
    </div>
  );
}

// Administración: cifras arriba y cajas
export function AdminSkeleton() {
  return (
    <Wrap className="space-y-10">
      <B className="h-8 w-56" />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {list(4).map((i) => (
          <B key={i} className="h-24 rounded-2xl" />
        ))}
      </div>
      {list(2).map((i) => (
        <div key={i} className={`${box} space-y-3 p-5`}>
          <B className="h-5 w-40" />
          {list(4).map((k) => (
            <B key={k} className="h-10 w-full" />
          ))}
        </div>
      ))}
    </Wrap>
  );
}
