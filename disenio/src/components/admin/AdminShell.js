"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Icon, LoadingBlock } from "@/components/ui";
import { clearAdminToken, useAdminToken, useHydrated } from "@/lib/session";

const NAV = [
  { href: "/admin", label: "Panel", icon: "grid", exact: true },
  { href: "/admin/eventos", label: "Eventos", icon: "calendar" },
  { href: "/admin/promociones", label: "Promociones", icon: "tag" },
  { href: "/admin/turnos", label: "Turnos", icon: "users" },
];

export default function AdminShell({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const hydrated = useHydrated();
  const token = useAdminToken();

  useEffect(() => {
    if (hydrated && !token) router.replace("/admin/login");
  }, [hydrated, token, router]);

  if (!hydrated || !token) {
    return (
      <div className="grid min-h-screen place-items-center">
        <LoadingBlock label="Verificando acceso…" />
      </div>
    );
  }

  const isActive = (n) => (n.exact ? pathname === n.href : pathname.startsWith(n.href));

  function logout() {
    clearAdminToken();
    router.replace("/admin/login");
  }

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
      {/* Barra lateral (escritorio) */}
      <aside className="on-dark hidden bg-ink text-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:p-5">
        <Link href="/admin" aria-label="Panel de administración" className="inline-block w-fit rounded-2xl bg-white p-2.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logosonora.png" alt="Sonora Producciones" width={610} height={470} className="h-14 w-auto" />
        </Link>
        <p className="mt-3 px-1 text-sm text-white/60">Administración</p>

        <nav aria-label="Administración" className="mt-6 flex flex-col gap-1">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              aria-current={isActive(n) ? "page" : undefined}
              className={`flex items-center gap-3 rounded-xl px-3.5 py-3 font-semibold transition-colors ${
                isActive(n) ? "bg-white text-ink" : "text-white/80 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Icon name={n.icon} className="size-5" />
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="mt-auto space-y-1 border-t border-white/15 pt-4">
          <Link href="/" className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-white/75 hover:bg-white/10 hover:text-white">
            <Icon name="arrow" className="size-5" />
            Ver sitio público
          </Link>
          <button
            type="button"
            onClick={logout}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-white/75 hover:bg-white/10 hover:text-white"
          >
            <Icon name="close" className="size-5" />
            Cerrar sesión
          </button>
        </div>
      </aside>

      {/* Barra superior (móvil) */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-ink/10 bg-white/95 px-4 py-2.5 backdrop-blur lg:hidden">
        <Link href="/admin" aria-label="Panel de administración">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logosonora.png" alt="Sonora Producciones" width={610} height={470} className="h-11 w-auto" />
        </Link>
        <button type="button" onClick={logout} className="btn btn-outline btn-sm">
          Salir
        </button>
      </header>

      <div className="min-w-0 bg-ink/[0.025]">
        <main id="contenido" className="mx-auto w-full max-w-6xl px-4 pb-28 pt-6 sm:px-6 lg:px-10 lg:pb-14 lg:pt-10">
          {children}
        </main>
      </div>

      {/* Navegación inferior (móvil) */}
      <nav
        aria-label="Administración"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-ink/10 bg-white lg:hidden"
      >
        {NAV.map((n) => (
          <Link
            key={n.href}
            href={n.href}
            aria-current={isActive(n) ? "page" : undefined}
            className={`flex flex-col items-center gap-1 py-2.5 text-xs font-semibold ${
              isActive(n) ? "text-azul" : "text-ink/65"
            }`}
          >
            <Icon name={n.icon} className="size-6" />
            {n.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
