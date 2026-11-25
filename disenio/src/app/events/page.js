import Link from "next/link";
import { obtenerEventos } from "../../lib/api";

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

export default async function EventosPage() {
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

  return (
    <main className="min-h-screen bg-white text-[#111827]">
      {/* ENCABEZADO */}
      <header className="border-b border-gray-100">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <Link href="/" className="text-2xl font-black tracking-wider text-[#0066FF]">
            SONORA
          </Link>

          <nav className="flex items-center gap-6 text-sm font-semibold">
            <Link href="/" className="hover:text-[#0066FF]">
              Inicio
            </Link>
            <Link href="/events" className="text-[#0066FF]">
              Eventos
            </Link>
          </nav>

          <Link
            href="/login"
            className="rounded-lg bg-[#0066FF] px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Iniciar sesión
          </Link>
        </div>
      </header>

      {/* TÍTULO */}
      <section className="mx-auto max-w-7xl px-6 py-12">
        <p className="mb-2 font-semibold uppercase tracking-widest text-[#0066FF]">
          Vive la experiencia
        </p>

        <h1 className="text-4xl font-black">
          Explora nuestros eventos
        </h1>

        <p className="mt-3 text-gray-600">
          Encuentra tu próximo evento y vive experiencias inolvidables.
        </p>
      </section>

      {/* LISTADO */}
      <section className="mx-auto max-w-7xl px-6 pb-16">
        {error ? (
          <p className="rounded-xl bg-red-50 p-5 text-red-700">
            No se pudieron cargar los eventos. Intenta nuevamente.
          </p>
        ) : eventosPublicados.length === 0 ? (
          <p className="rounded-xl bg-gray-50 p-5 text-gray-600">
            No hay eventos publicados disponibles.
          </p>
        ) : (
          <>
            <p className="mb-6 text-sm text-gray-500">
              {eventosPublicados.length} eventos disponibles
            </p>

            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {eventosPublicados.map((evento, indice) => (
                <article
                  key={evento.id}
                  className="overflow-hidden rounded-2xl border border-gray-100 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="h-56 overflow-hidden bg-gray-100">
                    <img
                      src={obtenerImagen(evento, indice)}
                      alt={evento.name}
                      className="h-full w-full object-cover"
                    />
                  </div>

                  <div className="p-5">
                    {evento.featured && (
                      <span className="text-xs font-bold uppercase tracking-wider text-[#F43F8E]">
                        Evento destacado
                      </span>
                    )}

                    <h2 className="mt-2 text-xl font-bold">
                      {evento.name}
                    </h2>

                    <div className="mt-4 space-y-2 text-sm text-gray-600">
                      <p>📍 {evento.venue}, {evento.city}</p>
                      <p>📅 {formatoFecha(evento.date)}</p>
                      <p>🕒 {evento.startTime}</p>

                      {evento.minPrice != null && (
                        <p>
                          Desde ${evento.minPrice.toLocaleString("es-CL")}
                        </p>
                      )}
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
          </>
        )}
      </section>

      {/* PIE DE PÁGINA */}
      <footer className="bg-[#111827] px-6 py-8 text-center text-sm text-gray-400">
        © 2026 Sonora Producciones. Todos los derechos reservados.
      </footer>
    </main>
  );
}
