"use client";

import { useState } from "react";
import Link from "next/link";

const imagenesRespaldo = [
  "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=900",
  "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=900",
  "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=900",
];

// Categorías asignadas a los eventos actuales
const categoriasEventos = {
  1: "Música",
  2: "Jazz",
  3: "Rock",
  5: "Electrónica",
  6: "Baile",
};

function obtenerImagen(evento, indice) {
  const url = evento.imageUrl;

  if (url && !url.includes("images.example.com")) {
    return url;
  }

  return imagenesRespaldo[indice % imagenesRespaldo.length];
}

function formatoFecha(fecha) {
  return new Date(`${fecha}T12:00:00`).toLocaleDateString("es-CL", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function BuscadorEventos({ eventos }) {
  const [nombre, setNombre] = useState("");
  const [fecha, setFecha] = useState("");
  const [ciudad, setCiudad] = useState("");
  const [categoria, setCategoria] = useState("");

  const [filtros, setFiltros] = useState({
    nombre: "",
    fecha: "",
    ciudad: "",
    categoria: "",
  });

  const categoriasDisponibles = [
    ...new Set(
      eventos
        .map((evento) => categoriasEventos[evento.id])
        .filter(Boolean)
    ),
  ].sort();

  const eventosFiltrados = eventos.filter((evento) => {
    const categoriaEvento = categoriasEventos[evento.id] || "";

    const coincideNombre = evento.name
      .toLowerCase()
      .includes(filtros.nombre.toLowerCase());

    const coincideCiudad = evento.city
      .toLowerCase()
      .includes(filtros.ciudad.toLowerCase());

    const coincideFecha =
      filtros.fecha === "" || evento.date === filtros.fecha;

    const coincideCategoria =
      filtros.categoria === "" ||
      categoriaEvento === filtros.categoria;

    return (
      coincideNombre &&
      coincideCiudad &&
      coincideFecha &&
      coincideCategoria
    );
  });

  function buscarEventos(e) {
    e.preventDefault();

    setFiltros({
      nombre,
      fecha,
      ciudad,
      categoria,
    });
  }

  function limpiarFiltros() {
    setNombre("");
    setFecha("");
    setCiudad("");
    setCategoria("");

    setFiltros({
      nombre: "",
      fecha: "",
      ciudad: "",
      categoria: "",
    });
  }

  return (
    <div>
      {/* BUSCADOR */}
      <section className="mb-12 rounded-2xl bg-[#111827] px-6 py-8 text-white md:px-10">
        <h2 className="mb-6 text-3xl font-black">
          Encuentra tu próximo evento
        </h2>

        <form onSubmit={buscarEventos} className="grid gap-4 md:grid-cols-4">
          <div>
            <label className="mb-2 block text-sm font-semibold">
              Buscar evento
            </label>
            <input
              type="text"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Nombre del evento"
              className="w-full rounded-lg bg-white px-4 py-3 text-gray-900 outline-none focus:ring-2 focus:ring-[#0066FF]"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold">
              Fecha
            </label>
            <input
              type="date"
              value={fecha}
              onChange={(e) => setFecha(e.target.value)}
              className="w-full rounded-lg bg-white px-4 py-3 text-gray-900 outline-none focus:ring-2 focus:ring-[#0066FF]"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold">
              Ciudad o ubicación
            </label>
            <input
              type="text"
              value={ciudad}
              onChange={(e) => setCiudad(e.target.value)}
              placeholder="Ej: Santiago"
              className="w-full rounded-lg bg-white px-4 py-3 text-gray-900 outline-none focus:ring-2 focus:ring-[#0066FF]"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold">
              Categoría
            </label>
            <select
              value={categoria}
              onChange={(e) => setCategoria(e.target.value)}
              className="w-full rounded-lg bg-white px-4 py-3 text-gray-900 outline-none focus:ring-2 focus:ring-[#0066FF]"
            >
              <option value="">Todas las categorías</option>
              {categoriasDisponibles.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-4">
            <button
              type="submit"
              className="w-full rounded-lg bg-[#0066FF] px-5 py-3 font-bold text-white transition hover:bg-blue-700"
            >
              Buscar
            </button>
          </div>
        </form>
      </section>

      {/* RESULTADOS */}
      <div className="mb-6 flex items-center justify-between">
        <p className="text-sm text-gray-500">
          {eventosFiltrados.length} eventos encontrados
        </p>

        <button
          type="button"
          onClick={limpiarFiltros}
          className="text-sm font-semibold text-[#0066FF] hover:underline"
        >
          Limpiar filtros
        </button>
      </div>

      {eventosFiltrados.length === 0 ? (
        <p className="rounded-xl bg-gray-50 p-5 text-gray-600">
          No se encontraron eventos con esos filtros.
        </p>
      ) : (
        <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {eventosFiltrados.map((evento, indice) => (
            <article
              key={evento.id}
              className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="h-56 overflow-hidden bg-gray-100">
                <img
                  src={obtenerImagen(evento, indice)}
                  alt={evento.name}
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="p-5">
                <div className="mb-3 flex flex-wrap gap-2">
                  {categoriasEventos[evento.id] && (
                    <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-blue-700">
                      {categoriasEventos[evento.id]}
                    </span>
                  )}

                  {evento.featured && (
                    <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-blue-700">
                      Destacado
                    </span>
                  )}
                </div>

                <h3 className="text-xl font-bold text-[#111827]">
                  {evento.name}
                </h3>

                <div className="mt-4 space-y-2 text-sm text-gray-600">
                  <p>📍 {evento.venue}, {evento.city}</p>
                  <p>📅 {formatoFecha(evento.date)}</p>
                </div>

                <Link
                  href={`/events/${evento.id}`}
                  className="mt-5 block rounded-lg bg-[#0066FF] px-4 py-3 text-center text-sm font-bold text-white transition hover:bg-blue-700"
                >
                  Ver evento
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
