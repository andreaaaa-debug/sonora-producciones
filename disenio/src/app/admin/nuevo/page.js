"use client";

import { useState } from "react";
import Link from "next/link";

const API_URL = "https://sonora-producciones-backend.onrender.com/api";

export default function NuevoEventoPage() {
  const [formulario, setFormulario] = useState({
    name: "",
    description: "",
    date: "",
    startTime: "",
    venue: "",
    city: "",
    imageUrl: "",
    status: "draft",
    featured: false,
    ticketTypes: [{ name: "General", price: "", capacity: "" }],
  });

  const [error, setError] = useState("");
  const [guardando, setGuardando] = useState(false);

  function actualizarCampo(e) {
    const { name, value, type, checked } = e.target;

    setFormulario((anterior) => ({
      ...anterior,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  function actualizarEntrada(indice, campo, valor) {
    setFormulario((anterior) => ({
      ...anterior,
      ticketTypes: anterior.ticketTypes.map((entrada, i) =>
        i === indice ? { ...entrada, [campo]: valor } : entrada
      ),
    }));
  }

  function agregarEntrada() {
    setFormulario((anterior) => ({
      ...anterior,
      ticketTypes: [
        ...anterior.ticketTypes,
        { name: "", price: "", capacity: "" },
      ],
    }));
  }

  function eliminarEntrada(indice) {
    if (formulario.ticketTypes.length === 1) return;

    setFormulario((anterior) => ({
      ...anterior,
      ticketTypes: anterior.ticketTypes.filter((_, i) => i !== indice),
    }));
  }

  async function guardarEvento(e) {
    e.preventDefault();
    setError("");

    const entradasInvalidas = formulario.ticketTypes.some(
      (entrada) =>
        !entrada.name.trim() ||
        entrada.price === "" ||
        Number(entrada.price) < 0 ||
        entrada.capacity === "" ||
        Number(entrada.capacity) < 1
    );

    if (entradasInvalidas) {
      setError("Revisa los datos de los tipos de entradas.");
      return;
    }

    setGuardando(true);

    try {
      const token = sessionStorage.getItem("adminToken");

      if (!token) {
        setError("Necesitas iniciar sesión como administrador para guardar eventos.");
        return;
      }

      const datos = {
        ...formulario,
        ticketTypes: formulario.ticketTypes.map((entrada) => ({
          name: entrada.name.trim(),
          price: Number(entrada.price),
          capacity: Number(entrada.capacity),
        })),
      };

      const respuesta = await fetch(`${API_URL}/events`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(datos),
      });

      const resultado = await respuesta.json();

      if (respuesta.status === 401) {
        setError("Tu sesión no es válida. Vuelve a iniciar sesión.");
        sessionStorage.removeItem("adminToken");
        return;
      }

      if (!respuesta.ok) {
        throw new Error(
          resultado.error?.message || "No se pudo crear el evento."
        );
      }

      alert("¡Evento creado correctamente!");
      window.location.href = "/admin/eventos";
    } catch (err) {
      setError(err.message || "Ocurrió un error al crear el evento.");
    } finally {
      setGuardando(false);
    }
  }

  const estiloInput =
    "mt-2 w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-600";

  return (
    <main className="min-h-screen bg-gray-100">
      <header className="bg-[#111827] px-6 py-5 text-white">
        <div className="mx-auto flex max-w-5xl items-center gap-6">
          <Link href="/" className="flex items-center">
            <img
              src="/logosonora.png"
              alt="Sonora Producciones"
              className="h-14 w-auto object-contain"
            />
          </Link>

          <div>
            <h1 className="text-2xl font-bold">Panel de administración</h1>
            <p className="text-sm text-gray-300">
              Gestión de eventos
            </p>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-5xl px-6 py-10">
        <Link
          href="/admin/eventos"
          className="text-sm font-semibold text-blue-600 hover:underline"
        >
          ← Volver a eventos
        </Link>

        <div className="mt-6 rounded-2xl bg-white p-6 shadow-sm md:p-8">
          <h2 className="text-2xl font-bold text-gray-900">
            Crear nuevo evento
          </h2>
          <p className="mt-2 text-gray-500">
            Completa la información para registrar un evento.
          </p>

          <form onSubmit={guardarEvento} className="mt-8 space-y-6">
            <div>
              <label className="font-medium text-gray-700">
                Nombre del evento *
              </label>
              <input
                name="name"
                value={formulario.name}
                onChange={actualizarCampo}
                required
                className={estiloInput}
                placeholder="Ej. Festival de Música"
              />
            </div>

            <div>
              <label className="font-medium text-gray-700">
                Descripción *
              </label>
              <textarea
                name="description"
                value={formulario.description}
                onChange={actualizarCampo}
                required
                rows={4}
                className={estiloInput}
                placeholder="Describe el evento..."
              />
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div>
                <label className="font-medium text-gray-700">Fecha *</label>
                <input
                  type="date"
                  name="date"
                  value={formulario.date}
                  onChange={actualizarCampo}
                  required
                  className={estiloInput}
                />
              </div>

              <div>
                <label className="font-medium text-gray-700">Hora *</label>
                <input
                  type="time"
                  name="startTime"
                  value={formulario.startTime}
                  onChange={actualizarCampo}
                  required
                  className={estiloInput}
                />
              </div>

              <div>
                <label className="font-medium text-gray-700">Recinto *</label>
                <input
                  name="venue"
                  value={formulario.venue}
                  onChange={actualizarCampo}
                  required
                  className={estiloInput}
                  placeholder="Ej. Teatro Municipal"
                />
              </div>

              <div>
                <label className="font-medium text-gray-700">Ciudad *</label>
                <input
                  name="city"
                  value={formulario.city}
                  onChange={actualizarCampo}
                  required
                  className={estiloInput}
                  placeholder="Ej. Antofagasta"
                />
              </div>
            </div>

            <div>
              <label className="font-medium text-gray-700">
                URL de imagen
              </label>
              <input
                type="url"
                name="imageUrl"
                value={formulario.imageUrl}
                onChange={actualizarCampo}
                className={estiloInput}
                placeholder="https://..."
              />
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div>
                <label className="font-medium text-gray-700">Estado *</label>
                <select
                  name="status"
                  value={formulario.status}
                  onChange={actualizarCampo}
                  className={estiloInput}
                >
                  <option value="draft">Borrador</option>
                  <option value="published">Publicado</option>
                  <option value="cancelled">Cancelado</option>
                </select>
              </div>

              <div className="flex items-center gap-3 pt-8">
                <input
                  type="checkbox"
                  name="featured"
                  checked={formulario.featured}
                  onChange={actualizarCampo}
                  className="h-5 w-5 accent-blue-600"
                />
                <label className="font-medium text-gray-700">
                  Marcar como evento destacado
                </label>
              </div>
            </div>

            <div className="border-t border-gray-200 pt-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold text-gray-900">
                    Tipos de entradas
                  </h3>
                  <p className="text-sm text-gray-500">
                    Define los precios y la capacidad de cada tipo.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={agregarEntrada}
                  className="rounded-lg border border-blue-600 px-4 py-2 font-semibold text-blue-600 hover:bg-blue-50"
                >
                  + Agregar tipo
                </button>
              </div>

              {formulario.ticketTypes.map((entrada, indice) => (
                <div
                  key={indice}
                  className="mt-5 rounded-xl border border-gray-200 p-5"
                >
                  <div className="mb-4 flex items-center justify-between">
                    <h4 className="font-semibold text-gray-800">
                      Tipo de entrada {indice + 1}
                    </h4>

                    {formulario.ticketTypes.length > 1 && (
                      <button
                        type="button"
                        onClick={() => eliminarEntrada(indice)}
                        className="text-sm font-medium text-red-600 hover:underline"
                      >
                        Eliminar
                      </button>
                    )}
                  </div>

                  <div className="grid gap-4 md:grid-cols-3">
                    <div>
                      <label className="text-sm text-gray-600">Nombre</label>
                      <input
                        value={entrada.name}
                        onChange={(e) =>
                          actualizarEntrada(indice, "name", e.target.value)
                        }
                        required
                        className={estiloInput}
                        placeholder="General, VIP..."
                      />
                    </div>

                    <div>
                      <label className="text-sm text-gray-600">
                        Precio (CLP)
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="1"
                        value={entrada.price}
                        onChange={(e) =>
                          actualizarEntrada(indice, "price", e.target.value)
                        }
                        required
                        className={estiloInput}
                      />
                    </div>

                    <div>
                      <label className="text-sm text-gray-600">
                        Capacidad
                      </label>
                      <input
                        type="number"
                        min="1"
                        step="1"
                        value={entrada.capacity}
                        onChange={(e) =>
                          actualizarEntrada(indice, "capacity", e.target.value)
                        }
                        required
                        className={estiloInput}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {error && (
              <p className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
                {error}
              </p>
            )}

            <div className="flex flex-wrap justify-end gap-3 border-t border-gray-200 pt-6">
              <Link
                href="/admin/eventos"
                className="rounded-lg border border-gray-300 px-5 py-3 font-semibold text-gray-700 hover:bg-gray-50"
              >
                Cancelar
              </Link>

              <button
                type="submit"
                disabled={guardando}
                className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
              >
                {guardando ? "Guardando..." : "Guardar evento"}
              </button>
            </div>
          </form>
        </div>
      </section>
    </main>
  );
}
