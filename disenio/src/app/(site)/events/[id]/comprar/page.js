import Link from "next/link";
import { notFound } from "next/navigation";
import PurchaseFlow from "@/components/PurchaseFlow";
import { EmptyState } from "@/components/ui";
import { ApiError } from "@/lib/api";
import { getEvent } from "@/lib/events";
import { listPromotions } from "@/lib/promotions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Comprar entradas" };

export default async function ComprarPage({ params }) {
  const { id } = await params;

  let event = null;
  try {
    event = await getEvent(id);
  } catch (err) {
    if (!(err instanceof ApiError && err.status === 404)) throw err;
  }
  if (!event) notFound();

  // Promociones vigentes (consulta pública). Si falla, la compra sigue sin código.
  const promotions = await listPromotions().catch(() => []);

  const tickets = event.ticketTypes || [];
  const available = tickets.reduce((n, t) => n + (Number(t.available) || 0), 0);
  const canBuy = event.status === "published" && available > 0;

  return (
    <div className="container-x py-8 lg:py-14">
      <Link href={`/events/${event.id}`} className="font-semibold text-azul hover:underline">
        ← Volver al evento
      </Link>
      <h1 className="mt-3 mb-8 text-[clamp(2.8rem,6vw,4.5rem)]">Comprar entradas</h1>

      {canBuy ? (
        <PurchaseFlow event={event} promotions={promotions} />
      ) : (
        <EmptyState
          title="No hay entradas disponibles"
          action={
            <Link href="/events" className="btn btn-ink">
              Ver otros eventos
            </Link>
          }
        >
          {event.status === "cancelled"
            ? "Este evento fue cancelado."
            : "Las entradas de este evento están agotadas o aún no se publican."}
        </EmptyState>
      )}
    </div>
  );
}
