"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import SafeImg from "./SafeImg";
import { Equalizer, Icon } from "./ui";
import { dateParts, formatDate, formatTime } from "@/lib/format";

const AUTOPLAY_MS = 7000;

/**
 * Carrusel principal. Cada slide es un evento; se cambia con las flechas,
 * la lista inferior, el teclado (← →) o deslizando en pantallas táctiles.
 * El avance automático se detiene al pasar el mouse, al enfocar un control,
 * con el botón de pausa y si el sistema pide menos movimiento.
 */
export default function HeroCarousel({ slides }) {
  const [index, setIndex] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [hover, setHover] = useState(false);
  const [reduced, setReduced] = useState(false);
  const touchX = useRef(null);
  const count = slides.length;

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const playing = count > 1 && !userPaused && !hover && !reduced;

  const go = useCallback((i) => setIndex(((i % count) + count) % count), [count]);

  useEffect(() => {
    if (!playing) return;
    const t = setTimeout(() => setIndex((i) => (i + 1) % count), AUTOPLAY_MS);
    return () => clearTimeout(t);
  }, [playing, index, count]);

  if (!count) return null;
  const current = slides[index];
  const { day, month } = dateParts(current.date);
  const soldout = current.status === "soldout";
  const time = formatTime(current.startTime);

  return (
    <section
      aria-roledescription="carrusel"
      aria-label="Próximos eventos"
      className="on-dark relative isolate overflow-hidden bg-ink text-white"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onFocus={() => setHover(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setHover(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(index + 1);
        if (e.key === "ArrowLeft") go(index - 1);
      }}
    >
      {/* Imagen del slide actual, desenfocada, como atmósfera de fondo */}
      <div className="absolute inset-0 -z-10 opacity-40" aria-hidden="true">
        {slides.map((s, i) => (
          <SafeImg
            key={s.id}
            src={s.image}
            fallback={s.fallback}
            alt=""
            className={`absolute inset-0 size-full scale-110 object-cover blur-3xl transition-opacity duration-700 ${
              i === index ? "opacity-100" : "opacity-0"
            }`}
          />
        ))}
      </div>
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-ink/40 via-ink/70 to-ink" aria-hidden="true" />

      <div className="container-x grid gap-7 pb-6 pt-7 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center lg:gap-14 lg:pb-8 lg:pt-12">
        {/* Imagen */}
        <div
          className="relative lg:order-2"
          onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchX.current === null) return;
            const dx = e.changedTouches[0].clientX - touchX.current;
            touchX.current = null;
            if (Math.abs(dx) > 50) go(index + (dx < 0 ? 1 : -1));
          }}
        >
          <div className="relative aspect-[16/11] overflow-hidden rounded-[1.75rem] bg-ink shadow-[0_30px_80px_-30px_rgba(0,0,0,0.8)] ring-1 ring-white/15 sm:aspect-[16/10] lg:aspect-[4/3.1]">
            {slides.map((s, i) => (
              <SafeImg
                key={s.id}
                src={s.image}
                fallback={s.fallback}
                alt={i === index ? s.name : ""}
                aria-hidden={i === index ? undefined : true}
                loading={i === 0 ? "eager" : "lazy"}
                className={`absolute inset-0 size-full object-cover transition-all duration-700 ${
                  i === index ? "scale-100 opacity-100" : "scale-105 opacity-0"
                }`}
              />
            ))}
            <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ink/70 to-transparent" aria-hidden="true" />

            <div className="absolute bottom-4 left-4 flex items-end gap-3">
              <div className="grid w-16 place-items-center rounded-2xl bg-rosa py-2 text-center leading-none text-ink">
                <span className="font-display text-4xl leading-none">{day}</span>
                <span className="mt-0.5 text-sm font-semibold">{month}</span>
              </div>
            </div>

            {count > 1 && (
              <div className="absolute bottom-4 right-4 flex gap-2">
                <button
                  type="button"
                  onClick={() => go(index - 1)}
                  aria-label="Evento anterior"
                  className="grid size-12 place-items-center rounded-full bg-white text-ink transition hover:bg-rosa hover:scale-105"
                >
                  <Icon name="left" className="size-6" />
                </button>
                <button
                  type="button"
                  onClick={() => go(index + 1)}
                  aria-label="Evento siguiente"
                  className="grid size-12 place-items-center rounded-full bg-white text-ink transition hover:bg-rosa hover:scale-105"
                >
                  <Icon name="right" className="size-6" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Texto */}
        <div className="lg:order-1 lg:min-h-[25rem]" aria-live={playing ? "off" : "polite"}>
          <div key={current.id} className="animate-rise flex h-full flex-col justify-center">
            <p className="flex items-center gap-2 text-[0.95rem] font-semibold text-rosa">
              {playing && <Equalizer />}
              {current.featured ? "Evento destacado" : "Próximo evento"}
              <span className="font-normal text-white/60">
                {index + 1} de {count}
              </span>
            </p>

            <h1 className="mt-3 text-[clamp(3.4rem,9.5vw,6.9rem)] leading-[0.9] text-balance">
              {current.name}
            </h1>

            <dl className="mt-5 space-y-1.5 text-[1.05rem] text-white/85">
              <div className="flex items-center gap-2.5">
                <dt className="sr-only">Fecha</dt>
                <Icon name="calendar" className="size-5 shrink-0 text-rosa" />
                <dd>
                  {formatDate(current.date)}
                  {time && ` · ${time} h`}
                </dd>
              </div>
              {(current.venue || current.city) && (
                <div className="flex items-center gap-2.5">
                  <dt className="sr-only">Lugar</dt>
                  <Icon name="pin" className="size-5 shrink-0 text-rosa" />
                  <dd>{[current.venue, current.city].filter(Boolean).join(", ")}</dd>
                </div>
              )}
            </dl>

            <p className="mt-4 text-lg font-semibold">{current.priceLabel}</p>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link href={`/events/${current.id}`} className="btn btn-lg btn-rosa max-sm:w-full">
                Ver evento
                <Icon name="arrow" className="size-5" />
              </Link>
              {!soldout && (
                <Link href={`/events/${current.id}/comprar`} className="btn btn-lg btn-outline text-white max-sm:w-full">
                  Comprar entradas
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Selector de eventos */}
      {count > 1 && (
        <div className="container-x pb-7">
          <div className="flex items-stretch gap-3">
            <ul
              className="flex min-w-0 flex-1 snap-x gap-3 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              aria-label="Elegir evento"
            >
              {slides.map((s, i) => {
                const active = i === index;
                const d = dateParts(s.date);
                return (
                  <li key={s.id} className="min-w-[10.5rem] flex-1 snap-start sm:min-w-[12rem]">
                    <button
                      type="button"
                      onClick={() => go(i)}
                      aria-current={active ? "true" : undefined}
                      aria-label={`Ver ${s.name}, ${d.day} ${d.month}`}
                      className={`relative h-full w-full overflow-hidden rounded-2xl border p-3 text-left transition ${
                        active
                          ? "border-white/40 bg-white/15"
                          : "border-white/10 bg-white/5 hover:-translate-y-0.5 hover:border-rosa hover:bg-white/10"
                      }`}
                    >
                      <span className="block text-sm text-white/65">
                        {d.day} {d.month}
                      </span>
                      <span className="mt-0.5 block truncate font-display text-[1.45rem] leading-tight">
                        {s.name}
                      </span>
                      {active && (
                        <span className="absolute inset-x-0 bottom-0 h-1 bg-white/15" aria-hidden="true">
                          <span
                            key={`${index}-${playing}`}
                            className={`hero-progress block h-full origin-left bg-rosa ${
                              playing ? "animate-progress" : "scale-x-100"
                            }`}
                          />
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>

            <button
              type="button"
              onClick={() => setUserPaused((v) => !v)}
              aria-label={userPaused ? "Reanudar avance automático" : "Pausar avance automático"}
              aria-pressed={userPaused}
              className="grid w-12 shrink-0 place-items-center rounded-2xl border border-white/10 bg-white/5 transition hover:border-rosa hover:bg-white/10"
            >
              <Icon name={userPaused || reduced ? "play" : "pause"} className="size-5" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
