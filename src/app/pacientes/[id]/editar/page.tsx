"use client";

/** Tela de edição dos dados de um paciente existente. */

import { useParams, useRouter } from "next/navigation";
import { usePaciente } from "@/lib/hooks/usePacientes";
import { atualizarPaciente, type DadosPaciente } from "@/lib/repositorios/pacientes";
import { PacienteForm } from "@/components/PacienteForm";
import { Header } from "@/components/ui";

export default function EditarPacientePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const paciente = usePaciente(id);

  async function salvar(dados: DadosPaciente) {
    await atualizarPaciente(id, dados);
    router.replace(`/pacientes/${id}`);
  }

  return (
    <>
      <Header titulo="Editar paciente" voltarHref={`/pacientes/${id}`} />
      <main className="flex-1">
        {paciente === undefined ? (
          <p className="p-4 text-center text-sm text-stone-400">Carregando…</p>
        ) : paciente === null ? (
          <p className="p-4 text-center text-sm text-stone-500">Paciente não encontrado.</p>
        ) : (
          <PacienteForm inicial={paciente} onSalvar={salvar} rotuloSalvar="Salvar alterações" />
        )}
      </main>
    </>
  );
}
