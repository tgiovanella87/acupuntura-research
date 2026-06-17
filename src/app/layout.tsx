import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

/**
 * Metadados do app, incluindo o manifest do PWA e a configuração para
 * instalação no iOS (apple-mobile-web-app), permitindo "Adicionar à tela
 * inicial" como um app de celular.
 */
export const metadata: Metadata = {
  title: "Prontuário de Acupuntura",
  description:
    "Anotações de atendimentos de acupuntura (MTC). Dados gravados apenas no seu dispositivo.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Acupuntura",
  },
  icons: {
    icon: "/icon.svg",
    apple: "/icon.svg",
  },
};

/** Viewport otimizado para mobile, com a cor de tema do PWA. */
export const viewport: Viewport = {
  themeColor: "#0f766e",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={`${geistSans.variable} h-full antialiased`}>
      <body className="min-h-full bg-stone-100 text-stone-800">
        {/* Container central estreito: layout pensado para uso no celular. */}
        <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-stone-50 shadow-sm">
          {children}
        </div>
      </body>
    </html>
  );
}
