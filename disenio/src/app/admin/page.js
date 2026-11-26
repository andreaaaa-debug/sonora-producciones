"use client";

import { useState } from "react";
import Link from "next/link";

export default function AdminPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  async function iniciarSesion(e) {
    e.preventDefault();
    setError("");
    setCargando(true);

    try {
      const respuesta = await fetch(
        "https://sonora-producciones-backend.onrender.com/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ username, password }),
        }
      );

      const resultado = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(
          resultado.error?.message || "Usuario o contraseña incorrectos."
        );
      }

      if (!resultado.data?.token) {
        throw new Error("No se recibió el token de administrador.");
      }

      sessionStorage.setItem("adminToken", resultado.data.token);
      window.location.href = "/admin/eventos";
    } catch (err) {
      setError(err.message || "No se pudo iniciar sesión.");
    } finally {
      setCargando(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
      <section className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg">
        <div className="flex justify-center">
          <Link href="/" className="inline-flex items-center justify-center">
            <img
              src="/logosonora.png"
              alt="Sonora Producciones"
              className="h-16 w-auto object-contain"
            />
          </Link>
        </div>

        <p className="mt-3 text-center text-gray-500">
          Panel de administración
        </p>

        <h2 className="mt-8 text-xl font-semibold text-gray-900">
          Iniciar sesión
        </h2>

        <form onSubmit={iniciarSesion} className="mt-6 space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Usuario
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-600"
              placeholder="Ingresa tu usuario"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Contraseña
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-600"
              placeholder="Ingresa tu contraseña"
            />
          </div>

          {error && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={cargando}
            className="w-full rounded-lg bg-blue-600 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {cargando ? "Ingresando..." : "Ingresar"}
          </button>
        </form>

        <Link
          href="/"
          className="mt-6 block text-center text-sm text-gray-500 hover:text-blue-600"
        >
          Volver al sitio web
        </Link>
      </section>
    </main>
  );
}
