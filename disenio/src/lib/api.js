/**
 * Cliente HTTP base. Toda la comunicación con el backend pasa por aquí.
 * La URL se configura con NEXT_PUBLIC_API_URL (ver .env.example).
 */
export const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ||
  "https://sonora-producciones-backend-g4.onrender.com/api"
).replace(/\/$/, "");

export class ApiError extends Error {
  constructor(code, message, status, details) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

const MENSAJES_POR_ESTADO = {
  400: "Los datos enviados no son válidos.",
  401: "Tu sesión no es válida o expiró. Vuelve a iniciar sesión.",
  403: "No tienes permiso para realizar esta acción.",
  404: "No se encontró lo que buscabas.",
  409: "La operación entra en conflicto con datos existentes.",
  422: "Los datos enviados no son válidos.",
  500: "El servidor tuvo un problema. Inténtalo de nuevo en unos minutos.",
};

/**
 * @param {string} path Ruta relativa, por ejemplo "/events".
 * @param {{method?: string, body?: unknown, token?: string, revalidate?: number, signal?: AbortSignal}} options
 * @returns {Promise<any>} Cuerpo completo de la respuesta ({ data, meta? }) o null si es 204.
 */
export async function request(path, options = {}) {
  const { method = "GET", body, token, revalidate = 60, signal } = options;

  const init = {
    method,
    signal,
    headers: {
      Accept: "application/json",
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  };

  if (body !== undefined) init.body = JSON.stringify(body);

  // En el servidor se cachea un minuto las lecturas públicas; en el navegador
  // siempre se pide el dato fresco.
  if (typeof window === "undefined") {
    if (method === "GET" && !token) init.next = { revalidate };
    else init.cache = "no-store";
  } else {
    init.cache = "no-store";
  }

  let res;
  try {
    res = await fetch(`${API_URL}${path}`, init);
  } catch (err) {
    if (err?.name === "AbortError") throw err;
    throw new ApiError(
      "network_error",
      "No se pudo conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.",
      0
    );
  }

  if (res.status === 204) return null;

  let payload = null;
  try {
    payload = await res.json();
  } catch {
    payload = null;
  }

  if (!res.ok) {
    throw new ApiError(
      payload?.error?.code || "http_error",
      payload?.error?.message ||
        MENSAJES_POR_ESTADO[res.status] ||
        "Ocurrió un error inesperado.",
      res.status,
      payload?.error?.details
    );
  }

  return payload;
}

/** Convierte los details de un error de la API en una lista de textos legibles. */
export function detallesDeError(error) {
  const d = error?.details;
  if (!d) return [];
  const lista = Array.isArray(d) ? d : typeof d === "object" ? Object.values(d) : [d];
  return lista
    .flat()
    .map((x) =>
      typeof x === "string" ? x : x?.message || x?.msg || JSON.stringify(x)
    )
    .filter(Boolean)
    .slice(0, 6);
}
