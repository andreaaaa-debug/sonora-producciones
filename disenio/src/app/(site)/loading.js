import { EventGridSkeleton, Skeleton } from "@/components/ui";

/** Se muestra mientras el servidor espera a la API (el servidor gratuito puede tardar en despertar). */
export default function Loading() {
  return (
    <div className="container-x py-10">
      <Skeleton className="mb-8 h-72 w-full rounded-3xl sm:h-96" />
      <EventGridSkeleton count={3} />
      <p className="mt-8 text-center text-sm text-ink/60" role="status">
        Cargando eventos… la primera visita puede tardar hasta un minuto si el servidor estaba dormido.
      </p>
    </div>
  );
}
