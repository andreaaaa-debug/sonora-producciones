"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Alert, Field, Icon, Spinner } from "./ui";
import { formatCLP, formatDate, formatTime } from "@/lib/format";
import { saveOrder, useCustomer } from "@/lib/session";

const MAX_TOTAL = 8;
const STEPS = ["Entradas", "Resumen y datos", "Confirmar"];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Flujo de compra SIMULADO en tres pasos. No llama a ningún endpoint de pago
 * ni emite entradas: al confirmar guarda un resumen local para la pantalla final.
 */
export default function PurchaseFlow({ event, promotions = [] }) {
  const router = useRouter();
  const customer = useCustomer();
  const tickets = useMemo(() => event.ticketTypes || [], [event.ticketTypes]);

  const [step, setStep] = useState(0);
  const [qty, setQty] = useState({}); // { [ticketId]: number }
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [errors, setErrors] = useState({});
  const [stepError, setStepError] = useState("");
  const [busy, setBusy] = useState(false);
  const [codeInput, setCodeInput] = useState("");
  const [promo, setPromo] = useState(null); // promoción aplicada
  const [codeMsg, setCodeMsg] = useState("");

  // Si hay sesión, precarga los datos (sin pisar lo que el usuario ya escribió).
  const buyerName = name || customer?.user?.name || "";
  const buyerEmail = email || customer?.user?.email || "";

  const lines = useMemo(
    () =>
      tickets
        .map((t) => ({ ticket: t, qty: qty[t.id ?? t.name] || 0 }))
        .filter((l) => l.qty > 0)
        .map((l) => ({
          id: l.ticket.id,
          name: l.ticket.name,
          unitPrice: Number(l.ticket.price),
          qty: l.qty,
          subtotal: Number(l.ticket.price) * l.qty,
        })),
    [tickets, qty]
  );
  const totalQty = lines.reduce((n, l) => n + l.qty, 0);
  const total = lines.reduce((n, l) => n + l.subtotal, 0);
  const discount = promo ? Math.round((total * promo.discountPercent) / 100) : 0;
  const payable = total - discount;

  function applyCode() {
    const code = codeInput.trim().toUpperCase();
    if (!code) return setCodeMsg("Escribe un código.");
    const found = promotions.find((p) => String(p.code).toUpperCase() === code);
    if (!found) {
      setPromo(null);
      return setCodeMsg("Ese código no existe o ya no está vigente.");
    }
    setPromo(found);
    setCodeMsg("");
  }

  function change(t, delta) {
    const key = t.id ?? t.name;
    const cap = Math.max(0, Number(t.available));
    setStepError("");
    setQty((prev) => {
      const current = prev[key] || 0;
      const sumOthers = Object.entries(prev).reduce((n, [k, v]) => (k === String(key) ? n : n + v), 0);
      const next = Math.min(Math.max(0, current + delta), cap, MAX_TOTAL - sumOthers);
      return { ...prev, [key]: next };
    });
  }

  function next() {
    if (step === 0) {
      if (totalQty < 1) return setStepError("Selecciona al menos una entrada para continuar.");
      setStepError("");
      setStep(1);
      return;
    }
    if (step === 1) {
      const e = {};
      if (buyerName.trim().length < 3) e.name = "Escribe tu nombre completo.";
      if (!EMAIL_RE.test(buyerEmail.trim())) e.email = "Escribe un correo válido, por ejemplo nombre@correo.cl.";
      if (!accepted) e.accepted = "Confirma que entiendes que se trata de una simulación.";
      setErrors(e);
      if (Object.keys(e).length) return;
      setStep(2);
    }
  }

  async function confirm() {
    setBusy(true);
    await new Promise((r) => setTimeout(r, 900)); // simula el procesamiento
    const bytes = crypto.getRandomValues(new Uint8Array(3));
    const ref = `SIM-${Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("").toUpperCase()}`;
    saveOrder({
      simulated: true,
      reference: ref,
      createdAt: new Date().toISOString(),
      event: {
        id: event.id,
        name: event.name,
        date: event.date,
        startTime: event.startTime,
        venue: event.venue,
        city: event.city,
      },
      lines,
      totalQty,
      total,
      promo: promo ? { code: promo.code, name: promo.name, percent: promo.discountPercent } : null,
      discount,
      payable,
      buyer: { name: buyerName.trim(), email: buyerEmail.trim() },
    });
    router.push("/confirmacion");
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-14">
      <div>
        {/* Indicador de pasos */}
        <ol className="mb-8 grid grid-cols-3 gap-2" aria-label="Pasos de la compra">
          {STEPS.map((s, i) => (
            <li key={s} aria-current={i === step ? "step" : undefined}>
              <div className={`h-1.5 rounded-full ${i <= step ? "bg-azul" : "bg-ink/15"}`} />
              <p className={`mt-2 text-sm font-semibold ${i === step ? "text-ink" : "text-ink/50"}`}>
                <span className="mr-1.5 font-display text-lg">{i + 1}</span>
                {s}
              </p>
            </li>
          ))}
        </ol>

        {step === 0 && (
          <section aria-labelledby="paso-1">
            <h2 id="paso-1" className="text-4xl">
              Elige tus entradas
            </h2>
            <p className="mt-1 text-ink/65">Hasta {MAX_TOTAL} entradas por compra.</p>

            <ul className="mt-6 space-y-3">
              {tickets.map((t) => {
                const key = t.id ?? t.name;
                const q = qty[key] || 0;
                const left = Math.max(0, Number(t.available));
                const out = left === 0;
                return (
                  <li
                    key={key}
                    className={`flex flex-wrap items-center justify-between gap-4 rounded-2xl border-2 p-4 transition-colors sm:p-5 ${
                      q > 0 ? "border-azul bg-azul/5" : "border-ink/10"
                    } ${out ? "opacity-60" : ""}`}
                  >
                    <div>
                      <p className="text-xl font-semibold">{t.name}</p>
                      <p className="text-sm text-ink/65">
                        {formatCLP(t.price)} por entrada · {out ? "Agotadas" : `Quedan ${left}`}
                      </p>
                    </div>
                    <div className="flex items-center gap-3" role="group" aria-label={`Cantidad de ${t.name}`}>
                      <button
                        type="button"
                        onClick={() => change(t, -1)}
                        disabled={q === 0}
                        aria-label={`Quitar una entrada ${t.name}`}
                        className="btn btn-outline size-11 !min-h-0 !p-0 text-2xl"
                      >
                        −
                      </button>
                      <output aria-live="polite" className="w-8 text-center font-display text-3xl">
                        {q}
                      </output>
                      <button
                        type="button"
                        onClick={() => change(t, 1)}
                        disabled={out || q >= left || totalQty >= MAX_TOTAL}
                        aria-label={`Agregar una entrada ${t.name}`}
                        className="btn btn-azul size-11 !min-h-0 !p-0 text-2xl"
                      >
                        +
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
            {totalQty >= MAX_TOTAL && (
              <Alert tone="info" className="mt-4">
                Alcanzaste el máximo de {MAX_TOTAL} entradas por compra.
              </Alert>
            )}
          </section>
        )}

        {step === 1 && (
          <section aria-labelledby="paso-2">
            <h2 id="paso-2" className="text-4xl">
              Revisa tu selección
            </h2>
            <div className="mt-5 overflow-hidden rounded-2xl border border-ink/15">
              <table className="w-full text-left">
                <caption className="sr-only">Entradas seleccionadas</caption>
                <thead className="bg-ink/[0.045] text-sm">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-semibold">Entrada</th>
                    <th scope="col" className="px-4 py-3 text-right font-semibold">Cant.</th>
                    <th scope="col" className="hidden px-4 py-3 text-right font-semibold sm:table-cell">Precio</th>
                    <th scope="col" className="px-4 py-3 text-right font-semibold">Subtotal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink/10">
                  {lines.map((l) => (
                    <tr key={l.name}>
                      <td className="px-4 py-3 font-semibold">{l.name}</td>
                      <td className="px-4 py-3 text-right">{l.qty}</td>
                      <td className="hidden px-4 py-3 text-right sm:table-cell">{formatCLP(l.unitPrice)}</td>
                      <td className="px-4 py-3 text-right">{formatCLP(l.subtotal)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  {promo && (
                    <>
                      <tr className="border-t border-ink/15">
                        <th scope="row" colSpan={2} className="px-4 py-2 text-left font-normal">Subtotal</th>
                        <td className="hidden sm:table-cell" />
                        <td className="px-4 py-2 text-right">{formatCLP(total)}</td>
                      </tr>
                      <tr>
                        <th scope="row" colSpan={2} className="px-4 py-2 text-left font-normal">
                          Descuento {promo.code} ({promo.discountPercent}%)
                        </th>
                        <td className="hidden sm:table-cell" />
                        <td className="px-4 py-2 text-right text-rosa">−{formatCLP(discount)}</td>
                      </tr>
                    </>
                  )}
                  <tr className="bg-ink text-white">
                    <th scope="row" colSpan={2} className="px-4 py-3 text-left font-semibold">Total</th>
                    <td className="hidden sm:table-cell" />
                    <td className="px-4 py-3 text-right font-display text-3xl">{formatCLP(payable)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>

            {promotions.length > 0 && (
              <div className="mt-8">
                <h3 className="text-3xl">Código promocional</h3>
                <div className="mt-3 flex gap-2">
                  <div className="flex-1">
                    <label htmlFor="p-code" className="sr-only">Código promocional (opcional)</label>
                    <input
                      id="p-code"
                      className="input uppercase"
                      placeholder="Código (opcional)"
                      value={codeInput}
                      onChange={(e) => setCodeInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          applyCode();
                        }
                      }}
                      aria-invalid={Boolean(codeMsg)}
                      aria-describedby={codeMsg ? "p-code-msg" : undefined}
                    />
                  </div>
                  <button type="button" className="btn btn-outline" onClick={applyCode}>
                    Aplicar
                  </button>
                </div>
                {codeMsg && (
                  <p id="p-code-msg" className="mt-1 text-sm font-medium text-rosa">
                    {codeMsg}
                  </p>
                )}
                {promo && (
                  <p className="mt-2 text-sm font-semibold text-azul" role="status">
                    Código {promo.code} aplicado: {promo.discountPercent}% de descuento.
                  </p>
                )}
              </div>
            )}

            <h3 className="mt-10 text-3xl">Tus datos</h3>
            {!customer && (
              <p className="mt-1 text-sm text-ink/65">
                ¿Ya tienes cuenta?{" "}
                <Link href="/login" className="font-semibold text-azul underline underline-offset-4">
                  Ingresa
                </Link>{" "}
                para completar tus datos automáticamente.
              </p>
            )}
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field id="p-name" label="Nombre completo" required error={errors.name}>
                <input
                  id="p-name"
                  className="input"
                  autoComplete="name"
                  value={buyerName}
                  onChange={(e) => setName(e.target.value)}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? "p-name-error" : undefined}
                />
              </Field>
              <Field id="p-email" label="Correo electrónico" required error={errors.email}>
                <input
                  id="p-email"
                  type="email"
                  className="input"
                  autoComplete="email"
                  value={buyerEmail}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? "p-email-error" : undefined}
                />
              </Field>
            </div>

            <div className="mt-5">
              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  checked={accepted}
                  onChange={(e) => setAccepted(e.target.checked)}
                  className="mt-1 size-5 shrink-0 accent-azul"
                  aria-invalid={Boolean(errors.accepted)}
                />
                <span>
                  Entiendo que esta compra es una <strong>simulación</strong>: no se realizará ningún cobro ni se
                  emitirán entradas.
                </span>
              </label>
              {errors.accepted && <p className="mt-1 text-sm font-medium text-rosa">{errors.accepted}</p>}
            </div>
          </section>
        )}

        {step === 2 && (
          <section aria-labelledby="paso-3">
            <h2 id="paso-3" className="text-4xl">
              Confirma tu solicitud
            </h2>
            <Alert tone="info" className="mt-4" title="Compra simulada">
              Al confirmar verás un resumen de lo que seleccionaste. No se procesa ningún pago real.
            </Alert>
            <dl className="mt-6 grid gap-x-8 gap-y-4 sm:grid-cols-2">
              <div>
                <dt className="text-sm text-ink/60">Evento</dt>
                <dd className="font-semibold">{event.name}</dd>
              </div>
              <div>
                <dt className="text-sm text-ink/60">Entradas</dt>
                <dd className="font-semibold">
                  {totalQty} · {formatCLP(payable)}
                  {promo && <span className="ml-1 font-normal text-ink/65">(con {promo.code})</span>}
                </dd>
              </div>
              <div>
                <dt className="text-sm text-ink/60">Nombre</dt>
                <dd className="font-semibold">{buyerName}</dd>
              </div>
              <div>
                <dt className="text-sm text-ink/60">Correo</dt>
                <dd className="font-semibold">{buyerEmail}</dd>
              </div>
            </dl>
          </section>
        )}

        {stepError && (
          <Alert tone="error" className="mt-5">
            {stepError}
          </Alert>
        )}

        <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
          {step === 0 ? (
            <Link href={`/events/${event.id}`} className="btn btn-outline">
              Cancelar
            </Link>
          ) : (
            <button type="button" onClick={() => setStep(step - 1)} disabled={busy} className="btn btn-outline">
              <Icon name="left" className="size-5" />
              Volver
            </button>
          )}
          {step < 2 ? (
            <button type="button" onClick={next} className="btn btn-lg btn-azul">
              Continuar
              <Icon name="arrow" className="size-5" />
            </button>
          ) : (
            <button type="button" onClick={confirm} disabled={busy} className="btn btn-lg btn-rosa">
              {busy && <Spinner className="size-4" />}
              {busy ? "Procesando simulación…" : "Confirmar compra simulada"}
            </button>
          )}
        </div>
      </div>

      {/* Resumen lateral */}
      <aside aria-label="Resumen de la compra" className="lg:sticky lg:top-24 lg:self-start">
        <div className="rounded-3xl bg-ink p-6 text-white">
          <h2 className="text-3xl">{event.name}</h2>
          <p className="mt-2 text-sm text-white/70">
            {formatDate(event.date)}
            {event.startTime && ` · ${formatTime(event.startTime)} h`}
          </p>
          <p className="text-sm text-white/70">{[event.venue, event.city].filter(Boolean).join(", ")}</p>

          <div className="my-5 border-t border-white/15" />
          {lines.length === 0 ? (
            <p className="text-white/65">Aún no has elegido entradas.</p>
          ) : (
            <ul className="space-y-2">
              {lines.map((l) => (
                <li key={l.name} className="flex justify-between gap-3">
                  <span>
                    {l.qty} × {l.name}
                  </span>
                  <span>{formatCLP(l.subtotal)}</span>
                </li>
              ))}
            </ul>
          )}
          {promo && lines.length > 0 && (
            <div className="mt-4 flex justify-between text-sm text-white/80">
              <span>Descuento {promo.code} ({promo.discountPercent}%)</span>
              <span className="text-rosa">−{formatCLP(discount)}</span>
            </div>
          )}
          <div className="mt-5 flex items-end justify-between border-t border-white/15 pt-4">
            <span className="text-white/70">Total</span>
            <span className="font-display text-4xl">{formatCLP(payable)}</span>
          </div>
        </div>
      </aside>
    </div>
  );
}
