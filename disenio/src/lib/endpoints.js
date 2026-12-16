/**
 * Rutas de la API (servidor g4). Todas confirmadas con la documentación OpenAPI
 * de g4 (personal, turnos y asignaciones) y de promociones/features.
 */
export const ENDPOINTS = {
  features: "/features",
  promotions: "/promotions",

  staff: "/staff",
  staffMember: (staffId) => `/staff/${staffId}`,
  shiftsOfEvent: (eventId) => `/events/${eventId}/shifts`,
  shift: (shiftId) => `/shifts/${shiftId}`,
  assignments: (shiftId) => `/shifts/${shiftId}/assignments`,
  assignment: (shiftId, staffId) => `/shifts/${shiftId}/assignments/${staffId}`,
};

/** true si el error indica que el endpoint no existe o no admite el método. */
export const isUnsupported = (err) => [404, 405, 501].includes(err?.status);
