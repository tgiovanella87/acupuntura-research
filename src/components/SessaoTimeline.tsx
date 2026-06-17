"use client";

/**
 * SessaoTimeline — Linha do tempo das sessões de um paciente.
 *
 * Apresenta as sessões da mais recente para a mais antiga, cada uma como um
 * cartão clicável que leva ao detalhe. Mostra um resumo (data, padrão, pontos)
 * para leitura rápida do histórico.
 */

import Link from "next/link";
import type { Sessao } from "@/lib/db";
import { formatarData } from "@/lib/formato";
import { Vazio } from "@/components/ui";

export function SessaoTimeline({
  pacienteId,
  sessoes,
}: {
  pacienteId: string;
  sessoes: Sessao[] | undefined;
}) {
  if (sessoes === undefined) {
    return <p className="text-center text-sm text-stone-400">Carregando…</p>;
  }
  if (sessoes.length === 0) {
    return <Vazio>Nenhuma sessão registrada. Toque em “Nova sessão”.</Vazio>;
  }

  return (
    <ul className="space-y-2">
      {sessoes.map((s) => (
        <li key={s.id}>
          <Link
            href={`/pacientes/${pacienteId}/sessoes/${s.id}`}
            className="block rounded-xl border border-stone-200 bg-white p-4 shadow-sm transition hover:border-primary/40"
          >
            <div className="flex items-center justify-between">
              <span className="font-medium text-primary">{formatarData(s.data)}</span>
              {s.pontos.length > 0 && (
                <span className="text-xs text-stone-400">
                  {s.pontos.length} ponto{s.pontos.length > 1 ? "s" : ""}
                </span>
              )}
            </div>
            {s.queixaPrincipal && (
              <p className="mt-1 line-clamp-2 text-sm text-stone-600">{s.queixaPrincipal}</p>
            )}
            {s.padrao && (
              <p className="mt-1 text-xs text-stone-500">Padrão: {s.padrao}</p>
            )}
          </Link>
        </li>
      ))}
    </ul>
  );
}
