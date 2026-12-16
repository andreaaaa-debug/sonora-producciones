"use client";

import Link from "next/link";
import { Alert, EmptyState, Icon } from "@/components/ui";
import { formatCLP, formatDate, formatTime } from "@/lib/format";
import { useHydrated, useOrder } from "@/lib/session";

export default function ConfirmacionPage() {
  const hydrated = useHydrated();
  const order = useOrder();

  if (!hydrated) return <div className="container-x py-20" aria-busy="true" />;

  if (!order) {
    return (
      <div className="container-x py-16">
        <EmptyState
          title="No hay una compra reciente"
          action={
            <Link href="/events" className="btn btn-ink">
              Ver eventos
            </Link>
          }
        >
          Cuando completes el flujo de compra, verás aquí el resumen.
        </EmptyState>
      </div>
    );
  }

  const time = formatTime(order.event.startTime);

  return (
    <div className="container-x max-w-3xl py-10 lg:py-16">
      <div className="grid size-14 place-items-center rounded-full bg-azul text-white">
        <Icon name="check" className="size-8" />
      </div>
      <h1 className="mt-5 text-[clamp(3rem,8vw,5.5rem)] leading-[0.92]">Simulación completada</h1>
      <p className="mt-3 text-lg text-ink/75">
        Registramos tu selección de {order.totalQty} {order.totalQty === 1 ? "entrada" : "entradas"} para{" "}
        <strong>{order.event.name}</strong>.
      </p>

      <Alert tone="info" className="mt-6" title="Esto es una simulación">
        No se realizó ningún cobro y no se emitieron entradas. Este resumen solo existe en tu navegador.
      </Alert>

      <section className="mt-8 overflow-hidden rounded-3xl border border-ink/15" aria-label="Resumen de la compra">
        <div className="bg-ink p-6 text-white on-dark">
          <h2 className="text-4xl">{order.event.name}</h2>
          <p className="mt-2 text-white/75">
            {formatDate(order.event.date, { weekday: true })}
            {time && ` · ${time} h`}
          </p>
          <p className="text-white/75">{[order.event.venue, order.event.city].filter(Boolean).join(", ")}</p>
        </div>

        <table className="w-full text-left">
          <caption className="sr-only">Entradas seleccionadas</caption>
          <thead className="bg-ink/[0.045] text-sm">
            <tr>
              <th scope="col" className="px-5 py-3 font-semibold">Entrada</th>
              <th scope="col" className="px-5 py-3 text-right font-semibold">Cant.</th>
              <th scope="col" className="px-5 py-3 text-right font-semibold">Subtotal</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink/10">
            {order.lines.map((l) => (
              <tr key={l.name}>
                <td className="px-5 py-3 font-semibold">{l.name}</td>
                <td className="px-5 py-3 text-right">{l.qty}</td>
                <td className="px-5 py-3 text-right">{formatCLP(l.subtotal)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            {order.promo && (
              <>
                <tr className="border-t border-ink/15">
                  <th scope="row" colSpan={2} className="px-5 py-2 text-left font-normal">Subtotal</th>
                  <td className="px-5 py-2 text-right">{formatCLP(order.total)}</td>
                </tr>
                <tr>
                  <th scope="row" colSpan={2} className="px-5 py-2 text-left font-normal">
                    Descuento {order.promo.code} ({order.promo.percent}%)
                  </th>
                  <td className="px-5 py-2 text-right text-rosa">−{formatCLP(order.discount)}</td>
                </tr>
              </>
            )}
            <tr className="border-t-2 border-ink">
              <th scope="row" colSpan={2} className="px-5 py-4 text-left">Total simulado</th>
              <td className="px-5 py-4 text-right font-display text-4xl">{formatCLP(order.payable ?? order.total)}</td>
            </tr>
          </tfoot>
        </table>

        <dl className="grid gap-4 border-t border-ink/10 p-5 sm:grid-cols-3">
          <div>
            <dt className="text-sm text-ink/60">Nombre</dt>
            <dd className="font-semibold">{order.buyer.name}</dd>
          </div>
          <div>
            <dt className="text-sm text-ink/60">Correo</dt>
            <dd className="break-all font-semibold">{order.buyer.email}</dd>
          </div>
          <div>
            <dt className="text-sm text-ink/60">Referencia de simulación</dt>
            <dd className="font-semibold">{order.reference}</dd>
          </div>
        </dl>
      </section>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link href="/" className="btn btn-lg btn-ink">
          Volver al inicio
        </Link>
        <Link href="/events" className="btn btn-lg btn-outline">
          Seguir viendo eventos
        </Link>
      </div>
    </div>
  );
}
