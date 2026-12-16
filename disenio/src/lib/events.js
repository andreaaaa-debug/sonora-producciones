import { ApiError, request } from "./api";

const qs = (params) => {
  const clean = Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== "")
  );
  const s = new URLSearchParams(clean).toString();
  return s ? `?${s}` : "";
};

/** Una página de eventos: { data, meta }. */
export const listEvents = (params = {}, options = {}) =>
  request(`/events${qs(params)}`, options);

/**
 * Todos los eventos, recorriendo las páginas que informe `meta`.
 * Si el servidor rechaza el parámetro `limit`, reintenta sin él.
 */
export async function listAllEvents({ token, ...params } = {}) {
  const options = token ? { token } : {};
  let limit = 50;
  let page = 1;
  let totalPages = 1;
  const all = [];

  do {
    let res;
    try {
      res = await listEvents({ sort: "date", ...params, limit, page }, options);
    } catch (err) {
      if (err instanceof ApiError && [400, 422].includes(err.status) && limit) {
        limit = undefined;
        res = await listEvents({ sort: "date", ...params, page }, options);
      } else {
        throw err;
      }
    }
    all.push(...(res?.data ?? []));
    totalPages = res?.meta?.totalPages ?? 1;
    page += 1;
  } while (page <= totalPages && page <= 20);

  return all;
}

export async function getEvent(id, options = {}) {
  const res = await request(`/events/${id}`, options);
  return res?.data ?? null;
}

export const createEvent = (token, payload) =>
  request("/events", { method: "POST", body: payload, token });

export const updateEvent = (token, id, payload) =>
  request(`/events/${id}`, { method: "PUT", body: payload, token });

export const deleteEvent = (token, id) =>
  request(`/events/${id}`, { method: "DELETE", token });
