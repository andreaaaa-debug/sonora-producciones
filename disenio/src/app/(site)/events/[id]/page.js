import Link from "next/link";
import { notFound } from "next/navigation";
import SafeImg from "@/components/SafeImg";
import { Alert, Icon } from "@/components/ui";
import { ApiError } from "@/lib/api";
import { getEvent } from "@/lib/events";
import { eventImage, fallbackImage, formatCLP, formatDate, formatTime, minPriceOf } from "@/lib/format";

export const dynamic = "force-dynamic";

async function load(id) {
  try {
    return await getEvent(id);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return null;
    throw err;
  }
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  try {
    const e = await getEvent(id);
    return { title: e?.name || "Evento", description: e?.description?.slice(0, 160) };
  } catch {
    return { title: "Evento" };
  }
}

export default async function EventDetailPage({ params }) {
  const { id } = await params;
  const event = await load(id);
  if (!event) notFound();

  const tickets = event.ticketTypes || [];
  const available = tickets.reduce((n, t) => n + (Number(t.available) || 0), 0);
  const canBuy = event.status === "published" && tickets.length > 0 && available > 0;
  const time = formatTime(event.startTime);
  const min = minPriceOf(event);

  const info = [
    { icon: "calendar", label: "Fecha", value: event.date ? formatDate(event.date, { weekday: true }) : "Por confirmar" },
    { icon: "clock", label: "Hora de inicio", value: time ? `${time} h` : "Por confirmar" },
    { icon: "pin", label: "Lugar", value: [event.venue, event.city].filter(Boolean).join(", ") || "Por confirmar" },
  ];

  return (
    <div className="container-x pb-28 pt-6 lg:pb-20 lg:pt-8">
      <Link href="/events" className="inline-flex items-center gap-2 py-2 font-semibold text-azul hover:underline">
        <Icon name="left" className="size-5" />
        Volver a eventos
      </Link>

      <h1 className="mt-4 max-w-4xl text-[clamp(3.4rem,9vw,7rem)] leading-[0.9] text-balance">{event.name}</h1>

      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-14">
        <div>
          <div className="aspect-[16/10] overflow-hidden rounded-3xl bg-ink">
            <SafeImg
              src={eventImage(event)}
              fallback={fallbackImage(event)}
              alt={`Imagen de ${event.name}`}
              className="size-full object-cover"
            />
          </div>

          <dl className="mt-6 grid gap-4 sm:grid-cols-3">
            {info.map((i) => (
              <div key={i.label} className="flex gap-3 rounded-2xl bg-ink/[0.045] p-4">
                <Icon name={i.icon} className="mt-0.5 size-5 shrink-0 text-azul" />
                <div className="min-w-0">
                  <dt className="text-sm text-ink/60">{i.label}</dt>
                  <dd className="font-semibold first-letter:uppercase">{i.value}</dd>
                </div>
              </div>
            ))}
          </dl>

          <section className="mt-10 max-w-[65ch]">
            <h2 className="text-4xl">Sobre el evento</h2>
            <p className="mt-3 whitespace-pre-line text-[1.05rem] leading-relaxed text-ink/85">
              {event.description?.trim() || "El organizador aún no publicó una descripción para este evento."}
            </p>
          </section>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start" aria-labelledby="entradas-titulo">
          <div className="rounded-3xl bg-ink p-6 text-white sm:p-7 on-dark">
            <h2 id="entradas-titulo" className="text-4xl">
              Entradas
            </h2>

            {event.status === "cancelled" && (
              <Alert tone="error" className="mt-4 !bg-white !text-ink">
                Este evento fue cancelado.
              </Alert>
            )}
            {event.status === "soldout" && (
              <Alert tone="info" className="mt-4 !bg-white !text-ink">
                Las entradas de este evento están agotadas.
              </Alert>
            )}

            {tickets.length === 0 ? (
              <p className="mt-4 text-white/75">Todavía no hay entradas disponibles para este evento.</p>
            ) : (
              <ul className="mt-5 divide-y divide-white/15">
                {tickets.map((t) => {
                  const left = Number(t.available);
                  const out = left <= 0;
                  return (
                    <li key={t.id ?? t.name} className="flex items-center justify-between gap-4 py-3.5">
                      <div>
                        <p className="font-semibold">{t.name}</p>
                        <p className={`text-sm ${out ? "text-rosa" : "text-white/65"}`}>
                          {Number.isFinite(left) ? (out ? "Agotadas" : `Quedan ${left}`) : "Disponibilidad por confirmar"}
                        </p>
                      </div>
                      <p className="font-display text-3xl">{formatCLP(t.price)}</p>
                    </li>
                  );
                })}
              </ul>
            )}

            {canBuy ? (
              <Link href={`/events/${event.id}/comprar`} className="btn btn-lg btn-rosa mt-6 w-full">
                Comprar entradas
                <Icon name="arrow" className="size-5" />
              </Link>
            ) : (
              <span aria-disabled="true" className="btn btn-lg btn-rosa mt-6 w-full">
                Compra no disponible
              </span>
            )}
            <p className="mt-3 text-center text-sm text-white/60">Compra simulada: no se realiza ningún cobro.</p>
          </div>
        </aside>
      </div>

      {canBuy && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-ink/10 bg-white/95 p-3 backdrop-blur lg:hidden">
          <div className="container-x flex items-center justify-between gap-4 !px-1">
            <div>
              <p className="text-sm text-ink/60">Desde</p>
              <p className="font-display text-3xl leading-none">{min === null ? "–" : formatCLP(min)}</p>
            </div>
            <Link href={`/events/${event.id}/comprar`} className="btn btn-rosa btn-lg">
              Comprar entradas
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
