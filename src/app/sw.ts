/**
 * sw.ts — Service worker do PWA (gerado/empacotado pelo Serwist).
 *
 * Usa a estratégia de cache padrão recomendada (`defaultCache`) para deixar o
 * app navegável offline. Como o prontuário é gravado no IndexedDB (não depende
 * de rede), o service worker cuida apenas dos assets da aplicação.
 */

import { defaultCache } from "@serwist/next/worker";
import type { PrecacheEntry, SerwistGlobalConfig } from "serwist";
import { Serwist } from "serwist";

// O manifest de precache é injetado pelo Serwist em tempo de build.
declare global {
  interface WorkerGlobalScope extends SerwistGlobalConfig {
    __SW_MANIFEST: (PrecacheEntry | string)[] | undefined;
  }
}

declare const self: ServiceWorkerGlobalScope;

const serwist = new Serwist({
  precacheEntries: self.__SW_MANIFEST,
  skipWaiting: true,
  clientsClaim: true,
  navigationPreload: true,
  runtimeCaching: defaultCache,
});

serwist.addEventListeners();
