"use client";

/** Tela de registro de uma nova sessão para um paciente. */

import { useParams, useRouter } from "next/navigation";
import { criarSessao, type DadosSessao } from "@/lib/repositorios/sessoes";
import { SessaoForm } from "@/components/SessaoForm";
import { Header } from "@/components/ui";

export default function NovaSessaoPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  async function salvar(dados: DadosSessao) {
    await criarSessao(dados);
    // Volta para a ficha do paciente, onde a sessão aparece na linha do tempo.
    router.replace(`/pacientes/${id}`);
  }

  return (
    <>
      <Header titulo="Nova sessão" voltarHref={`/pacientes/${id}`} />
      <main className="flex-1">
        <SessaoForm pacienteId={id} onSalvar={salvar} rotuloSalvar="Registrar sessão" />
      </main>
    </>
  );
}
