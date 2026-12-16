export const FALLBACK_IMAGES = [
  "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=1400&q=80",
  "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=1400&q=80",
  "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=1400&q=80",
];

/** Imagen del evento o una de respaldo si la API trae una URL de ejemplo. */
export function eventImage(event, index = 0) {
  const url = event?.imageUrl;
  if (url && /^https?:\/\//.test(url) && !url.includes("images.example.com")) {
    return url;
  }
  return fallbackImage(event, index);
}

export function fallbackImage(event, index = 0) {
  const n = FALLBACK_IMAGES.length;
  const seed = Number.isFinite(Number(event?.id)) ? Number(event.id) : index;
  return FALLBACK_IMAGES[((seed % n) + n) % n];
}

export function parseDate(value) {
  if (!value) return null;
  const d = new Date(`${String(value).slice(0, 10)}T12:00:00`);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function formatDate(value, { weekday = false } = {}) {
  const d = parseDate(value);
  if (!d) return "Fecha por confirmar";
  return d.toLocaleDateString("es-CL", {
    ...(weekday ? { weekday: "long" } : {}),
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function dateParts(value) {
  const d = parseDate(value);
  if (!d) return { day: "–", month: "" };
  return {
    day: String(d.getDate()),
    month: d.toLocaleDateString("es-CL", { month: "short" }).replace(".", ""),
  };
}

export function formatTime(value) {
  return value ? String(value).slice(0, 5) : "";
}

export function formatCLP(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return "–";
  return new Intl.NumberFormat("es-CL", {
    style: "currency",
    currency: "CLP",
    maximumFractionDigits: 0,
  }).format(n);
}

export const STATUS_LABEL = {
  published: "Publicado",
  draft: "Borrador",
  soldout: "Agotado",
  cancelled: "Cancelado",
};

export function todayISO() {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

/** Eventos que el público puede ver: publicados o agotados. */
export const isPublic = (e) => e.status === "published" || e.status === "soldout";

export const byDate = (a, b) =>
  String(a.date).localeCompare(String(b.date)) ||
  String(a.startTime).localeCompare(String(b.startTime));

/** Precio mínimo: usa minPrice de la API o lo calcula desde los tipos de entrada. */
export function minPriceOf(event) {
  if (Number.isFinite(Number(event?.minPrice)) && event?.minPrice !== null) {
    return Number(event.minPrice);
  }
  const prices = (event?.ticketTypes || [])
    .map((t) => Number(t.price))
    .filter(Number.isFinite);
  return prices.length ? Math.min(...prices) : null;
}

export function priceLabel(event) {
  if (event?.status === "soldout") return "Entradas agotadas";
  const p = minPriceOf(event);
  return p === null ? "Precio por confirmar" : `Desde ${formatCLP(p)}`;
}

/** Texto sin tildes ni mayúsculas, para búsquedas. */
export const norm = (s) =>
  String(s ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();
