import { request } from "./api";

/** Clientes: POST /auth/register no inicia sesión. */
export const register = (name, email, password) =>
  request("/auth/register", { method: "POST", body: { name, email, password } });

/** Clientes: /auth/signin entrega el token de sesión (7 días). */
export const signin = (email, password) =>
  request("/auth/signin", { method: "POST", body: { email, password } });

export const signout = (token) =>
  request("/auth/signout", { method: "POST", token });

/** Administración: /auth/login (token distinto al de los clientes). */
export const adminLogin = (username, password) =>
  request("/auth/login", { method: "POST", body: { username, password } });
