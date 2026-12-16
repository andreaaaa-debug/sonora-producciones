import Link from "next/link";

/** Logo oficial de la empresa. Siempre sobre fondo claro (o dentro de una pastilla blanca). */
export default function Logo({ className = "h-11 sm:h-12", href = "/" }) {
  return (
    <Link href={href} aria-label="Sonora Producciones, ir al inicio" className="inline-flex shrink-0 items-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/logosonora.png"
        alt="Sonora Producciones"
        width={610}
        height={470}
        className={`w-auto object-contain ${className}`}
      />
    </Link>
  );
}
