import Link from "next/link";
import Logo from "@/components/Logo";
import { WaveGlyph } from "@/components/ui";

export default function AuthLayout({ children }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <aside className="on-dark relative hidden overflow-hidden bg-ink p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <span className="inline-block w-fit rounded-2xl bg-white p-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logosonora.png" alt="Sonora Producciones" width={610} height={470} className="h-20 w-auto" />
        </span>
        <div>
          <WaveGlyph className="h-14 text-rosa" />
          <p className="mt-6 font-display text-[clamp(3.5rem,6vw,5.5rem)] leading-[0.92]">
            Tu próximo concierto empieza aquí
          </p>
        </div>
        <p className="text-white/60">Sonora Producciones</p>
      </aside>

      <div className="flex flex-col">
        <div className="flex items-center justify-between px-5 py-4 lg:justify-end lg:px-10">
          <span className="lg:hidden">
            <Logo className="h-12" />
          </span>
          <Link href="/" className="font-semibold text-azul hover:underline">
            ← Volver al sitio
          </Link>
        </div>
        <main className="flex flex-1 items-center justify-center px-5 pb-12 pt-4 sm:px-10">
          <div className="w-full max-w-md">{children}</div>
        </main>
      </div>
    </div>
  );
}
