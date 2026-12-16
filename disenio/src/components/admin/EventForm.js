"use client";

import { useState } from "react";
import Link from "next/link";
import { Alert, Field, Icon, Spinner } from "@/components/ui";
import { todayISO } from "@/lib/format";

const STATUS_OPTIONS = [
  { value: "draft", label: "Borrador (no visible al público)" },
  { value: "published", label: "Publicado" },
  { value: "soldout", label: "Agotado" },
  { value: "cancelled", label: "Cancelado" },
];

const emptyTicket = () => ({ name: "", price: "", capacity: "" });

export function toFormValues(event) {
  if (!event) {
    return {
      name: "",
      description: "",
      date: "",
      startTime: "",
      venue: "",
      city: "",
      imageUrl: "",
      status: "draft",
      featured: false,
      ticketTypes: [{ name: "General", price: "", capacity: "" }],
    };
  }
  return {
    name: event.name ?? "",
    description: event.description ?? "",
    date: String(event.date ?? "").slice(0, 10),
    startTime: String(event.startTime ?? "").slice(0, 5),
    venue: event.venue ?? "",
    city: event.city ?? "",
    imageUrl: event.imageUrl ?? "",
    status: event.status ?? "draft",
    featured: Boolean(event.featured),
    ticketTypes: (event.ticketTypes?.length ? event.ticketTypes : [emptyTicket()]).map((t) => ({
      name: t.name ?? "",
      price: t.price ?? "",
      capacity: t.capacity ?? "",
      sold: t.sold ?? 0,
    })),
  };
}

export function validateEvent(v, { isNew }) {
  const e = {};
  if (v.name.trim().length < 3) e.name = "El nombre debe tener al menos 3 caracteres.";
  if (v.description.trim().length < 10) e.description = "Describe el evento en al menos 10 caracteres.";

  if (!/^\d{4}-\d{2}-\d{2}$/.test(v.date) || Number.isNaN(Date.parse(v.date))) {
    e.date = "Elige una fecha válida.";
  } else if (isNew && v.date < todayISO()) {
    e.date = "La fecha no puede ser anterior a hoy.";
  }
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(v.startTime)) e.startTime = "Indica la hora de inicio (formato 24 h).";
  if (!v.venue.trim()) e.venue = "Indica el recinto o lugar.";
  if (!v.city.trim()) e.city = "Indica la ciudad.";
  if (v.imageUrl.trim() && !/^https?:\/\/\S+\.\S+/i.test(v.imageUrl.trim())) {
    e.imageUrl = "Debe ser un enlace que empiece con http:// o https://.";
  }

  const tickets = v.ticketTypes.map((t) => {
    const te = {};
    if (!t.name.trim()) te.name = "Ponle un nombre a la entrada.";
    const price = Number(t.price);
    if (t.price === "" || !Number.isFinite(price) || price < 0 || !Number.isInteger(price)) {
      te.price = "Precio en pesos, número entero desde 0.";
    }
    const cap = Number(t.capacity);
    if (t.capacity === "" || !Number.isInteger(cap) || cap < 1) {
      te.capacity = "Capacidad: entero desde 1.";
    } else if (Number(t.sold) > cap) {
      te.capacity = `Ya se vendieron ${t.sold}; la capacidad no puede ser menor.`;
    }
    return te;
  });
  if (tickets.some((t) => Object.keys(t).length)) e.tickets = tickets;

  const names = v.ticketTypes.map((t) => t.name.trim().toLowerCase()).filter(Boolean);
  if (new Set(names).size !== names.length) e.ticketsGeneral = "Los nombres de las entradas no pueden repetirse.";
  return e;
}

export function toPayload(v) {
  const payload = {
    name: v.name.trim(),
    description: v.description.trim(),
    date: v.date,
    startTime: v.startTime,
    venue: v.venue.trim(),
    city: v.city.trim(),
    status: v.status,
    featured: v.featured,
    ticketTypes: v.ticketTypes.map((t) => ({
      name: t.name.trim(),
      price: Number(t.price),
      capacity: Number(t.capacity),
    })),
  };
  if (v.imageUrl.trim()) payload.imageUrl = v.imageUrl.trim();
  return payload;
}

/**
 * Formulario compartido por "Nuevo evento" y "Editar evento".
 * `onSubmit(payload)` debe lanzar un error si la operación falla.
 */
