import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { WaveGlyph } from "@/components/ui";

export const metadata = { title: "Página no encontrada" };

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="container-x flex flex-1 flex-col items-center justify-center py-24 text-center">
        <WaveGlyph className="h-10 text-rosa" />
        <h1 className="mt-6 text-[clamp(4rem,12vw,8rem)]">Página no encontrada</h1>
        <p className="mt-3 max-w-md text-ink/70">
          El enlace puede estar roto o el evento ya no está disponible.
        </p>
        <div className="mt-8 flex gap-3">
          <Link href="/" className="btn btn-ink">
            Ir al inicio
          </Link>
          <Link href="/events" className="btn btn-outline">
            Ver eventos
          </Link>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
