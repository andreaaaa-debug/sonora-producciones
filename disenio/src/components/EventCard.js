import Link from "next/link";
import SafeImg from "./SafeImg";
import { Icon } from "./ui";
import { dateParts, eventImage, fallbackImage, formatTime, priceLabel } from "@/lib/format";

export default function EventCard({ event, index = 0 }) {
  const { day, month } = dateParts(event.date);
  const soldout = event.status === "soldout";
  const time = formatTime(event.startTime);
  const place = [event.venue, event.city].filter(Boolean).join(", ");

  return (
    <article className="group card-lift relative overflow-hidden rounded-3xl bg-white ring-1 ring-ink/10 has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-azul">
      <div className="relative aspect-[4/3] overflow-hidden bg-ink">
        <SafeImg
          src={eventImage(event, index)}
          fallback={fallbackImage(event, index)}
          alt=""
          loading="lazy"
          className="size-full object-cover transition duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink/60 to-transparent" aria-hidden="true" />

        <div className="absolute left-3 top-3 grid w-14 place-items-center rounded-2xl bg-white py-2 text-center leading-none text-ink shadow-lg">
          <span className="font-display text-[2rem] leading-none">{day}</span>
          <span className="mt-0.5 text-xs font-semibold">{month}</span>
        </div>

        {soldout && (
          <span className="absolute right-3 top-3 rounded-full bg-rosa px-3 py-1 text-sm font-semibold text-ink">
            Agotado
          </span>
        )}
        {event.featured && !soldout && (
          <span className="absolute bottom-3 left-3 rounded-full bg-azul px-3 py-1 text-sm font-semibold text-white">
            Destacado
          </span>
        )}
      </div>

      <div className="p-5">
        {place && (
          <p className="flex items-center gap-1.5 text-sm text-ink/65">
            <Icon name="pin" className="size-4 shrink-0" />
            <span className="truncate">{place}</span>
          </p>
        )}
        <h3 className="mt-2 text-[2.1rem] leading-[0.98]">
          <Link
            href={`/events/${event.id}`}
            className="transition-colors after:absolute after:inset-0 group-hover:text-azul focus-visible:outline-none"
          >
            {event.name}
          </Link>
        </h3>

        <div className="mt-5 flex items-center justify-between gap-3 border-t border-ink/10 pt-4">
          <div>
            {time && <p className="text-sm text-ink/60">{time} h</p>}
            <p className="font-semibold">{priceLabel(event)}</p>
          </div>
          <span
            aria-hidden="true"
            className="grid size-11 place-items-center rounded-full bg-ink text-white transition-colors group-hover:bg-rosa group-hover:text-ink"
          >
            <Icon name="arrow" />
          </span>
        </div>
      </div>
    </article>
  );
}
