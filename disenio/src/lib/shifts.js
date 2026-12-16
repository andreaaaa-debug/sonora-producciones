import { request } from "./api";
import { ENDPOINTS } from "./endpoints";

/**
 * Planificación de turnos (funcionalidad optativa C), según la documentación de g4.
 *
 *  Shift { id, eventId, date, startTime, endTime, role, required, filled, understaffed, assignments[] }
 *  Asignar: POST /shifts/{id}/assignments  { staffId }  [?force=true]
 *    409 assignment_conflict → error.details.conflicts[] (turnos que se superponen)
 *    409 already_assigned    → la persona ya estaba en ese turno
 *    201 → data.warnings[] con los conflictos ignorados al forzar
 *  Quitar: DELETE /shifts/{id}/assignments/{staffId}
 */
const pick = (o, keys) => {
  for (const k of keys) if (o?.[k] !== undefined && o[k] !== null) return o[k];
  return null;
};

export function normalizeWorker(w) {
  return {
    id: pick(w, ["id", "staffId"]),
    name: pick(w, ["name", "fullName"]) ?? "Sin nombre",
    role: pick(w, ["role"]) ?? "",
    email: pick(w, ["email"]) ?? "",
    phone: pick(w, ["phone"]) ?? "",
  };
}

export function normalizeAssignment(a) {
  // La documentación no muestra la forma de cada persona dentro de `assignments`.
  // Se aceptan las variantes probables: objeto anidado (staff / worker / user / person)
  // o los datos del personal "aplanados" en la propia asignación.
  const nested = a?.staff ?? a?.worker ?? a?.user ?? a?.person ?? null;
  const flat = !nested && !a?.staffId && (a?.name || a?.fullName || a?.email);
  const src = nested ?? a ?? {};
  return {
    id: pick(a, ["assignmentId", "id"]),
    shiftId: pick(a, ["shiftId"]),
    // Si vienen aplanados y no hay staffId, `id` es el del trabajador.
    staffId: pick(a, ["staffId", "workerId"]) ?? nested?.id ?? (flat ? a.id : null),
    name: pick(src, ["name", "fullName"]) ?? pick(a, ["staffName", "workerName"]),
    role: pick(src, ["role"]) ?? "",
    hasConflict: Boolean(a?.hasConflict ?? nested?.hasConflict),
    warnings: Array.isArray(a?.warnings) ? a.warnings : [],
  };
}

export function normalizeShift(s) {
  const assignments = (s?.assignments ?? []).map(normalizeAssignment);
  const required = Number(pick(s, ["required"]) ?? 1) || 1;
  const filled = Number(pick(s, ["filled"]) ?? assignments.length);
  return {
    id: pick(s, ["id", "shiftId"]),
    eventId: pick(s, ["eventId"]),
    date: String(pick(s, ["date"]) ?? "").slice(0, 10),
    startTime: String(pick(s, ["startTime"]) ?? "").slice(0, 5),
    endTime: String(pick(s, ["endTime"]) ?? "").slice(0, 5),
    role: pick(s, ["role"]) ?? "Turno",
    required,
    filled,
    understaffed: pick(s, ["understaffed"]) ?? filled < required,
    assignments,
  };
}

function normalizeConflict(c) {
  return {
    shiftId: pick(c, ["shiftId", "id"]),
    eventId: pick(c, ["eventId"]),
    eventName: pick(c, ["eventName"]) ?? "otro evento",
    date: String(pick(c, ["date"]) ?? "").slice(0, 10),
    startTime: String(pick(c, ["startTime"]) ?? "").slice(0, 5),
    endTime: String(pick(c, ["endTime"]) ?? "").slice(0, 5),
    role: pick(c, ["role"]) ?? "",
  };
}

/** Conflictos de un 409 `assignment_conflict` (details.conflicts). */
export function conflictsFromError(err) {
  const d = err?.details;
  const list = Array.isArray(d) ? d : Array.isArray(d?.conflicts) ? d.conflicts : [];
  return list.filter((c) => c && typeof c === "object").map(normalizeConflict);
}

export const isAssignmentConflict = (err) =>
  err?.status === 409 && (err.code === "assignment_conflict" || conflictsFromError(err).length > 0);
export const isAlreadyAssigned = (err) => err?.status === 409 && err.code === "already_assigned";

/* ---------- Horarios (solo para mostrar horas por persona) ---------- */

const toMin = (t) => {
  const m = /^(\d{1,2}):(\d{2})/.exec(String(t ?? ""));
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
};

export function hoursOf(shift) {
  const a = toMin(shift.startTime);
  const b = toMin(shift.endTime);
  return a === null || b === null || b <= a ? 0 : (b - a) / 60;
}

/* ---------- Operaciones ---------- */

/** Personal (todos) y turnos del evento. */
export async function loadPlanning(token, event) {
  const [staff, shifts] = await Promise.all([
    request(ENDPOINTS.staff, { token }),
    request(ENDPOINTS.shiftsOfEvent(event.id), { token }),
  ]);
  return {
    staff: (staff?.data ?? []).map(normalizeWorker),
    shifts: (shifts?.data ?? []).map(normalizeShift),
  };
}

/** Asigna una persona. Con superposición y sin `force`, lanza ApiError 409 assignment_conflict. */
export async function assignStaff(token, shift, staffId, { force = false } = {}) {
  const path = `${ENDPOINTS.assignments(shift.id)}${force ? "?force=true" : ""}`;
  const res = await request(path, { method: "POST", token, body: { staffId } });
  const warnings = Array.isArray(res?.data?.warnings) ? res.data.warnings.map(normalizeConflict) : [];
  return { warnings };
}

export async function removeAssignment(token, shift, assignment) {
  await request(ENDPOINTS.assignment(shift.id, assignment.staffId), { method: "DELETE", token });
}

export async function createShift(token, event, v) {
  const body = {
    date: v.date,
    startTime: v.startTime,
    endTime: v.endTime,
    role: v.role.trim(),
    required: Number(v.required),
  };
  await request(ENDPOINTS.shiftsOfEvent(event.id), { method: "POST", token, body });
}

export async function deleteShift(token, shift) {
  await request(ENDPOINTS.shift(shift.id), { method: "DELETE", token });
}

export async function createStaff(token, v) {
  const body = { name: v.name.trim(), role: v.role.trim() };
  if (v.email.trim()) body.email = v.email.trim();
  if (v.phone.trim()) body.phone = v.phone.trim();
  const res = await request(ENDPOINTS.staff, { method: "POST", token, body });
  return normalizeWorker(res?.data ?? {});
}

/** GET /features. Devuelve null si no se pudo consultar. */
export async function getFeatures() {
  try {
    const res = await request(ENDPOINTS.features, { revalidate: 0 });
    return res?.data ?? null;
  } catch {
    return null;
  }
}
