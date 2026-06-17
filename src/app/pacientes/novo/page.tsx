"use client";

/** Tela de cadastro de um novo paciente. */

import { useRouter } from "next/navigation";
import { criarPaciente, type DadosPaciente } from "@/lib/repositorios/pacientes";
import { PacienteForm } from "@/components/PacienteForm";
import { Header } from "@/components/ui";

export default function NovoPacientePage() {
  const router = useRouter();

  async function salvar(dados: DadosPaciente) {
    const id = await criarPaciente(dados);
    // Após criar, abre a ficha do paciente recém-cadastrado.
    router.replace(`/pacientes/${id}`);
  }

  return (
    <>
      <Header titulo="Novo paciente" voltarHref="/" />
      <main className="flex-1">
        <PacienteForm onSalvar={salvar} rotuloSalvar="Cadastrar" />
      </main>
    </>
  );
}
