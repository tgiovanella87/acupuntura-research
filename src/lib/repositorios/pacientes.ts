/**
 * repositorios/pacientes.ts — Operações de dados (CRUD) de Paciente.
 *
 * Isola o acesso ao Dexie do resto do app (princípio de responsabilidade única
 * e inversão de dependência: as telas dependem desta API estável, não do banco).
 * Centraliza regras como geração de id e carimbo de datas.
 */

import { db, type Paciente } from "@/lib/db";

/** Dados editáveis de um paciente (sem campos gerenciados pelo sistema). */
export type DadosPaciente = Omit<Paciente, "id" | "criadoEm" | "atualizadoEm">;

/** Gera um identificador único (disponível em navegadores modernos). */
function novoId(): string {
  return crypto.randomUUID();
}

/** Momento atual em ISO, usado nos carimbos de criação/atualização. */
function agora(): string {
  return new Date().toISOString();
}

/** Cria um paciente e devolve o id gerado. */
export async function criarPaciente(dados: DadosPaciente): Promise<string> {
  const ts = agora();
  const paciente: Paciente = {
    id: novoId(),
    ...dados,
    criadoEm: ts,
    atualizadoEm: ts,
  };
  await db.pacientes.add(paciente);
  return paciente.id;
}

/** Atualiza os dados de um paciente, renovando o carimbo de atualização. */
export async function atualizarPaciente(
  id: string,
  dados: Partial<DadosPaciente>,
): Promise<void> {
  await db.pacientes.update(id, { ...dados, atualizadoEm: agora() });
}

/** Busca um paciente pelo id (undefined se não existir). */
export async function obterPaciente(id: string): Promise<Paciente | undefined> {
  return db.pacientes.get(id);
}

/**
 * Remove um paciente e, em cascata, todas as suas sessões — numa transação
 * para que o prontuário nunca fique com sessões órfãs.
 */
export async function excluirPaciente(id: string): Promise<void> {
  await db.transaction("rw", db.pacientes, db.sessoes, async () => {
    await db.sessoes.where("pacienteId").equals(id).delete();
    await db.pacientes.delete(id);
  });
}
