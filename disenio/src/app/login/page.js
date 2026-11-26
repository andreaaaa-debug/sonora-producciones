import Link from "next/link";

export default function LoginSeleccion() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f3f6fb] px-6 py-12">
      <section className="w-full max-w-3xl rounded-2xl bg-white p-8 shadow-lg md:p-12">
        <div className="mb-10 text-center">
          <Link href="/" className="inline-flex items-center justify-center">
            <img
              src="/logosonora.png"
              alt="Sonora Producciones"
              className="h-16 w-auto object-contain"
            />
          </Link>

          <h1 className="mt-6 text-3xl font-black text-[#111827]">
            Bienvenido a Sonora Producciones
          </h1>

          <p className="mt-3 text-gray-500">
            Selecciona el tipo de acceso que deseas utilizar.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* ACCESO USUARIO */}
          <div className="rounded-xl border border-gray-200 p-7 text-center transition hover:border-[#0066FF] hover:shadow-md">
            <div className="mb-5 text-5xl">👤</div>

            <h2 className="text-xl font-bold text-[#111827]">
              Usuario
            </h2>

            <p className="mt-3 min-h-12 text-sm text-gray-500">
              Accede a tu cuenta para disfrutar de los eventos de Sonora.
            </p>

            <Link
              href="/login/usuario"
              className="mt-6 block rounded-lg bg-[#0066FF] px-5 py-3 font-semibold text-white transition hover:bg-blue-700"
            >
              Ingresar como usuario
            </Link>
          </div>

          {/* ACCESO ADMINISTRADOR */}
          <div className="rounded-xl border border-gray-200 p-7 text-center transition hover:border-[#0066FF] hover:shadow-md">
            <div className="mb-5 text-5xl">🛡️</div>

            <h2 className="text-xl font-bold text-[#111827]">
              Administrador
            </h2>

            <p className="mt-3 min-h-12 text-sm text-gray-500">
              Ingresa al panel para administrar los eventos de la plataforma.
            </p>

            <Link
              href="/admin"
              className="mt-6 block rounded-lg bg-[#111827] px-5 py-3 font-semibold text-white transition hover:bg-gray-700"
            >
              Ingresar como administrador
            </Link>
          </div>
        </div>

        <div className="mt-10 text-center">
          <Link
            href="/"
            className="text-sm font-semibold text-[#0066FF] hover:underline"
          >
            ← Volver al inicio
          </Link>
        </div>
      </section>
    </main>
  );
}
