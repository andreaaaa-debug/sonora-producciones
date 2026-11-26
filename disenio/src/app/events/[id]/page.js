import Link from "next/link";
import { notFound } from "next/navigation";
import { obtenerEventoPorId } from "../../../lib/api";

const categoriasEventos = {
  1: "Música",
  2: "Jazz",
  3: "Rock",
  5: "Electrónica",
  6: "Baile",
};

const imagenesRespaldo = [
  "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=1200",
  "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=1200",
  "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=1200",
];

function obtenerImagen(evento) {
  const url = evento.imageUrl;

  if (url && !url.includes("images.example.com")) {
    return url;
  }

  return imagenesRespaldo[evento.id % imagenesRespaldo.length];
}

function formatoFecha(fecha) {
  return new Date(`${fecha}T12:00:00`).toLocaleDateString("es-CL", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function formatoPrecio(precio) {
  return new Intl.NumberFormat("es-CL", {
    style: "currency",
    currency: "CLP",
    maximumFractionDigits: 0,
  }).format(precio);
}

export default async function DetalleEvento({ params }) {
  const { id } = await params;

  let evento;

  try {
    evento = await obtenerEventoPorId(id);
  } catch {
    throw new Error("No se pudo cargar la información del evento.");
  }

  if (!evento) {
    notFound();
  }

  const imagen = obtenerImagen(evento);
  const categoria = categoriasEventos[evento.id] || "Evento";
  const fecha = formatoFecha(evento.date);

  return (
    <main className="min-h-screen bg-[#F3F4F6] text-[#111827]">
      {/* Encabezado azul oscuro */}
      <section className="bg-[#111827] text-white">
        <header className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
          <Link href="/" className="flex items-center">
            <img
              src="/logosonora.png"
              alt="Sonora Producciones"
              className="h-14 w-auto object-contain"
            />
          </Link>

          <nav className="flex items-center gap-6 text-sm">
            <Link href="/" className="transition hover:text-blue-300">
              Inicio
            </Link>
            <Link href="/events" className="transition hover:text-blue-300">
              Eventos
            </Link>
          </nav>
        </header>

        <div className="mx-auto grid max-w-7xl items-center gap-10 px-6 pb-12 pt-6 md:grid-cols-2">
          <div>
            <Link
              href="/events"
              className="mb-8 inline-block text-sm text-blue-300 hover:text-white"
            >
              ← Volver a eventos
            </Link>

            <span className="mb-4 block text-sm font-semibold uppercase tracking-widest text-blue-300">
              {categoria}
            </span>

            <h1 className="text-4xl font-bold leading-tight md:text-5xl">
              {evento.name}
            </h1>

            {evento.featured && (
              <span className="mt-5 inline-block rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-700">
                Evento destacado
              </span>
            )}

            <div className="mt-8 space-y-3 text-gray-300">
              <p> {fecha}</p>
              <p> {evento.startTime} horas</p>
              <p> {evento.venue}, {evento.city}</p>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl shadow-2xl">
            <img
              src={imagen}
              alt={`Imagen de ${evento.name}`}
              className="h-72 w-full object-cover md:h-96"
            />
          </div>
        </div>
      </section>

      {/* Información del evento */}
      <section className="mx-auto grid max-w-7xl gap-8 px-6 py-12 md:grid-cols-3">
        <div className="space-y-8 md:col-span-2">
          <article className="rounded-2xl bg-white p-8 shadow-sm">
            <h2 className="mb-4 text-2xl font-bold">Sobre el evento</h2>
            <p className="leading-7 text-gray-600">
              {evento.description}
            </p>
          </article>

          <article className="rounded-2xl bg-white p-8 shadow-sm">
            <h2 className="mb-6 text-2xl font-bold">Entradas disponibles</h2>

            <div className="space-y-4">
              {evento.ticketTypes?.map((entrada) => (
                <div
                  key={entrada.id}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-gray-200 p-5 sm:flex-row sm:items-center"
                >
                  <div>
                    <h3 className="text-lg font-semibold">{entrada.name}</h3>
                    <p className="mt-1 text-sm text-gray-500">
                      {entrada.available} entradas disponibles
                    </p>
                  </div>

                  <div className="text-left sm:text-right">
                    <p className="text-xl font-bold text-[#0066FF]">
                      {formatoPrecio(entrada.price)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </article>
        </div>

        {/* Resumen de disponibilidad */}
        <aside className="h-fit rounded-2xl bg-white p-8 shadow-sm">
          <h2 className="mb-6 text-xl font-bold">Disponibilidad</h2>

          <div className="space-y-5">
            <div>
              <p className="text-sm text-gray-500">Entradas disponibles</p>
              <p className="text-3xl font-bold text-[#0066FF]">
                {evento.availability?.available ?? 0}
              </p>
            </div>

            <div className="border-t border-gray-200 pt-5">
              <p className="text-sm text-gray-500">Precio desde</p>
              <p className="text-2xl font-bold">
                {formatoPrecio(evento.minPrice)}
              </p>
            </div>
          </div>
        </aside>
      </section>

      <footer className="bg-[#111827] px-6 py-8 text-center text-sm text-gray-400">
        © 2026 Sonora Producciones. Todos los derechos reservados.
      </footer>
    </main>
  );
}
