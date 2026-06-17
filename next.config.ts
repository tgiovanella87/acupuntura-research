import type { NextConfig } from "next";
import withSerwistInit from "@serwist/next";

/**
 * Integração PWA via Serwist. Em produção gera o service worker a partir de
 * `src/app/sw.ts` e o publica em `public/sw.js`, habilitando instalação no
 * celular ("Adicionar à tela inicial") e funcionamento offline.
 * Desabilitado em desenvolvimento para não atrapalhar o hot-reload.
 */
const withSerwist = withSerwistInit({
  swSrc: "src/app/sw.ts",
  swDest: "public/sw.js",
  disable: process.env.NODE_ENV === "development",
});

const nextConfig: NextConfig = {
  /* sem opções extras por ora */
};

export default withSerwist(nextConfig);
