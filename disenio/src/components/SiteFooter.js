import Link from "next/link";
import { WaveGlyph } from "./ui";

export default function SiteFooter() {
  return (
    <footer id="contacto" className="on-dark mt-auto bg-ink text-white">
      <div className="container-x grid gap-10 py-14 md:grid-cols-[1.3fr_1fr_1fr]">
        <div>
          <span className="inline-block rounded-2xl bg-white p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logosonora.png" alt="Sonora Producciones" width={610} height={470} className="h-16 w-auto" />
          </span>
          <p className="mt-5 max-w-sm text-white/70">
            Producción de conciertos y festivales en Chile. Encuentra tu próximo evento y reserva tus entradas.
          </p>
          <WaveGlyph className="mt-6 h-7 text-rosa" />
        </div>

        <nav aria-label="Pie de página">
          <h2 className="text-2xl text-white">Explorar</h2>
          <ul className="mt-4 space-y-2.5 text-white/80">
            <li><Link className="hover:text-rosa" href="/">Inicio</Link></li>
            <li><Link className="hover:text-rosa" href="/events">Todos los eventos</Link></li>
            <li><Link className="hover:text-rosa" href="/login">Ingresar</Link></li>
            <li><Link className="hover:text-rosa" href="/registro">Crear cuenta</Link></li>
          </ul>
        </nav>

        <div>
          <h2 className="text-2xl text-white">Contacto</h2>
          <ul className="mt-4 space-y-2.5 text-white/80">
            <li>
              <a className="hover:text-rosa" href="mailto:contacto@sonoraproducciones.cl">
                contacto@sonoraproducciones.cl
              </a>
            </li>
            <li className="pt-2">
              <Link className="text-white/55 underline-offset-4 hover:text-white hover:underline" href="/admin/login">
                Acceso del equipo
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-col gap-1 py-5 text-sm text-white/55 sm:flex-row sm:justify-between">
          <p>© 2026 Sonora Producciones. Todos los derechos reservados.</p>
          <p>Proyecto académico de Diseño de Software. Las compras son simuladas.</p>
        </div>
      </div>
    </footer>
  );
}
