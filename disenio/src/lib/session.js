"use client";

import { useMemo, useSyncExternalStore } from "react";

/**
 * Almacenes de sesión sobre localStorage / sessionStorage, observables con
 * useSyncExternalStore para evitar desajustes de hidratación.
 *
 * - Cliente: token + usuario en localStorage (sobrevive al cierre).
 * - Administración: token en sessionStorage (clave histórica "adminToken").
 * - Compra: último resultado de la simulación, en sessionStorage.
 */
function createStore(getStorage, key) {
  const listeners = new Set();
  const emit = () => listeners.forEach((l) => l());

  const store = {
    subscribe(cb) {
      listeners.add(cb);
      window.addEventListener("storage", cb);
      return () => {
        listeners.delete(cb);
        window.removeEventListener("storage", cb);
      };
    },
    read() {
      try {
        return getStorage().getItem(key);
      } catch {
        return null;
      }
    },
    write(value) {
      try {
        getStorage().setItem(key, value);
      } catch {}
      emit();
    },
    clear() {
      try {
        getStorage().removeItem(key);
      } catch {}
      emit();
    },
    useRaw() {
      return useSyncExternalStore(store.subscribe, store.read, () => null);
    },
  };
  return store;
}

const local = () => window.localStorage;
const session = () => window.sessionStorage;

const customerToken = createStore(local, "sonora.token");
const customerUser = createStore(local, "sonora.user");
const adminToken = createStore(session, "adminToken");
const orderStore = createStore(session, "sonora.order");

const parse = (raw) => {
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

/* Cliente */
export function useCustomer() {
  const raw = customerUser.useRaw();
  const token = customerToken.useRaw();
  return useMemo(() => {
    const user = parse(raw);
    return token && user ? { token, user } : null;
  }, [raw, token]);
}
export const setCustomerSession = (token, user) => {
  customerToken.write(token);
  customerUser.write(JSON.stringify(user));
};
export const clearCustomerSession = () => {
  customerToken.clear();
  customerUser.clear();
};
export const readCustomerToken = () => customerToken.read();

/* Administración */
export const useAdminToken = () => adminToken.useRaw();
export const readAdminToken = () => adminToken.read();
export const setAdminToken = (t) => adminToken.write(t);
export const clearAdminToken = () => adminToken.clear();

/* Resultado de la compra simulada */
export function useOrder() {
  const raw = orderStore.useRaw();
  return useMemo(() => parse(raw), [raw]);
}
export const saveOrder = (order) => orderStore.write(JSON.stringify(order));

/*
 * Avisos entre pantallas ("Evento creado", "Cuenta creada"). Se guardan con
 * una marca de tiempo y caducan solos: leerlos NO los borra, así que no se
 * pierden si el componente se monta dos veces (modo estricto de React).
 */
const NOTICE_TTL_MS = 10000;

function createNotice(key) {
  const store = createStore(session, key);
  const snapshot = () => {
    const parsed = parse(store.read());
    return parsed && Date.now() - parsed.t < NOTICE_TTL_MS ? parsed.m : null;
  };
  return {
    set: (message) => store.write(JSON.stringify({ m: message, t: Date.now() })),
    read: snapshot,
    clear: store.clear,
    use: () => useSyncExternalStore(store.subscribe, snapshot, () => null),
  };
}

const adminNotice = createNotice("sonora.notice.admin");
const authNotice = createNotice("sonora.notice.auth");

export const setFlash = adminNotice.set; // aviso del panel (crear/editar evento)
export const takeFlash = adminNotice.read;
export const setAuthNotice = authNotice.set; // aviso del login tras registrarse
export const clearAuthNotice = authNotice.clear;
export const useAuthNotice = authNotice.use;

/** true solo después de hidratar en el navegador (evita parpadeos y desajustes). */
export function useHydrated() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
}
