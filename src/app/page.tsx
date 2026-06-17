"use client";

/**
 * page.tsx (home) — Lista de pacientes com busca.
 *
 * É a porta de entrada do app: mostra todos os pacientes em ordem alfabética,
 * permite filtrar por nome e leva ao cadastro de um novo paciente.
 */

import { useState } from "react";
import Link from "next/link";
import { usePacientes } from "@/lib/hooks/usePacientes";
import { Header, BotaoLink, Vazio } from "@/components/ui";

export default function HomePage() {
  const [busca, setBusca] = useState("");
  const pacientes = usePacientes(busca);

  return (
    <>
      <Header titulo="Pacientes" />

      {/* Ação principal no topo */}
      <div className="border-b border-stone-200 bg-stone-50 p-4">
        <BotaoLink href="/pacientes/novo" className="block w-full">
          + Novo paciente
        </BotaoLink>
      </div>

      <main className="flex-1 space-y-4 p-4">
        {/* Campo de busca por nome */}
        <input
          type="search"
          inputMode="search"
          placeholder="Buscar paciente…"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 outline-none focus:border-primary focus:ring-2 focus:ring-primary/30"
        />

        {/* Estados: carregando / vazio / lista */}
        {pacientes === undefined ? (
          <p className="text-center text-sm text-stone-400">Carregando…</p>
        ) : pacientes.length === 0 ? (
          <Vazio>
            {busca
              ? "Nenhum paciente encontrado."
              : "Nenhum paciente cadastrado ainda. Toque em “Novo paciente” para começar."}
          </Vazio>
        ) : (
          <ul className="space-y-2">
            {pacientes.map((p) => (
              <li key={p.id}>
                <Link
                  href={`/pacientes/${p.id}`}
                  className="block rounded-xl border border-stone-200 bg-white px-4 py-3 shadow-sm transition hover:border-primary/40"
                >
                  <span className="font-medium text-stone-800">{p.nome}</span>
                  {p.telefone && (
                    <span className="block text-sm text-stone-500">{p.telefone}</span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>
    </>
  );
}
