"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useAdmin } from "@/components/admin/useAdmin";
import { EmptyState, ErrorState, Icon, LoadingBlock, StatusBadge } from "@/components/ui";
import { listAllEvents } from "@/lib/events";
import { byDate, formatDate, todayISO } from "@/lib/format";
import { useAsync } from "@/lib/useAsync";

const SEGMENTS = [
  { key: "published", label: "Publicados", bar: "bg-azul" },
  { key: "soldout", label: "Agotados", bar: "bg-rosa" },
  { key: "draft", label: "Borradores", bar: "bg-ink/25" },
  { key: "cancelled", label: "Cancelados", bar: "bg-ink" },
];

function capacityOf(e) {
  const t = e.ticketTypes || [];
  return {
    sold: t.reduce((n, x) => n + (Number(x.sold) || 0), 0),
    capacity: t.reduce((n, x) => n + (Number(x.capacity) || 0), 0),
  };
}

export default function DashboardPage() {
  const { token, handleAuthError } = useAdmin();
  const state = useAsync(() => listAllEvents({ token }), [token]);

  useEffect(() => {
    if (state.status === "error") handleAuthError(state.error);
  }, [state.status, state.error, handleAuthError]);

  const events = state.data || [];
  const today = todayISO();

  const counts = Object.fromEntries(SEGMENTS.map((s) => [s.key, events.filter((e) => e.status === s.key).length]));
  const upcoming = events
    .filter((e) => String(e.date).slice(0, 10) >= today && e.status !== "cancelled")
    .sort(byDate);
  const totals = events.reduce(
    (acc, e) => {
      const c = capacityOf(e);
      return { sold: acc.sold + c.sold, capacity: acc.capacity + c.capacity };
    },
    { sold: 0, capacity: 0 }
  );
  const occupancy = totals.capacity ? Math.round((totals.sold / totals.capacity) * 100) : null;

  return (
    <div>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[clamp(2.8rem,6vw,4.5rem)]">Panel</h1>
          <p className="text-ink/65 first-letter:uppercase">
            {new Date().toLocaleDateString("es-CL", { weekday: "long", day: "numeric", month: "long" })}
          </p>
        </div>
        <Link href="/admin/eventos/nuevo" className="btn btn-lg btn-azul">
          <Icon name="plus" className="size-5" />
          Nuevo evento
        </Link>
      </header>

      {state.status === "loading" && <LoadingBlock label="Cargando información…" />}

      {state.status === "error" && (
        <div className="mt-8">
          <ErrorState onRetry={state.reload}>{state.error?.message}</ErrorState>
        </div>
      )}

      {state.status === "ready" && events.length === 0 && (
        <div className="mt-8">
          <EmptyState
            title="Aún no hay eventos"
            action={
              <Link href="/admin/eventos/nuevo" className="btn btn-azul">
                Crear el primer evento
              </Link>
            }
          >
            Cuando registres eventos, aquí verás el resumen de tu operación.
          </EmptyState>
        </div>
      )}

      {state.status === "ready" && events.length > 0 && (
        <>
          {/* Indicadores */}
          <section aria-label="Indicadores" className="mt-8 grid grid-cols-2 overflow-hidden rounded-3xl bg-ink text-white lg:grid-cols-4">
            {[
              { label: "Eventos registrados", value: events.length },
              { label: "Próximos eventos", value: upcoming.length },
              { label: "Entradas vendidas", value: totals.sold.toLocaleString("es-CL"), note: totals.capacity ? `de ${totals.capacity.toLocaleString("es-CL")}` : null },
              { label: "Ocupación", value: occupancy === null ? "–" : `${occupancy}%` },
            ].map((k, i) => (
              <div key={k.label} className={`p-5 sm:p-6 ${i % 2 === 1 ? "border-l" : ""} ${i > 1 ? "border-t lg:border-t-0" : ""} ${i === 2 ? "lg:border-l" : ""} border-white/15`}>
                <p className="text-sm text-white/70">{k.label}</p>
                <p className="mt-1 font-display text-[3.5rem] leading-none">
                  {k.value}
                  {k.note && <span className="ml-2 font-sans text-base text-white/60">{k.note}</span>}
                </p>
              </div>
            ))}
          </section>

          <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
            {/* Distribución por estado */}
            <section aria-labelledby="dist" className="rounded-3xl border border-ink/10 bg-white p-6">
              <h2 id="dist" className="text-3xl">Eventos por estado</h2>
              <div
                className="mt-5 flex h-4 overflow-hidden rounded-full bg-ink/10"
                role="img"
                aria-label={SEGMENTS.map((s) => `${s.label}: ${counts[s.key]}`).join(", ")}
              >
                {SEGMENTS.map((s) =>
                  counts[s.key] ? (
                    <div key={s.key} className={s.bar} style={{ width: `${(counts[s.key] / events.length) * 100}%` }} />
                  ) : null
                )}
              </div>
              <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                {SEGMENTS.map((s) => (
                  <li key={s.key} className="flex items-center justify-between gap-3 rounded-xl bg-ink/[0.04] px-4 py-3">
                    <span className="flex items-center gap-2.5">
                      <span className={`size-3 rounded-full ${s.bar}`} aria-hidden="true" />
                      {s.label}
                    </span>
                    <span className="font-display text-3xl leading-none">{counts[s.key]}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* Accesos directos */}
            <section aria-labelledby="accesos" className="rounded-3xl border border-ink/10 bg-white p-6">
              <h2 id="accesos" className="text-3xl">Accesos directos</h2>
              <ul className="mt-4 divide-y divide-ink/10">
                {[
                  { href: "/admin/eventos", label: "Gestionar eventos", icon: "calendar" },
                  { href: "/admin/eventos/nuevo", label: "Crear un evento", icon: "plus" },
                  { href: "/admin/promociones", label: "Promociones", icon: "tag" },
                  { href: "/admin/turnos", label: "Planificar turnos", icon: "users" },
                ].map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="group flex items-center justify-between gap-3 py-3.5 font-semibold hover:text-azul">
                      <span className="flex items-center gap-3">
                        <Icon name={l.icon} className="size-5 text-azul" />
                        {l.label}
                      </span>
                      <Icon name="arrow" className="size-5 transition-transform group-hover:translate-x-1" />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          {/* Próximos eventos */}
          <section aria-labelledby="prox" className="mt-6 rounded-3xl border border-ink/10 bg-white p-6">
            <div className="flex items-center justify-between gap-4">
              <h2 id="prox" className="text-3xl">Próximos eventos</h2>
              <Link href="/admin/eventos" className="font-semibold text-azul hover:underline">
                Ver todos
              </Link>
            </div>
            {upcoming.length === 0 ? (
              <p className="mt-4 text-ink/65">No hay eventos próximos programados.</p>
            ) : (
              <ul className="mt-4 divide-y divide-ink/10">
                {upcoming.slice(0, 5).map((e) => {
                  const c = capacityOf(e);
                  const pct = c.capacity ? Math.round((c.sold / c.capacity) * 100) : null;
                  return (
                    <li key={e.id} className="flex flex-wrap items-center gap-x-6 gap-y-2 py-3.5">
                      <div className="min-w-0 flex-1 basis-60">
                        <Link href={`/admin/eventos/${e.id}`} className="block truncate text-xl font-semibold hover:text-azul">
                          {e.name}
                        </Link>
                        <p className="text-sm text-ink/65">
                          {formatDate(e.date)} · {e.city || "Ciudad sin informar"}
                        </p>
                      </div>
                      <StatusBadge status={e.status} />
                      <div className="w-40" title={pct === null ? "Sin capacidad informada" : `${c.sold} de ${c.capacity} entradas`}>
                        <div className="h-2 overflow-hidden rounded-full bg-ink/10">
                          <div className="h-full rounded-full bg-azul" style={{ width: `${pct ?? 0}%` }} />
                        </div>
                        <p className="mt-1 text-xs text-ink/60">
                          {pct === null ? "Sin datos de ocupación" : `${c.sold} de ${c.capacity} (${pct}%)`}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  );
}
