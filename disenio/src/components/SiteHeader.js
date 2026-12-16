"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Logo from "./Logo";
import { Icon } from "./ui";
import { useCustomer, clearCustomerSession } from "@/lib/session";
import { signout } from "@/lib/auth";

const NAV = [
  { href: "/", label: "Inicio" },
  { href: "/events", label: "Eventos" },
  { href: "/#contacto", label: "Contacto" },
];

export default function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const customer = useCustomer();
  const [open, setOpen] = useState(false);

  // Cierra el menú móvil al navegar y con Escape.
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const isActive = (href) =>
    href === "/" ? pathname === "/" : href.startsWith("/#") ? false : pathname.startsWith(href);

  async function logout() {
    const token = customer?.token;
    clearCustomerSession();
    setOpen(false);
    try {
      if (token) await signout(token);
    } catch {
      /* la sesión local ya se cerró */
    }
    router.push("/");
  }

  const linkClass = (href) =>
    `relative py-2 text-[1.05rem] font-semibold transition-colors after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:origin-left after:scale-x-0 after:bg-rosa after:transition-transform hover:after:scale-x-100 ${
      isActive(href) ? "text-azul after:scale-x-100" : "text-ink"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-ink/10 bg-white/95 backdrop-blur">
      <div className="container-x flex h-[4.5rem] items-center gap-6">
        <Logo />

        <nav aria-label="Principal" className="ml-4 hidden items-center gap-8 md:flex">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className={linkClass(n.href)} aria-current={isActive(n.href) ? "page" : undefined}>
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto hidden items-center gap-3 md:flex">
          {customer ? (
            <>
              <span className="max-w-[12rem] truncate text-[0.95rem]">
                Hola, <strong>{customer.user.name?.split(" ")[0] || "cliente"}</strong>
              </span>
              <button type="button" onClick={logout} className="btn btn-ghost btn-sm">
                Salir
              </button>
            </>
          ) : (
            <Link href="/login" className="btn btn-ghost btn-sm">
              Ingresar
            </Link>
          )}
          <Link href="/events" className="btn btn-rosa btn-sm">
            <Icon name="ticket" className="size-4" />
            Comprar entradas
          </Link>
        </div>

        <button
          type="button"
          className="btn btn-ghost ml-auto size-11 !min-h-0 !p-0 md:hidden"
          aria-expanded={open}
          aria-controls="menu-movil"
          aria-label={open ? "Cerrar menú" : "Abrir menú"}
          onClick={() => setOpen((v) => !v)}
        >
          <Icon name={open ? "close" : "menu"} className="size-6" />
        </button>
      </div>

      {open && (
        <div id="menu-movil" className="border-t border-ink/10 bg-white md:hidden">
          <nav aria-label="Menú móvil" className="container-x flex flex-col py-3">
            {NAV.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                onClick={() => setOpen(false)}
                className={`rounded-lg px-2 py-3.5 text-xl font-semibold ${isActive(n.href) ? "text-azul" : ""}`}
                style={{ fontFamily: "var(--font-display)", fontWeight: 400, letterSpacing: "0.02em" }}
              >
                {n.label}
              </Link>
            ))}
            <div className="mt-2 grid gap-2 border-t border-ink/10 pt-4">
              <Link href="/events" onClick={() => setOpen(false)} className="btn btn-rosa">
                Comprar entradas
              </Link>
              {customer ? (
                <button type="button" onClick={logout} className="btn btn-outline">
                  Salir ({customer.user.name?.split(" ")[0]})
                </button>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link href="/login" onClick={() => setOpen(false)} className="btn btn-outline">
                    Ingresar
                  </Link>
                  <Link href="/registro" onClick={() => setOpen(false)} className="btn btn-outline">
                    Registrarse
                  </Link>
                </div>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
