"use client";

import { Children, useState, type ReactNode } from "react";
import { useI18n } from "./I18nProvider";

// Cuadrícula que enseña unas pocas tarjetas y un botón «Mostrar más» (en vez de una página interminable)
export function ShowMore({ children, step = 10, className = "" }: { children: ReactNode; step?: number; className?: string }) {
  const { lang } = useI18n();
  const L = lang === "en";
  const items = Children.toArray(children);
  const [n, setN] = useState(step);
  const left = items.length - n;
  return (
    <>
      <div className={className}>{items.slice(0, n)}</div>
      {left > 0 && (
        <div className="flex justify-center pt-2">
          <button
            type="button"
            onClick={() => setN((x) => x + step)}
            className="rounded-xl border border-neutral-300 px-5 py-2 text-sm font-semibold hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-800"
          >
            {L ? "Show more" : "Mostrar más"} <span className="text-neutral-500">({left})</span>
          </button>
        </div>
      )}
    </>
  );
}
