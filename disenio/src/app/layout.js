import "@fontsource/bebas-neue/400.css";
import "@fontsource/barlow/400.css";
import "@fontsource/barlow/500.css";
import "@fontsource/barlow/600.css";
import "@fontsource/barlow/700.css";
import "./globals.css";

export const metadata = {
  title: {
    default: "Sonora Producciones | Conciertos y festivales",
    template: "%s | Sonora Producciones",
  },
  description:
    "Descubre los próximos conciertos y festivales de Sonora Producciones y reserva tus entradas.",
  icons: { icon: "/logosonora.png" },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#111827",
};

export default function RootLayout({ children }) {
  return (
    <html lang="es" className="h-full">
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
