"use client";

/**
 * Ficha do paciente — dados pessoais, histórico e linha do tempo de sessões.
 */

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { usePaciente } from "@/lib/hooks/usePacientes";
import { useSessoesDoPaciente } from "@/lib/hooks/useSessoes";
import { excluirPaciente } from "@/lib/repositorios/pacientes";
import { formatarData, calcularIdade } from "@/lib/formato";
import { SessaoTimeline } from "@/components/SessaoTimeline";
import { DialogoConfirmacao } from "@/components/DialogoConfirmacao";
import { Header, BotaoLink, Botao } from "@/components/ui";

export default function FichaPacientePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const paciente = usePaciente(id);
  const sessoes = useSessoesDoPaciente(id);
  const [confirmandoExclusao, setConfirmandoExclusao] = useState(false);

  /** Exclui o paciente (e suas sessões) após confirmação no diálogo. */
  async function remover() {
    await excluirPaciente(id);
    router.replace("/");
  }

  if (paciente === undefined) {
    return (
      <>
        <Header titulo="Paciente" voltarHref="/" />
        <p className="p-4 text-center text-sm text-stone-400">Carregando…</p>
      </>
    );
  }

  if (paciente === null) {
    // useLiveQuery devolve null quando o registro não existe (ex.: já excluído).
    return (
      <>
        <Header titulo="Paciente" voltarHref="/" />
        <p className="p-4 text-center text-sm text-stone-500">Paciente não encontrado.</p>
      </>
    );
  }

  const idade = calcularIdade(paciente.dataNascimento);

  return (
    <>
      <Header
        titulo={paciente.nome}
        voltarHref="/"
        acao={
          <BotaoLink
            href={`/pacientes/${id}/editar`}
            variante="secundario"
            className="!px-3 !py-1.5 text-xs"
          >
            Editar
          </BotaoLink>
        }
      />

      {/* Ação principal no topo */}
      <div className="border-b border-stone-200 bg-stone-50 p-4">
        <BotaoLink href={`/pacientes/${id}/sessoes/nova`} className="block w-full">
          + Nova sessão
        </BotaoLink>
      </div>

      <main className="flex-1 space-y-5 p-4">
        {/* Resumo dos dados pessoais */}
        <section className="space-y-1 rounded-xl border border-stone-200 bg-white p-4 text-sm">
          {paciente.dataNascimento && (
            <p>
              <span className="text-stone-500">Nascimento: </span>
              {formatarData(paciente.dataNascimento)}
              {idade !== null && ` (${idade} anos)`}
            </p>
          )}
          {paciente.telefone && (
            <p>
              <span className="text-stone-500">Telefone: </span>
              {paciente.telefone}
            </p>
          )}
          {paciente.email && (
            <p>
              <span className="text-stone-500">E-mail: </span>
              {paciente.email}
            </p>
          )}
          {paciente.ocupacao && (
            <p>
              <span className="text-stone-500">Ocupação: </span>
              {paciente.ocupacao}
            </p>
          )}
          {paciente.historico && (
            <p className="whitespace-pre-wrap pt-2">
              <span className="text-stone-500">Histórico: </span>
              {paciente.historico}
            </p>
          )}
          {paciente.observacoes && (
            <p className="whitespace-pre-wrap pt-1">
              <span className="text-stone-500">Obs.: </span>
              {paciente.observacoes}
            </p>
          )}
        </section>

        {/* Linha do tempo de sessões */}
        <section className="space-y-2">
          <h2 className="text-sm font-semibold text-stone-600">Sessões</h2>
          <SessaoTimeline pacienteId={id} sessoes={sessoes} />
        </section>

        <Botao
          variante="perigo"
          onClick={() => setConfirmandoExclusao(true)}
          className="w-full"
        >
          Excluir paciente
        </Botao>
      </main>

      <DialogoConfirmacao
        aberto={confirmandoExclusao}
        perigo
        titulo="Excluir paciente?"
        mensagem="O paciente e TODAS as suas sessões serão removidos. Esta ação não pode ser desfeita."
        rotuloConfirmar="Excluir"
        onConfirmar={remover}
        onCancelar={() => setConfirmandoExclusao(false)}
      />
    </>
  );
}
