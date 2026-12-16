import { request } from "./api";
import { ENDPOINTS } from "./endpoints";

/**
 * Promociones, según la documentación OpenAPI entregada:
 *  GET /promotions (público: solo activas y vigentes hoy; con token de admin: todas)
 *  POST /promotions, PUT|PATCH /promotions/{id}, DELETE /promotions/{id} (admin)
 * Campos: name, description, code (3–30, se guarda en mayúsculas), discountPercent (1–100),
 * validFrom, validTo (YYYY-MM-DD), active.
 * Error documentado al crear/editar: 409 duplicate_code.
 */
export function normalizePromotion(p) {
  return {
    id: p?.id,
    name: p?.name ?? "Promoción sin nombre",
    description: p?.description ?? "",
    code: p?.code ?? "",
    discountPercent: Number(p?.discountPercent),
    validFrom: String(p?.validFrom ?? "").slice(0, 10),
    validTo: String(p?.validTo ?? "").slice(0, 10),
    active: p?.active === undefined || p?.active === null ? null : Boolean(p.active),
  };
}

/** Lista: sin token devuelve solo las vigentes; con token, todas. */
export async function listPromotions(token) {
  const res = await request(ENDPOINTS.promotions, token ? { token } : {});
  return (res?.data ?? []).map(normalizePromotion);
}

export const createPromotion = (token, v) =>
  request(ENDPOINTS.promotions, {
    method: "POST",
    token,
    body: {
      name: v.name.trim(),
      ...(v.description.trim() ? { description: v.description.trim() } : {}),
      code: v.code.trim().toUpperCase(),
      discountPercent: Number(v.discountPercent),
      validFrom: v.validFrom,
      validTo: v.validTo,
      active: v.active,
    },
  });

/** Edición parcial: solo se envían los campos que cambiaron. */
export function updatePromotion(token, original, v) {
  const next = {
    name: v.name.trim(),
    description: v.description.trim(),
    code: v.code.trim().toUpperCase(),
    discountPercent: Number(v.discountPercent),
    validFrom: v.validFrom,
    validTo: v.validTo,
    active: v.active,
  };
  const body = {};
  for (const k of Object.keys(next)) {
    const before = k === "code" ? String(original.code).toUpperCase() : original[k];
    if (next[k] !== before && !(k === "active" && original.active === null && next[k] === true)) body[k] = next[k];
  }
  if (!Object.keys(body).length) return Promise.resolve(null); // nada que guardar
  return request(`${ENDPOINTS.promotions}/${original.id}`, { method: "PATCH", token, body });
}

export const deletePromotion = (token, id) =>
  request(`${ENDPOINTS.promotions}/${id}`, { method: "DELETE", token });

/** Estado legible según las fechas (el servidor no lo informa). */
export function promotionStatus(p, today) {
  if (p.active === false) return { label: "Inactiva", tone: "off" };
  if (p.validTo && p.validTo < today) return { label: "Vencida", tone: "off" };
  if (p.validFrom && p.validFrom > today) return { label: "Programada", tone: "soon" };
  return { label: "Vigente", tone: "on" };
}
