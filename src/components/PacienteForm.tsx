"use client";

/**
 * PacienteForm — Formulário de cadastro/edição de paciente.
 *
 * Componente controlado e reaproveitável: recebe os valores iniciais e um
 * callback `onSalvar`. Não conhece roteamento nem banco — quem usa decide o
 * que fazer ao salvar (criar ou atualizar). Mantém o componente testável e
 * desacoplado (responsabilidade única).
 */

import { useState } from "react";
import type { DadosPaciente } from "@/lib/repositorios/pacientes";
import { mascaraTelefone } from "@/lib/formato";
import { Campo, Area, Selecao, Botao } from "@/components/ui";

interface Props {
  inicial?: Partial<DadosPaciente>;
  onSalvar: (dados: DadosPaciente) => Promise<void> | void;
  rotuloSalvar?: string;
}

export function PacienteForm({ inicial, onSalvar, rotuloSalvar = "Salvar" }: Props) {
  const [dados, setDados] = useState<DadosPaciente>({
    nome: inicial?.nome ?? "",
    dataNascimento: inicial?.dataNascimento ?? "",
    sexo: inicial?.sexo,
    telefone: inicial?.telefone ?? "",
    email: inicial?.email ?? "",
    ocupacao: inicial?.ocupacao ?? "",
    historico: inicial?.historico ?? "",
    observacoes: inicial?.observacoes ?? "",
  });
  const [salvando, setSalvando] = useState(false);

  /** Atualiza um campo específico mantendo o restante do estado. */
  function set<K extends keyof DadosPaciente>(campo: K, valor: DadosPaciente[K]) {
    setDados((d) => ({ ...d, [campo]: valor }));
  }

  async function submeter(e: React.FormEvent) {
    e.preventDefault();
    if (!dados.nome.trim()) return; // nome é o único campo obrigatório
    setSalvando(true);
    try {
      await onSalvar({ ...dados, nome: dados.nome.trim() });
    } finally {
      setSalvando(false);
    }
  }

  return (
    <form onSubmit={submeter} className="space-y-4 p-4">
      <Campo
        label="Nome *"
        required
        value={dados.nome}
        onChange={(e) => set("nome", e.target.value)}
      />
      <Campo
        label="Data de nascimento"
        type="date"
        value={dados.dataNascimento}
        onChange={(e) => set("dataNascimento", e.target.value)}
      />
      <Selecao
        label="Sexo"
        value={dados.sexo ?? ""}
        onChange={(e) => set("sexo", (e.target.value || undefined) as DadosPaciente["sexo"])}
      >
        <option value="">—</option>
        <option value="feminino">Feminino</option>
        <option value="masculino">Masculino</option>
        <option value="outro">Outro</option>
      </Selecao>
      <Campo
        label="Telefone"
        type="tel"
        inputMode="tel"
        placeholder="(11) 91234-5678"
        maxLength={15}
        value={dados.telefone}
        onChange={(e) => set("telefone", mascaraTelefone(e.target.value))}
      />
      <Campo
        label="E-mail"
        type="email"
        inputMode="email"
        value={dados.email}
        onChange={(e) => set("email", e.target.value)}
      />
      <Campo
        label="Ocupação"
        value={dados.ocupacao}
        onChange={(e) => set("ocupacao", e.target.value)}
      />
      <Area
        label="Histórico / antecedentes"
        placeholder="Queixas crônicas, cirurgias, medicações em uso, alergias…"
        value={dados.historico}
        onChange={(e) => set("historico", e.target.value)}
      />
      <Area
        label="Observações"
        value={dados.observacoes}
        onChange={(e) => set("observacoes", e.target.value)}
      />

      <Botao type="submit" disabled={salvando} className="w-full">
        {salvando ? "Salvando…" : rotuloSalvar}
      </Botao>
    </form>
  );
}
