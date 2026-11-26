import Link from "next/link";
import { obtenerEventos } from "../lib/api";
import BuscadorEventos from "./events/BuscadorEventos";

const imagenesRespaldo = [
  "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=900",
  "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=900",
  "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=900",
];

function formatoFecha(fecha) {
  return new Date(`${fecha}T12:00:00`).toLocaleDateString("es-CL", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function obtenerImagen(evento, indice) {
  const url = evento.imageUrl;

  if (url && !url.includes("images.example.com")) {
    return url;
  }

  return imagenesRespaldo[indice % imagenesRespaldo.length];
}

export default async function Home() {
  let eventos = [];
  let error = false;

  try {
    eventos = await obtenerEventos();
  } catch {
    error = true;
  }

  const eventosPublicados = eventos.filter(
    (evento) => evento.status === "published"
  );

  const eventoDestacado = eventosPublicados.find(
    (evento) => evento.featured
  );

  return (
    <main className="min-h-screen bg-white text-[#111827]">
      {/* ENCABEZADO */}
      <header className="border-b border-gray-100">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <Link href="/" className="flex items-center">
            <img
              src="/logosonora.png"
              alt="Sonora Producciones"
              className="h-12 w-auto object-contain"
            />
          </Link>

          <nav className="flex items-center gap-6 text-sm font-semibold">
            <Link href="/" className="text-[#0066FF]">
              Inicio
            </Link>
            <Link href="/events" className="hover:text-[#0066FF]">
              Eventos
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/registro"
              className="rounded-lg border border-[#0066FF] px-4 py-2.5 text-sm font-semibold text-[#0066FF] transition hover:bg-blue-50"
            >
              Registrarse
            </Link>

            <Link
              href="/login"
              className="rounded-lg bg-[#0066FF] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              Iniciar sesión
            </Link>
          </div>
        </div>
      </header>

      {/* EVENTO DESTACADO */}
      <section className="mx-auto max-w-7xl px-6 py-12">
        {eventoDestacado ? (
          <div className="grid items-center gap-10 md:grid-cols-2">
            <div>
              <p className="mb-3 font-semibold uppercase tracking-widest text-[#0066FF]">
                Vive la experiencia
              </p>

              <h1 className="text-4xl font-black md:text-5xl">
                {eventoDestacado.name}
              </h1>

              <div className="mt-5 space-y-2 text-gray-600">
                <p>
                   {eventoDestacado.venue}, {eventoDestacado.city}
                </p>
                <p> {formatoFecha(eventoDestacado.date)}</p>
                <p> {eventoDestacado.startTime}</p>
              </div>

              <Link
                href={`/events/${eventoDestacado.id}`}
                className="mt-7 inline-block rounded-lg bg-[#0066FF] px-6 py-3 font-bold text-white transition hover:bg-blue-700"
              >
                Ver evento
              </Link>
            </div>

            <div className="h-72 overflow-hidden rounded-2xl md:h-80">
              <img
                src={obtenerImagen(eventoDestacado, 0)}
                alt={eventoDestacado.name}
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        ) : (
          <p className="rounded-xl bg-gray-50 p-5 text-gray-600">
            {error
              ? "No se pudieron cargar los eventos."
              : "No hay eventos destacados disponibles."}
          </p>
        )}
      </section>

      {/* BUSCADOR Y LISTADO DE EVENTOS */}
      <section className="mx-auto max-w-7xl px-6 pb-16">
        <BuscadorEventos eventos={eventosPublicados} />
      </section>

      {/* PIE DE PÁGINA */}
      <footer className="bg-[#111827] px-6 py-8 text-center text-sm text-gray-400">
        © 2026 Sonora Producciones. Todos los derechos reservados.
      </footer>
    </main>
  );
}
