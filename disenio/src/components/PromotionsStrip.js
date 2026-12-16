import { formatDate } from "@/lib/format";

/** Promociones vigentes (consulta pública de la API: solo activas y vigentes hoy). */
export default function PromotionsStrip({ promotions }) {
  if (!promotions?.length) return null;
  return (
    <section aria-labelledby="promos" className="container-x pb-14 lg:pb-20">
      <h2 id="promos" className="text-[clamp(2.4rem,5vw,3.6rem)]">
        Promociones vigentes
      </h2>
      <ul className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {promotions.map((p) => (
          <li key={p.id} className="group flex overflow-hidden rounded-3xl bg-ink text-white transition-transform duration-300 hover:-translate-y-1">
            <div className="grid w-28 shrink-0 place-items-center bg-rosa p-4 text-ink">
              <p className="text-center font-display leading-none">
                <span className="text-6xl">{p.discountPercent}%</span>
                <span className="mt-1 block text-xl">de descuento</span>
              </p>
            </div>
            <div className="min-w-0 flex-1 p-5">
              <h3 className="text-3xl">{p.name}</h3>
              {p.description && <p className="mt-1 line-clamp-2 text-sm text-white/75">{p.description}</p>}
              <p className="mt-3 inline-block rounded-lg border-2 border-dashed border-white/50 px-2.5 py-0.5 font-display text-2xl tracking-wide">
                {p.code}
              </p>
              <p className="mt-2 text-sm text-white/65">{p.validTo ? `Válida hasta el ${formatDate(p.validTo)}` : "Sin fecha de término"}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
