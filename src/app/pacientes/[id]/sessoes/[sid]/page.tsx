"use client";

/**
 * Detalhe da sessão — visualização somente leitura, com opção de editar
 * (alterna para o mesmo SessaoForm) e de excluir.
 */

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSessao } from "@/lib/hooks/useSessoes";
import {
  atualizarSessao,
  excluirSessao,
  type DadosSessao,
} from "@/lib/repositorios/sessoes";
import { formatarData } from "@/lib/formato";
import { SessaoForm } from "@/components/SessaoForm";
import { PulsoResumo } from "@/components/PulsoMapa";
import { DialogoConfirmacao } from "@/components/DialogoConfirmacao";
import { Header, Botao } from "@/components/ui";

/** Retorna true se ao menos um dos valores tiver conteúdo. */
function algumPreenchido(...valores: (string | undefined)[]): boolean {
  return valores.some((v) => v?.trim());
}

/** Linha de exibição de um campo (só aparece se houver conteúdo). */
function Linha({ rotulo, valor }: { rotulo: string; valor?: string }) {
  if (!valor?.trim()) return null;
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wide text-stone-400">{rotulo}</p>
      <p className="whitespace-pre-wrap text-sm text-stone-700">{valor}</p>
    </div>
  );
}

export default function DetalheSessaoPage() {
  const { id, sid } = useParams<{ id: string; sid: string }>();
  const router = useRouter();
  const sessao = useSessao(sid);
  const [editando, setEditando] = useState(false);
  const [confirmandoExclusao, setConfirmandoExclusao] = useState(false);

  async function salvar(dados: DadosSessao) {
    await atualizarSessao(sid, dados);
    setEditando(false);
  }

  async function remover() {
    await excluirSessao(sid);
    router.replace(`/pacientes/${id}`);
  }

  if (sessao === undefined) {
    return (
      <>
        <Header titulo="Sessão" voltarHref={`/pacientes/${id}`} />
        <p className="p-4 text-center text-sm text-stone-400">Carregando…</p>
      </>
    );
  }
  if (sessao === null) {
    return (
      <>
        <Header titulo="Sessão" voltarHref={`/pacientes/${id}`} />
        <p className="p-4 text-center text-sm text-stone-500">Sessão não encontrada.</p>
      </>
    );
  }

  // Modo edição: reaproveita o mesmo formulário da criação.
  if (editando) {
    return (
      <>
        <Header
          titulo="Editar sessão"
          voltarHref={`/pacientes/${id}`}
          acao={
            <button
              onClick={() => setEditando(false)}
              className="rounded-lg px-3 py-1.5 text-xs hover:bg-white/15"
            >
              Cancelar
            </button>
          }
        />
        <main className="flex-1">
          <SessaoForm
            pacienteId={id}
            inicial={sessao}
            onSalvar={salvar}
            rotuloSalvar="Salvar alterações"
          />
        </main>
      </>
    );
  }

  // Modo leitura
  const temPulsos =
    Object.keys(sessao.pulsos ?? {}).length > 0 ||
    Object.keys(sessao.pulsosPosicao ?? {}).length > 0;

  return (
    <>
      <Header
        titulo={formatarData(sessao.data)}
        voltarHref={`/pacientes/${id}`}
        acao={
          <button
            onClick={() => setEditando(true)}
            className="rounded-lg bg-white/15 px-3 py-1.5 text-xs font-medium hover:bg-white/25"
          >
            Editar
          </button>
        }
      />

      <main className="flex-1 space-y-5 p-4">
        {algumPreenchido(sessao.queixaPrincipal, sessao.anamnese) && (
          <section className="space-y-3 rounded-xl border border-stone-200 bg-white p-4">
            <Linha rotulo="Queixa principal" valor={sessao.queixaPrincipal} />
            <Linha rotulo="Anamnese" valor={sessao.anamnese} />
          </section>
        )}

        {(algumPreenchido(sessao.lingua, sessao.pulso, sessao.padrao, sessao.cincoElementos) ||
          temPulsos) && (
          <section className="space-y-3 rounded-xl border border-stone-200 bg-white p-4">
            <Linha rotulo="Língua" valor={sessao.lingua} />
            {temPulsos && (
              <div>
                <p className="mb-1 text-xs font-medium uppercase tracking-wide text-stone-400">
                  Pulso
                </p>
                <PulsoResumo value={sessao.pulsos ?? {}} estados={sessao.pulsosPosicao} />
              </div>
            )}
            <Linha rotulo="Obs. geral do pulso" valor={sessao.pulso} />
            <Linha rotulo="Padrão / síndrome" valor={sessao.padrao} />
            <Linha rotulo="Cinco Elementos" valor={sessao.cincoElementos} />
          </section>
        )}

        {sessao.pontos.length > 0 && (
          <section className="rounded-xl border border-stone-200 bg-white p-4">
            <p className="mb-2 text-xs font-medium uppercase tracking-wide text-stone-400">
              Pontos agulhados
            </p>
            <div className="flex flex-wrap gap-2">
              {sessao.pontos.map((ponto, i) => (
                <span
                  key={`${ponto}-${i}`}
                  className="rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary"
                >
                  {ponto}
                </span>
              ))}
            </div>
          </section>
        )}

        {algumPreenchido(sessao.conduta, sessao.evolucao, sessao.observacoes) && (
          <section className="space-y-3 rounded-xl border border-stone-200 bg-white p-4">
            <Linha rotulo="Conduta" valor={sessao.conduta} />
            <Linha rotulo="Evolução" valor={sessao.evolucao} />
            <Linha rotulo="Observações" valor={sessao.observacoes} />
          </section>
        )}

        <div className="flex gap-3">
          <Botao variante="secundario" onClick={() => setEditando(true)} className="flex-1">
            Editar
          </Botao>
          <Botao
            variante="perigo"
            onClick={() => setConfirmandoExclusao(true)}
            className="flex-1"
          >
            Excluir
          </Botao>
        </div>
      </main>

      <DialogoConfirmacao
        aberto={confirmandoExclusao}
        perigo
        titulo="Excluir sessão?"
        mensagem="Esta sessão será removida permanentemente. Esta ação não pode ser desfeita."
        rotuloConfirmar="Excluir"
        onConfirmar={remover}
        onCancelar={() => setConfirmandoExclusao(false)}
      />
    </>
  );
}
