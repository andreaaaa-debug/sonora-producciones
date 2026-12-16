import EventExplorer from "@/components/EventExplorer";
import { ErrorState } from "@/components/ui";
import { listAllEvents } from "@/lib/events";
import { byDate, isPublic } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata = { title: "Eventos" };

export default async function EventsPage() {
  let events = [];
  let failed = false;

  try {
    events = (await listAllEvents()).filter(isPublic).sort(byDate);
  } catch {
    failed = true;
  }

  return (
    <div className="container-x py-10 lg:py-16">
      <header className="mb-8 max-w-2xl">
        <h1 className="text-[clamp(3.2rem,8vw,6rem)]">Todos los eventos</h1>
        <p className="mt-3 text-lg text-ink/70">
          Conciertos y festivales de Sonora Producciones. Busca por nombre, lugar o ciudad.
        </p>
      </header>

      {failed ? (
        <ErrorState>
          No pudimos obtener los eventos. Recarga la página en unos segundos: si el servidor estaba
          inactivo, puede tardar hasta un minuto en despertar.
        </ErrorState>
      ) : (
        <EventExplorer events={events} />
      )}
    </div>
  );
}
