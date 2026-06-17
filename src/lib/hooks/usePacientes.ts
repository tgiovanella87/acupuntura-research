/**
 * hooks/usePacientes.ts — Acesso reativo (live queries) a pacientes.
 *
 * `useLiveQuery` re-renderiza automaticamente quando o IndexedDB muda, então a
 * UI fica sempre sincronizada sem gerência manual de estado. Hooks ficam à
 * parte dos repositórios para separar "leitura reativa para a tela" de
 * "operações de escrita".
 */

import { useLiveQuery } from "dexie-react-hooks";
import { db, type Paciente } from "@/lib/db";

/**
 * Lista pacientes em ordem alfabética, com filtro opcional por nome.
 * Retorna `undefined` enquanto a primeira consulta ainda não resolveu —
 * útil para distinguir "carregando" de "lista vazia".
 */
export function usePacientes(busca = ""): Paciente[] | undefined {
  return useLiveQuery(async () => {
    const termo = busca.trim().toLowerCase();
    const todos = await db.pacientes.orderBy("nome").toArray();
    if (!termo) return todos;
    return todos.filter((p) => p.nome.toLowerCase().includes(termo));
  }, [busca]);
}

/**
 * Observa um único paciente pelo id (reativo a edições).
 * Convenção: `undefined` = ainda carregando; `null` = não encontrado;
 * objeto = paciente existente. Isso permite à UI distinguir os três estados.
 */
export function usePaciente(id: string): Paciente | null | undefined {
  return useLiveQuery(async () => (await db.pacientes.get(id)) ?? null, [id]);
}
