"use client";

import { useMemo, useState } from "react";
import EventCard from "./EventCard";
import { EmptyState, Icon } from "./ui";
import { byDate, norm, todayISO } from "@/lib/format";

/**
 * Listado con búsqueda y filtros (texto, ciudad y fecha). Filtra en el
 * navegador sobre los eventos ya cargados, por eso responde al instante.
 */
export default function EventExplorer({ events }) {
  const today = todayISO();
  const upcomingCount = useMemo(
    () => events.filter((e) => String(e.date).slice(0, 10) >= today).length,
    [events, today]
  );

  const [q, setQ] = useState("");
  const [city, setCity] = useState("");
  const [from, setFrom] = useState("");
  const [showPast, setShowPast] = useState(upcomingCount === 0);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const cities = useMemo(
    () => [...new Set(events.map((e) => e.city).filter(Boolean))].sort((a, b) => a.localeCompare(b, "es")),
    [events]
  );

  const filtered = useMemo(() => {
    const needle = norm(q);
    return events
      .filter((e) => {
        const d = String(e.date).slice(0, 10);
        if (!showPast && d < today) return false;
        if (city && e.city !== city) return false;
        if (from && d < from) return false;
        if (needle) {
          const hay = norm([e.name, e.venue, e.city, e.description].join(" "));
          if (!hay.includes(needle)) return false;
        }
        return true;
      })
      .sort(byDate);
  }, [events, q, city, from, showPast, today]);

  const activeFilters = [city, from].filter(Boolean).length;
  const hasFilters = Boolean(q || city || from);

  function clear() {
    setQ("");
    setCity("");
    setFrom("");
  }

  return (
    <div>
      <form
        role="search"
        aria-label="Buscar eventos"
        onSubmit={(e) => e.preventDefault()}
        className="rounded-3xl bg-ink/[0.045] p-3 sm:p-4"
      >
        <div className="grid gap-3 md:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)_minmax(0,1fr)_auto]">
          <div className="flex gap-2 md:contents">
            <div className="relative flex-1">
              <label htmlFor="f-q" className="sr-only">
                Buscar por evento, lugar o ciudad
              </label>
              <Icon name="search" className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-ink/50" />
              <input
                id="f-q"
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Buscar por evento, lugar o ciudad"
                className="input !rounded-full pl-11"
              />
            </div>
            <button
              type="button"
              onClick={() => setFiltersOpen((v) => !v)}
              aria-expanded={filtersOpen}
              aria-controls="filtros-extra"
              className="btn btn-outline shrink-0 md:hidden"
            >
              Filtros{activeFilters ? ` (${activeFilters})` : ""}
            </button>
          </div>

          <div id="filtros-extra" className={`${filtersOpen ? "grid" : "hidden"} gap-3 md:contents`}>
            <div>
              <label htmlFor="f-city" className="sr-only">
                Ciudad
              </label>
              <select id="f-city" value={city} onChange={(e) => setCity(e.target.value)} className="input !rounded-full">
                <option value="">Todas las ciudades</option>
                {cities.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="relative">
              <label htmlFor="f-from" className="mb-1 block px-1 text-sm text-ink/70 md:sr-only">
                Desde la fecha
              </label>
              <input
                id="f-from"
                type="date"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                className="input !rounded-full"
                title="Mostrar eventos desde esta fecha"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={clear}
            disabled={!hasFilters}
            className="btn btn-ghost hidden md:inline-flex"
          >
            Limpiar
          </button>
        </div>
      </form>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <p aria-live="polite" className="text-ink/70">
          {filtered.length === 1 ? "1 evento" : `${filtered.length} eventos`}
          {hasFilters ? " con estos filtros" : ""}
        </p>
        <div className="flex items-center gap-4">
          {hasFilters && (
            <button type="button" onClick={clear} className="text-sm font-semibold text-azul underline underline-offset-4 md:hidden">
              Limpiar filtros
            </button>
          )}
          <label className="flex cursor-pointer items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={showPast}
              onChange={(e) => setShowPast(e.target.checked)}
              className="size-4 accent-azul"
            />
            Incluir eventos pasados
          </label>
        </div>
      </div>

      <div className="mt-6">
        {events.length === 0 ? (
          <EmptyState title="Aún no hay eventos publicados">
            Estamos preparando la cartelera. Vuelve pronto para conocer los próximos conciertos y festivales.
          </EmptyState>
        ) : filtered.length === 0 ? (
          <EmptyState
            title="Sin coincidencias"
            action={
              <button type="button" onClick={clear} className="btn btn-ink">
                Limpiar filtros
              </button>
            }
          >
            {!showPast && upcomingCount === 0
              ? "No hay eventos próximos. Activa “Incluir eventos pasados” para ver los anteriores."
              : "Ningún evento coincide con tu búsqueda. Prueba con otras palabras, otra ciudad u otra fecha."}
          </EmptyState>
        ) : (
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((e, i) => (
              <li key={e.id}>
                <EventCard event={e} index={i} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
