import Link from "next/link";
import HeroCarousel from "@/components/HeroCarousel";
import PromotionsStrip from "@/components/PromotionsStrip";
import EventExplorer from "@/components/EventExplorer";
import { ErrorState, Icon, WaveGlyph } from "@/components/ui";
import { listAllEvents } from "@/lib/events";
import { listPromotions } from "@/lib/promotions";
import { byDate, eventImage, fallbackImage, isPublic, priceLabel, todayISO } from "@/lib/format";

// La cartelera cambia seguido y la API puede estar dormida: no se genera en el build.
export const dynamic = "force-dynamic";

const PASOS = [
  { titulo: "Elige un evento", texto: "Explora la cartelera y abre el detalle del que te interese." },
  { titulo: "Selecciona tus entradas", texto: "Escoge el tipo y la cantidad. Verás el total antes de seguir." },
  { titulo: "Revisa y confirma", texto: "Confirma el resumen. En esta versión la compra es una simulación: no se cobra nada." },
];

export default async function HomePage() {
  let events = [];
  let failed = false;

  const [eventsResult, promosResult] = await Promise.allSettled([listAllEvents(), listPromotions()]);
  if (eventsResult.status === "fulfilled") events = eventsResult.value.filter(isPublic).sort(byDate);
  else failed = true;
  // Si las promociones no cargan, simplemente no se muestra la sección.
  const promotions = promosResult.status === "fulfilled" ? promosResult.value : [];

  // Carrusel: primero los destacados próximos, luego los demás próximos (máx. 5).
  const today = todayISO();
  const upcoming = events.filter((e) => String(e.date).slice(0, 10) >= today && e.status !== "cancelled");
  const pool = upcoming.length ? upcoming : events;
  const ordered = [...pool.filter((e) => e.featured), ...pool.filter((e) => !e.featured)].slice(0, 5);
  const slides = ordered.map((e, i) => ({
    id: e.id,
    name: e.name,
    date: e.date,
    startTime: e.startTime,
    venue: e.venue,
    city: e.city,
    status: e.status,
    featured: e.featured,
    image: eventImage(e, i),
    fallback: fallbackImage(e, i),
    priceLabel: priceLabel(e),
  }));

  return (
    <>
      {slides.length > 0 ? (
        <HeroCarousel slides={slides} />
      ) : (
        <section className="on-dark bg-ink text-white">
          <div className="container-x flex flex-col items-start gap-6 py-20 lg:py-28">
            <WaveGlyph className="h-9 text-rosa" />
            <h1 className="max-w-3xl text-[clamp(3.5rem,10vw,7.5rem)] leading-[0.9]">
              Música en vivo, producida por Sonora
            </h1>
            <p className="max-w-xl text-lg text-white/75">
              {failed
                ? "No pudimos cargar la cartelera en este momento."
                : "Estamos preparando los próximos eventos."}
            </p>
            <Link href="/events" className="btn btn-lg btn-rosa">
              Ver eventos
              <Icon name="arrow" className="size-5" />
            </Link>
          </div>
        </section>
      )}

      <section id="eventos" className="container-x scroll-mt-24 py-14 lg:py-20">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-[clamp(2.6rem,6vw,4.25rem)]">Cartelera</h2>
          <Link href="/events" className="inline-flex items-center gap-2 font-semibold text-azul hover:underline">
            Ver todos los eventos
            <Icon name="arrow" className="size-5" />
          </Link>
        </div>

        {failed ? (
          <ErrorState>
            No pudimos obtener los eventos. Recarga la página en unos segundos: si el servidor estaba
            inactivo, puede tardar hasta un minuto en despertar.
          </ErrorState>
        ) : (
          <EventExplorer events={events} />
        )}
      </section>

      <PromotionsStrip promotions={promotions} />

      <section className="border-t border-ink/10 bg-ink/[0.03]">
        <div className="container-x grid gap-10 py-14 lg:grid-cols-[1fr_2fr] lg:py-20">
          <div>
            <h2 className="text-[clamp(2.4rem,5vw,3.6rem)]">Cómo comprar tus entradas</h2>
            <p className="mt-3 max-w-sm text-ink/70">Tres pasos, sin salir de la página.</p>
          </div>
          <ol className="grid gap-6 sm:grid-cols-3">
            {PASOS.map((p, i) => (
              <li key={p.titulo} className="relative border-t-2 border-ink pt-4">
                <span className="font-display text-5xl text-rosa">{i + 1}</span>
                <h3 className="mt-1 text-2xl">{p.titulo}</h3>
                <p className="mt-2 text-ink/70">{p.texto}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
