/**
 * hooks/useSessoes.ts — Acesso reativo (live queries) a sessões.
 *
 * Mesma filosofia de `usePacientes`: leitura reativa para a UI via Dexie.
 */

import { useLiveQuery } from "dexie-react-hooks";
import { db, type Sessao } from "@/lib/db";

/**
 * Lista as sessões de um paciente em ordem cronológica decrescente
 * (mais recente primeiro) — formato natural para uma linha do tempo.
 */
export function useSessoesDoPaciente(pacienteId: string): Sessao[] | undefined {
  return useLiveQuery(async () => {
    const sessoes = await db.sessoes
      .where("pacienteId")
      .equals(pacienteId)
      .toArray();
    // Ordena pela data do atendimento (desc); desempata pela criação.
    return sessoes.sort((a, b) => {
      if (a.data !== b.data) return a.data < b.data ? 1 : -1;
      return a.criadoEm < b.criadoEm ? 1 : -1;
    });
  }, [pacienteId]);
}

/**
 * Observa uma única sessão pelo id (reativo a edições).
 * `undefined` = carregando; `null` = não encontrada; objeto = existente.
 */
export function useSessao(id: string): Sessao | null | undefined {
  return useLiveQuery(async () => (await db.sessoes.get(id)) ?? null, [id]);
}
