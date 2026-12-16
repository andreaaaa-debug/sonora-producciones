"use client";

import { useEffect, useMemo, useState } from "react";
import Modal from "@/components/Modal";
import { useAdmin } from "@/components/admin/useAdmin";
import { Alert, EmptyState, ErrorState, Field, Icon, LoadingBlock, Spinner } from "@/components/ui";
import ConfirmDialog from "@/components/ConfirmDialog";
import { listAllEvents } from "@/lib/events";
import { byDate, formatDate } from "@/lib/format";
import {
  assignStaff,
  conflictsFromError,
  createShift,
  createStaff,
  deleteShift,
  getFeatures,
  hoursOf,
  isAlreadyAssigned,
  isAssignmentConflict,
  loadPlanning,
  removeAssignment,
} from "@/lib/shifts";
import { useAsync } from "@/lib/useAsync";

const fmtConflict = (c) => `${c.role || "Turno"} ${c.startTime}–${c.endTime}${c.eventName ? ` (${c.eventName})` : ""}`;

export default function TurnosPage() {
  const { token, handleAuthError } = useAdmin();
  const events = useAsync(() => listAllEvents({ token }), [token]);
  const features = useAsync(() => getFeatures(), []);

  useEffect(() => {
    if (events.status === "error") handleAuthError(events.error);
  }, [events.status, events.error, handleAuthError]);

  const usable = useMemo(
    () => (events.data || []).filter((e) => e.status !== "cancelled").sort(byDate),
    [events.data]
  );

  const moduleOff = features.status === "ready" && features.data && features.data.shifts === false;

  return (
    <div>
      <h1 className="text-[clamp(2.8rem,6vw,4.5rem)]">Turnos del personal</h1>
      <p className="mt-1 max-w-2xl text-ink/70">
        Elige un evento, revisa cuántas personas faltan en cada turno y asígnalas. Te avisamos si alguien queda con
        horarios superpuestos.
      </p>

      {(events.status === "loading" || features.status === "loading") && <LoadingBlock label="Cargando…" />}
      {events.status === "error" && (
        <div className="mt-6">
          <ErrorState onRetry={events.reload}>{events.error?.message}</ErrorState>
        </div>
      )}
      {events.status === "ready" && features.status !== "loading" && moduleOff && (
        <div className="mt-6">
          <EmptyState title="Módulo de turnos no activo">
            Este servidor informa que la funcionalidad de turnos está desactivada (<code className="rounded bg-ink/10 px-1.5">shifts: false</code>
            ). Revisa que la URL de la API sea la de tu grupo.
          </EmptyState>
        </div>
      )}
      {events.status === "ready" &&
        features.status !== "loading" &&
        !moduleOff &&
        (usable.length === 0 ? (
          <div className="mt-6">
            <EmptyState title="No hay eventos para planificar">Crea un evento primero para organizar sus turnos.</EmptyState>
          </div>
        ) : (
          <Planner events={usable} token={token} handleAuthError={handleAuthError} />
        ))}
    </div>
  );
}