export default function EventForm({ initial, isNew, submitLabel, onSubmit, serverError, serverDetails = [] }) {
  const [v, setV] = useState(() => toFormValues(initial));
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);

  function update(patch) {
    const next = { ...v, ...patch };
    setV(next);
    if (submitted) setErrors(validateEvent(next, { isNew }));
  }
  function updateTicket(i, patch) {
    update({ ticketTypes: v.ticketTypes.map((t, k) => (k === i ? { ...t, ...patch } : t)) });
  }

  async function submit(e) {
    e.preventDefault();
    setSubmitted(true);
    const errs = validateEvent(v, { isNew });
    setErrors(errs);
    if (Object.keys(errs).length) {
      requestAnimationFrame(() => document.querySelector('[aria-invalid="true"]')?.focus());
      return;
    }
    setBusy(true);
    try {
      await onSubmit(toPayload(v));
    } finally {
      setBusy(false);
    }
  }

  const a = (k) => ({
    "aria-invalid": Boolean(errors[k]),
    "aria-describedby": errors[k] ? `${k}-error` : undefined,
  });

  return (
    <form onSubmit={submit} noValidate className="space-y-8">
      {serverError && (
        <Alert tone="error" title="No se guardó el evento">
          {serverError}
          {serverDetails.length > 0 && (
            <ul className="mt-1 list-disc pl-5">
              {serverDetails.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          )}
        </Alert>
      )}
      {submitted && Object.keys(errors).length > 0 && (
        <Alert tone="error">Revisa los campos marcados antes de guardar.</Alert>
      )}

      <fieldset className="grid gap-5 rounded-3xl border border-ink/10 bg-white p-6 sm:grid-cols-2">
        <legend className="float-left mb-4 w-full font-display text-3xl">Información general</legend>

        <Field id="name" label="Nombre del evento" required error={errors.name} className="sm:col-span-2">
          <input id="name" className="input" value={v.name} onChange={(e) => update({ name: e.target.value })} {...a("name")} />
        </Field>

        <Field id="description" label="Descripción" required error={errors.description} className="sm:col-span-2">
          <textarea id="description" className="input" value={v.description} onChange={(e) => update({ description: e.target.value })} {...a("description")} />
        </Field>

        <Field id="date" label="Fecha" required error={errors.date}>
          <input id="date" type="date" className="input" value={v.date} onChange={(e) => update({ date: e.target.value })} {...a("date")} />
        </Field>
        <Field id="startTime" label="Hora de inicio" required error={errors.startTime}>
          <input id="startTime" type="time" className="input" value={v.startTime} onChange={(e) => update({ startTime: e.target.value })} {...a("startTime")} />
        </Field>

        <Field id="venue" label="Recinto" required error={errors.venue}>
          <input id="venue" className="input" value={v.venue} onChange={(e) => update({ venue: e.target.value })} {...a("venue")} />
        </Field>
        <Field id="city" label="Ciudad" required error={errors.city}>
          <input id="city" className="input" value={v.city} onChange={(e) => update({ city: e.target.value })} {...a("city")} />
        </Field>

        <Field id="imageUrl" label="Imagen (enlace)" hint="Opcional. Si la dejas vacía, el sitio usa una imagen de respaldo." error={errors.imageUrl} className="sm:col-span-2">
          <input id="imageUrl" type="url" inputMode="url" placeholder="https://…" className="input" value={v.imageUrl} onChange={(e) => update({ imageUrl: e.target.value })} {...a("imageUrl")} />
        </Field>

        <Field id="status" label="Estado" required>
          <select id="status" className="input" value={v.status} onChange={(e) => update({ status: e.target.value })}>
            {STATUS_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </Field>
        <div className="flex items-end pb-2">
          <label className="flex cursor-pointer items-center gap-3">
            <input type="checkbox" checked={v.featured} onChange={(e) => update({ featured: e.target.checked })} className="size-5 accent-azul" />
            <span className="font-semibold">Destacar en la portada</span>
          </label>
        </div>
      </fieldset>

      <fieldset className="rounded-3xl border border-ink/10 bg-white p-6">
        <legend className="float-left mb-4 w-full font-display text-3xl">Tipos de entrada</legend>
        {errors.ticketsGeneral && (
          <Alert tone="error" className="mb-4">
            {errors.ticketsGeneral}
          </Alert>
        )}

        <ul className="space-y-4">
          {v.ticketTypes.map((t, i) => {
            const te = errors.tickets?.[i] || {};
            return (
              <li key={i} className="grid gap-4 rounded-2xl bg-ink/[0.04] p-4 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_auto] sm:items-start">
                <Field id={`t-name-${i}`} label="Nombre" required error={te.name}>
                  <input
                    id={`t-name-${i}`}
                    className="input"
                    placeholder="General, VIP…"
                    value={t.name}
                    onChange={(e) => updateTicket(i, { name: e.target.value })}
                    aria-invalid={Boolean(te.name)}
                    aria-describedby={te.name ? `t-name-${i}-error` : undefined}
                  />
                </Field>
                <Field id={`t-price-${i}`} label="Precio (CLP)" required error={te.price}>
                  <input
                    id={`t-price-${i}`}
                    type="number"
                    min="0"
                    step="1"
                    inputMode="numeric"
                    className="input"
                    value={t.price}
                    onChange={(e) => updateTicket(i, { price: e.target.value })}
                    aria-invalid={Boolean(te.price)}
                    aria-describedby={te.price ? `t-price-${i}-error` : undefined}
                  />
                </Field>
                <Field id={`t-cap-${i}`} label="Capacidad" required error={te.capacity}>
                  <input
                    id={`t-cap-${i}`}
                    type="number"
                    min="1"
                    step="1"
                    inputMode="numeric"
                    className="input"
                    value={t.capacity}
                    onChange={(e) => updateTicket(i, { capacity: e.target.value })}
                    aria-invalid={Boolean(te.capacity)}
                    aria-describedby={te.capacity ? `t-cap-${i}-error` : undefined}
                  />
                </Field>
                <button
                  type="button"
                  onClick={() => update({ ticketTypes: v.ticketTypes.filter((_, k) => k !== i) })}
                  disabled={v.ticketTypes.length === 1}
                  className="btn btn-ghost size-11 !min-h-0 self-end !p-0"
                  aria-label={`Quitar entrada ${t.name || i + 1}`}
                  title={v.ticketTypes.length === 1 ? "Debe quedar al menos un tipo de entrada" : "Quitar"}
                >
                  <Icon name="trash" />
                </button>
              </li>
            );
          })}
        </ul>

        <button type="button" onClick={() => update({ ticketTypes: [...v.ticketTypes, emptyTicket()] })} className="btn btn-outline mt-4">
          <Icon name="plus" className="size-5" />
          Agregar tipo de entrada
        </button>
      </fieldset>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Link href="/admin/eventos" className="btn btn-lg btn-outline">
          Cancelar
        </Link>
        <button type="submit" disabled={busy} className="btn btn-lg btn-azul">
          {busy && <Spinner className="size-4" />}
          {busy ? "Guardando…" : submitLabel}
        </button>
      </div>
    </form>
  );
}
