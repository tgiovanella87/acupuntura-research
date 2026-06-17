/**
 * repositorios/sessoes.ts — Operações de dados (CRUD) de Sessao.
 *
 * Espelha o padrão de `pacientes.ts`: encapsula o acesso ao Dexie e as regras
 * de id/carimbo. Uma sessão sempre pertence a um paciente (`pacienteId`).
 */

import { db, type Sessao } from "@/lib/db";

/** Dados editáveis de uma sessão (sem campos gerenciados pelo sistema). */
export type DadosSessao = Omit<Sessao, "id" | "criadoEm">;

/** Gera um identificador único (disponível em navegadores modernos). */
function novoId(): string {
  return crypto.randomUUID();
}

/** Cria uma sessão para um paciente e devolve o id gerado. */
export async function criarSessao(dados: DadosSessao): Promise<string> {
  const sessao: Sessao = {
    id: novoId(),
    ...dados,
    criadoEm: new Date().toISOString(),
  };
  await db.sessoes.add(sessao);
  return sessao.id;
}

/** Atualiza os campos de uma sessão existente. */
export async function atualizarSessao(
  id: string,
  dados: Partial<DadosSessao>,
): Promise<void> {
  await db.sessoes.update(id, dados);
}

/** Busca uma sessão pelo id (undefined se não existir). */
export async function obterSessao(id: string): Promise<Sessao | undefined> {
  return db.sessoes.get(id);
}

/** Remove uma sessão pelo id. */
export async function excluirSessao(id: string): Promise<void> {
  await db.sessoes.delete(id);
}