function Planner({ events, token, handleAuthError }) {
  const [eventId, setEventId] = useState(() => String(events[0].id));
  const event = events.find((e) => String(e.id) === eventId) ?? events[0];
  const plan = useAsync(() => loadPlanning(token, event), [token, event.id]);

  const [assigning, setAssigning] = useState(null); // turno
  const [creating, setCreating] = useState(false);
  const [addingStaff, setAddingStaff] = useState(false);
  const [toDelete, setToDelete] = useState(null); // turno
  const [deleting, setDeleting] = useState(false);
  const [notice, setNotice] = useState(null);
  const [workerQ, setWorkerQ] = useState("");

  useEffect(() => {
    if (plan.status === "error") handleAuthError(plan.error);
  }, [plan.status, plan.error, handleAuthError]);

  if (plan.status === "loading") return <LoadingBlock label="Cargando personal y turnos…" />;
  if (plan.status === "error") {
    return (
      <div className="mt-6">
        <ErrorState onRetry={plan.reload}>{plan.error?.message}</ErrorState>
      </div>
    );
  }

  const { staff, shifts: rawShifts } = plan.data;
  const staffById = Object.fromEntries(staff.map((s) => [String(s.id), s]));
  const shifts = rawShifts
    .slice()
    .sort((a, b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime));

  const nameOf = (a) => a.name ?? staffById[String(a.staffId)]?.name ?? `Persona #${a.staffId}`;
  const totalRequired = shifts.reduce((n, s) => n + s.required, 0);
  const totalFilled = shifts.reduce((n, s) => n + Math.min(s.filled, s.required), 0);
  const understaffed = shifts.filter((s) => s.understaffed);
  const withConflict = shifts.filter((s) => s.assignments.some((a) => a.hasConflict));

  const needle = workerQ.trim().toLowerCase();
  const visibleStaff = staff.filter((w) => !needle || `${w.name} ${w.role}`.toLowerCase().includes(needle));

  /** Vuelve a pedir los turnos del evento sin ocultar la pantalla. */
  async function refresh() {
    const fresh = await loadPlanning(token, event);
    plan.mutate(() => fresh);
    return fresh;
  }

  async function release(shift, a) {
    try {
      await removeAssignment(token, shift, a);
      await refresh();
      setNotice({ tone: "success", text: `${nameOf(a)} ya no está en “${shift.role}”.` });
    } catch (err) {
      if (handleAuthError(err)) return;
      setNotice({ tone: "error", text: `No se pudo quitar la asignación: ${err.message}` });
    }
  }

  return (
    <div className="mt-6">
      <div className="flex flex-wrap items-end gap-4">
        <div className="min-w-0 flex-1 basis-72">
          <label htmlFor="t-event" className="mb-1.5 block text-sm font-semibold">
            Evento
          </label>
          <select
            id="t-event"
            className="input"
            value={String(event.id)}
            onChange={(e) => {
              setEventId(e.target.value);
              setNotice(null);
            }}
          >
            {events.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name} · {formatDate(e.date)}
              </option>
            ))}
          </select>
        </div>
        <button type="button" className="btn btn-azul" onClick={() => setCreating(true)}>
          <Icon name="plus" className="size-5" />
          Nuevo turno
        </button>
      </div>

      <div className="mt-4 space-y-3" aria-live="polite">
        {notice && <Alert tone={notice.tone}>{notice.text}</Alert>}
      </div>

      <section aria-label="Resumen del evento" className="mt-5 grid grid-cols-2 overflow-hidden rounded-3xl bg-ink text-white sm:grid-cols-4">
        {[
          { label: "Turnos", value: shifts.length },
          { label: "Personas cubiertas", value: `${totalFilled}/${totalRequired}` },
          { label: "Turnos con faltantes", value: understaffed.length, warn: understaffed.length > 0 },
          { label: "Con superposición", value: withConflict.length, warn: withConflict.length > 0 },
        ].map((k, i) => (
          <div key={k.label} className={`p-5 ${i % 2 === 1 ? "border-l border-white/15" : ""} ${i > 1 ? "border-t border-white/15 sm:border-t-0" : ""} ${i === 2 ? "sm:border-l" : ""}`}>
            <p className="text-sm text-white/70">{k.label}</p>
            <p className={`font-display text-5xl leading-none ${k.warn ? "text-rosa" : ""}`}>{k.value}</p>
          </div>
        ))}
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <section aria-labelledby="personal" className="rounded-3xl border border-ink/10 bg-white p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 id="personal" className="text-3xl">Personal</h2>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setAddingStaff(true)}>
              <Icon name="plus" className="size-4" />
              Nueva persona
            </button>
          </div>
          <label htmlFor="w-q" className="sr-only">Buscar persona</label>
          <input id="w-q" type="search" className="input mt-3" placeholder="Buscar por nombre o función" value={workerQ} onChange={(e) => setWorkerQ(e.target.value)} />
          {staff.length === 0 ? (
            <p className="mt-4 text-ink/65">No hay personal registrado.</p>
          ) : visibleStaff.length === 0 ? (
            <p className="mt-4 text-ink/65">Nadie coincide con la búsqueda.</p>
          ) : (
            <ul className="mt-3 divide-y divide-ink/10">
              {visibleStaff.map((w) => {
                const mine = shifts.filter((s) => s.assignments.some((a) => String(a.staffId) === String(w.id)));
                const hours = mine.reduce((n, s) => n + hoursOf(s), 0);
                const hasConflict = shifts.some((s) => s.assignments.some((a) => String(a.staffId) === String(w.id) && a.hasConflict));
                return (
                  <li key={w.id} className="flex items-center justify-between gap-3 px-1 py-3">
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{w.name}</p>
                      <p className="truncate text-sm text-ink/60">{w.role || "Sin función"}</p>
                    </div>
                    <div className="shrink-0 text-right text-sm">
                      {hasConflict && (
                        <p className="mb-0.5 flex items-center justify-end gap-1 font-semibold text-rosa">
                          <Icon name="warn" className="size-4" /> Superpuesto
                        </p>
                      )}
                      <p className="text-ink/65">
                        {mine.length} {mine.length === 1 ? "turno" : "turnos"}
                        {hours > 0 && ` · ${Math.round(hours * 10) / 10} h`}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section aria-labelledby="turnos" className="rounded-3xl border border-ink/10 bg-white p-5">
          <h2 id="turnos" className="text-3xl">Turnos de {event.name}</h2>
          {shifts.length === 0 ? (
            <p className="mt-4 text-ink/65">Este evento aún no tiene turnos. Crea el primero con “Nuevo turno”.</p>
          ) : (
            <ul className="mt-3 space-y-3">
              {shifts.map((s) => {
                const missing = Math.max(0, s.required - s.filled);
                const clash = s.assignments.some((a) => a.hasConflict);
                const full = s.filled >= s.required;
                return (
                  <li key={s.id} className={`rounded-2xl border-2 p-4 ${clash ? "border-rosa bg-rosa/5" : "border-ink/10"}`}>
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="font-display text-3xl leading-none">
                          {s.startTime} – {s.endTime}
                        </p>
                        <p className="mt-1 font-semibold">{s.role}</p>
                        {s.date && s.date !== String(event.date).slice(0, 10) && <p className="text-sm text-ink/60">{formatDate(s.date)}</p>}
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">
                          {s.filled} de {s.required} {s.required === 1 ? "persona" : "personas"}
                        </p>
                        <span className={`mt-1 inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${s.understaffed ? "bg-rosa text-ink" : "bg-azul text-white"}`}>
                          {s.understaffed ? `Faltan ${missing}` : "Completo"}
                        </span>
                      </div>
                    </div>

                    {s.assignments.length > 0 && (
                      <ul className="mt-3 flex flex-wrap gap-2" aria-label={`Personas asignadas a ${s.role}`}>
                        {s.assignments.map((a) => (
                          <li key={a.id} className={`inline-flex items-center gap-1.5 rounded-full py-1 pl-3 pr-1 text-sm font-semibold ${a.hasConflict ? "bg-rosa text-ink" : "bg-ink/[0.07]"}`}>
                            {a.hasConflict && <Icon name="warn" className="size-4" />}
                            {nameOf(a)}
                            <button
                              type="button"
                              onClick={() => release(s, a)}
                              aria-label={`Quitar a ${nameOf(a)} de ${s.role}`}
                              className="grid size-6 place-items-center rounded-full hover:bg-ink/15"
                            >
                              <Icon name="close" className="size-3.5" />
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}

                    {clash && (
                      <p className="mt-3 flex items-start gap-2 text-sm font-semibold" role="alert">
                        <Icon name="warn" className="mt-0.5 size-4 shrink-0 text-rosa" />
                        Hay personas asignadas con horarios superpuestos en este turno.
                      </p>
                    )}

                    <div className="mt-3 flex flex-wrap gap-2">
                      <button type="button" className="btn btn-outline btn-sm text-rosa" onClick={() => setToDelete(s)} aria-label={`Eliminar turno ${s.role} ${s.startTime} a ${s.endTime}`}>
                        <Icon name="trash" className="size-4" />
                        Eliminar
                      </button>
                      <button type="button" className={`btn btn-sm ${full ? "btn-outline" : "btn-azul"}`} disabled={full} onClick={() => { setAssigning(s); setNotice(null); }}>
                        <Icon name="plus" className="size-4" />
                        {full ? "Turno completo" : "Asignar persona"}
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      <AssignModal
        key={assigning ? `assign-${assigning.id}` : "assign-closed"}
        shift={assigning}
        staff={staff}
        onClose={() => setAssigning(null)}
        onAuthError={handleAuthError}
        onConfirm={async (person, force) => {
          const { warnings } = await assignStaff(token, assigning, person.id, { force });
          await refresh();
          setNotice(
            force && warnings.length
              ? { tone: "error", text: `${person.name} fue asignado/a a “${assigning.role}” con horarios superpuestos. Revisa el turno marcado.` }
              : { tone: "success", text: `${person.name} fue asignado/a a “${assigning.role}” (${assigning.startTime}–${assigning.endTime}).` }
          );
          setAssigning(null);
        }}
      />

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="¿Eliminar este turno?"
        confirmLabel="Sí, eliminar"
        tone="danger"
        busy={deleting}
        onCancel={() => setToDelete(null)}
        onConfirm={async () => {
          setDeleting(true);
          try {
            await deleteShift(token, toDelete);
            await refresh();
            setNotice({ tone: "success", text: `Turno “${toDelete.role}” eliminado.` });
          } catch (err) {
            if (!handleAuthError(err)) setNotice({ tone: "error", text: `No se pudo eliminar el turno: ${err.message}` });
          } finally {
            setDeleting(false);
            setToDelete(null);
          }
        }}
      >
        {toDelete && (
          <p>
            Se eliminará “{toDelete.role}” ({toDelete.startTime}–{toDelete.endTime}) y sus {toDelete.filled}{" "}
            {toDelete.filled === 1 ? "asignación" : "asignaciones"}. Esta acción no se puede deshacer.
          </p>
        )}
      </ConfirmDialog>

      <StaffModal
        key={addingStaff ? "staff-open" : "staff-closed"}
        open={addingStaff}
        onClose={() => setAddingStaff(false)}
        onAuthError={handleAuthError}
        onCreate={async (values) => {
          const w = await createStaff(token, values);
          await refresh();
          setAddingStaff(false);
          setNotice({ tone: "success", text: `${w.name} se agregó al personal.` });
        }}
      />

      <ShiftModal
        key={creating ? "shift-open" : "shift-closed"}
        open={creating}
        event={event}
        onClose={() => setCreating(false)}
        onAuthError={handleAuthError}
        onCreate={async (values) => {
          await createShift(token, event, values);
          await refresh();
          setCreating(false);
          setNotice({ tone: "success", text: `Turno “${values.role.trim()}” creado.` });
        }}
      />
    </div>
  );
}

function AssignModal({ shift, staff, onClose, onConfirm, onAuthError }) {
  const [personId, setPersonId] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [conflicts, setConflicts] = useState(null); // null = sin revisar; [] / [...] = respuesta 409

  const taken = new Set((shift?.assignments ?? []).map((a) => String(a.staffId)));
  const available = staff.filter((w) => !taken.has(String(w.id)));
  const chosen = available.find((w) => String(w.id) === String(personId));
  const hasConflict = conflicts !== null;

  async function confirm() {
    setBusy(true);
    setError("");
    try {
      await onConfirm(chosen, hasConflict);
    } catch (err) {
      if (onAuthError(err)) return;
      if (isAlreadyAssigned(err)) {
        setError(`${chosen.name} ya está asignado/a a este turno.`);
      } else if (isAssignmentConflict(err)) {
        // Superposición: se muestra el detalle y se permite confirmar de todos modos (force=true).
        setConflicts(conflictsFromError(err));
      } else if (err?.status === 404) {
        setError("El turno o la persona ya no existen. Actualiza la página.");
      } else {
        setError(err.message || "No se pudo completar la asignación.");
      }
      setBusy(false);
    }
  }

  return (
    <Modal open={Boolean(shift)} title="Asignar persona" onClose={busy ? undefined : onClose} size="lg">
      {shift && (
        <>
          <div className="rounded-2xl bg-ink p-4 text-white">
            <p className="font-display text-3xl leading-none">
              {shift.startTime} – {shift.endTime}
            </p>
            <p className="mt-1">{shift.role}</p>
            <p className="text-sm text-white/70">
              {shift.date && formatDate(shift.date)} · {shift.filled} de {shift.required} cubiertas
            </p>
          </div>

          <fieldset className="mt-5">
            <legend className="mb-2 font-semibold">Elige a la persona</legend>
            {available.length === 0 ? (
              <p className="text-ink/65">No queda personal disponible para este turno.</p>
            ) : (
              <ul className="max-h-60 space-y-2 overflow-y-auto pr-1">
                {available.map((w) => (
                  <li key={w.id}>
                    <label className={`flex cursor-pointer items-center gap-3 rounded-xl border-2 p-3 transition-colors ${String(personId) === String(w.id) ? "border-azul bg-azul/5" : "border-ink/10 hover:border-ink/30"}`}>
                      <input
                        type="radio"
                        name="person"
                        className="size-5 accent-azul"
                        checked={String(personId) === String(w.id)}
                        onChange={() => {
                          setPersonId(w.id);
                          setConflicts(null);
                          setError("");
                        }}
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold">{w.name}</span>
                        <span className="block text-sm text-ink/60">{w.role || "Sin función"}</span>
                      </span>
                    </label>
                  </li>
                ))}
              </ul>
            )}
          </fieldset>

          {chosen && !hasConflict && (
            <p className="mt-4 rounded-2xl border border-ink/15 p-4">
              <strong>{chosen.name}</strong> cubrirá <strong>{shift.role}</strong> de {shift.startTime} a {shift.endTime}.
            </p>
          )}

          {hasConflict && chosen && (
            <Alert tone="error" className="mt-4" title={`${chosen.name} tiene horarios superpuestos`}>
              {conflicts.length > 0 && (
                <ul className="list-disc pl-5">
                  {conflicts.map((c) => (
                    <li key={`${c.shiftId}`}>{fmtConflict(c)}</li>
                  ))}
                </ul>
              )}
              <p className="mt-1">Puedes asignarla igualmente; el turno quedará marcado como superpuesto.</p>
            </Alert>
          )}

          {error && (
            <Alert tone="error" className="mt-4">
              {error}
            </Alert>
          )}

          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button type="button" className="btn btn-outline" onClick={onClose} disabled={busy}>
              Cancelar
            </button>
            <button type="button" className={`btn ${hasConflict ? "btn-rosa" : "btn-azul"}`} disabled={!chosen || busy} onClick={confirm}>
              {busy && <Spinner className="size-4" />}
              {hasConflict ? "Asignar de todos modos" : "Confirmar asignación"}
            </button>
          </div>
        </>
      )}
    </Modal>
  );
}

function ShiftModal({ open, event, onClose, onCreate, onAuthError }) {
  const [v, setV] = useState({ role: "", date: String(event.date).slice(0, 10), startTime: "", endTime: "", required: "1" });
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const validate = (x) => {
    const e = {};
    const role = x.role.trim();
    if (!role) e.role = "Indica la función.";
    else if (role.length > 100) e.role = "Máximo 100 caracteres.";
    if (!x.date) e.date = "Elige la fecha del turno.";
    if (!x.startTime) e.startTime = "Indica la hora de inicio.";
    if (!x.endTime) e.endTime = "Indica la hora de término.";
    else if (x.startTime && x.endTime <= x.startTime) e.endTime = "Debe ser posterior al inicio.";
    const n = Number(x.required);
    if (x.required === "" || !Number.isInteger(n) || n < 1 || n > 1000) e.required = "Entero entre 1 y 1000.";
    return e;
  };
  const update = (patch) => {
    const n = { ...v, ...patch };
    setV(n);
    if (submitted) setErrors(validate(n));
  };

  async function submit(e) {
    e.preventDefault();
    setSubmitted(true);
    const errs = validate(v);
    setErrors(errs);
    setError("");
    if (Object.keys(errs).length) return;
    setBusy(true);
    try {
      await onCreate(v);
    } catch (err) {
      if (onAuthError(err)) return;
      setError(err?.status === 404 ? "El evento ya no existe." : err.message || "No se pudo crear el turno.");
      setBusy(false);
    }
  }

  const a = (k) => ({ "aria-invalid": Boolean(errors[k]), "aria-describedby": errors[k] ? `s-${k}-error` : undefined });

  return (
    <Modal open={open} title="Nuevo turno" onClose={busy ? undefined : onClose}>
      <form onSubmit={submit} noValidate className="space-y-4">
        <p className="text-ink/70">
          Evento: <strong>{event.name}</strong>
        </p>
        <Field id="s-role" label="Función" required error={errors.role}>
          <input id="s-role" className="input" maxLength={100} placeholder="Control de acceso, Sonido…" value={v.role} onChange={(e) => update({ role: e.target.value })} {...a("role")} />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field id="s-date" label="Fecha" required error={errors.date}>
            <input id="s-date" type="date" className="input" value={v.date} onChange={(e) => update({ date: e.target.value })} {...a("date")} />
          </Field>
          <Field id="s-required" label="Personas requeridas" required error={errors.required}>
            <input id="s-required" type="number" min="1" max="1000" step="1" inputMode="numeric" className="input" value={v.required} onChange={(e) => update({ required: e.target.value })} {...a("required")} />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Field id="s-startTime" label="Inicio" required error={errors.startTime}>
            <input id="s-startTime" type="time" className="input" value={v.startTime} onChange={(e) => update({ startTime: e.target.value })} {...a("startTime")} />
          </Field>
          <Field id="s-endTime" label="Término" required error={errors.endTime}>
            <input id="s-endTime" type="time" className="input" value={v.endTime} onChange={(e) => update({ endTime: e.target.value })} {...a("endTime")} />
          </Field>
        </div>
        {error && <Alert tone="error">{error}</Alert>}
        <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
          <button type="button" className="btn btn-outline" onClick={onClose} disabled={busy}>
            Cancelar
          </button>
          <button type="submit" className="btn btn-azul" disabled={busy}>
            {busy && <Spinner className="size-4" />}
            Crear turno
          </button>
        </div>
      </form>
    </Modal>
  );
}

function StaffModal({ open, onClose, onCreate, onAuthError }) {
  const [v, setV] = useState({ name: "", role: "", email: "", phone: "" });
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const validate = (x) => {
    const e = {};
    if (!x.name.trim()) e.name = "Indica el nombre completo.";
    if (!x.role.trim()) e.role = "Indica la función habitual.";
    if (x.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x.email.trim())) e.email = "Escribe un correo válido, por ejemplo nombre@correo.cl.";
    return e;
  };
  const update = (patch) => {
    const n = { ...v, ...patch };
    setV(n);
    if (submitted) setErrors(validate(n));
  };

  async function submit(ev) {
    ev.preventDefault();
    setSubmitted(true);
    const errs = validate(v);
    setErrors(errs);
    setError("");
    if (Object.keys(errs).length) return;
    setBusy(true);
    try {
      await onCreate(v);
    } catch (err) {
      if (onAuthError(err)) return;
      setError(err.message || "No se pudo guardar a la persona.");
      setBusy(false);
    }
  }

  const a = (k) => ({ "aria-invalid": Boolean(errors[k]), "aria-describedby": errors[k] ? `w-${k}-error` : undefined });

  return (
    <Modal open={open} title="Nueva persona" onClose={busy ? undefined : onClose}>
      <form onSubmit={submit} noValidate className="space-y-4">
        <Field id="w-name" label="Nombre completo" required error={errors.name}>
          <input id="w-name" className="input" maxLength={150} value={v.name} onChange={(e) => update({ name: e.target.value })} {...a("name")} />
        </Field>
        <Field id="w-role" label="Función habitual" required error={errors.role}>
          <input id="w-role" className="input" maxLength={100} placeholder="Técnico, Acceso, Seguridad…" value={v.role} onChange={(e) => update({ role: e.target.value })} {...a("role")} />
        </Field>
        <Field id="w-email" label="Correo (opcional)" error={errors.email}>
          <input id="w-email" type="email" className="input" value={v.email} onChange={(e) => update({ email: e.target.value })} {...a("email")} />
        </Field>
        <Field id="w-phone" label="Teléfono (opcional)">
          <input id="w-phone" type="tel" className="input" maxLength={40} value={v.phone} onChange={(e) => update({ phone: e.target.value })} />
        </Field>
        {error && <Alert tone="error">{error}</Alert>}
        <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
          <button type="button" className="btn btn-outline" onClick={onClose} disabled={busy}>
            Cancelar
          </button>
          <button type="submit" className="btn btn-azul" disabled={busy}>
            {busy && <Spinner className="size-4" />}
            Guardar persona
          </button>
        </div>
      </form>
    </Modal>
  );
}
