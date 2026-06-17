"use client";

/**
 * SessaoForm — Formulário de registro/edição de uma sessão de atendimento.
 *
 * A organização das seções segue o raciocínio clínico da MTC (corrente
 * energética/francesa): Queixa → Diagnóstico energético (língua, pulso,
 * padrão, cinco elementos) → Pontos agulhados → Conduta/Evolução.
 *
 * Os pontos agulhados são escolhidos via SeletorPontos (autocomplete sobre o
 * catálogo clássico, com entrada livre para Extras/auriculares).
 */

import { useState } from "react";
import type { DadosSessao } from "@/lib/repositorios/sessoes";
import type { MapaPulso, MapaEstadoPosicao } from "@/lib/db";
import { hojeIso } from "@/lib/formato";
import { Campo, Area, Secao, Botao } from "@/components/ui";
import { PulsoMapa } from "@/components/PulsoMapa";
import { SeletorPontos } from "@/components/SeletorPontos";

interface Props {
  pacienteId: string;
  inicial?: Partial<DadosSessao>;
  onSalvar: (dados: DadosSessao) => Promise<void> | void;
  rotuloSalvar?: string;
}

export function SessaoForm({
  pacienteId,
  inicial,
  onSalvar,
  rotuloSalvar = "Salvar sessão",
}: Props) {
  const [data, setData] = useState(inicial?.data ?? hojeIso());
  const [queixaPrincipal, setQueixa] = useState(inicial?.queixaPrincipal ?? "");
  const [anamnese, setAnamnese] = useState(inicial?.anamnese ?? "");
  const [lingua, setLingua] = useState(inicial?.lingua ?? "");
  const [pulsos, setPulsos] = useState<MapaPulso>(inicial?.pulsos ?? {});
  const [pulsosPosicao, setPulsosPosicao] = useState<MapaEstadoPosicao>(
    inicial?.pulsosPosicao ?? {},
  );
  const [pulso, setPulso] = useState(inicial?.pulso ?? "");
  const [padrao, setPadrao] = useState(inicial?.padrao ?? "");
  const [cincoElementos, setCincoElementos] = useState(inicial?.cincoElementos ?? "");
  const [pontos, setPontos] = useState<string[]>(inicial?.pontos ?? []);
  const [conduta, setConduta] = useState(inicial?.conduta ?? "");
  const [evolucao, setEvolucao] = useState(inicial?.evolucao ?? "");
  const [observacoes, setObservacoes] = useState(inicial?.observacoes ?? "");
  const [salvando, setSalvando] = useState(false);

  async function submeter(e: React.FormEvent) {
    e.preventDefault();
    setSalvando(true);
    try {
      await onSalvar({
        pacienteId,
        data,
        queixaPrincipal,
        anamnese,
        lingua,
        pulsos,
        pulsosPosicao,
        pulso,
        padrao,
        cincoElementos,
        pontos,
        conduta,
        evolucao,
        observacoes,
      });
    } finally {
      setSalvando(false);
    }
  }

  return (
    <form onSubmit={submeter} className="space-y-4 p-4">
      <Campo
        label="Data da sessão"
        type="date"
        required
        value={data}
        onChange={(e) => setData(e.target.value)}
      />

      <Secao titulo="Queixa">
        <Area
          label="Queixa principal"
          placeholder="De preferência nas palavras do paciente"
          value={queixaPrincipal}
          onChange={(e) => setQueixa(e.target.value)}
        />
        <Area
          label="Anamnese / relato"
          placeholder="Cronologia do quadro, fatores de melhora/piora…"
          value={anamnese}
          onChange={(e) => setAnamnese(e.target.value)}
        />
      </Secao>

      <Secao titulo="Diagnóstico energético">
        <Area
          label="Língua"
          placeholder="Cor, saburra, forma…"
          value={lingua}
          onChange={(e) => setLingua(e.target.value)}
        />
        <div>
          <span className="mb-1 block text-sm font-medium text-stone-600">Pulso</span>
          <p className="mb-2 text-xs text-stone-400">
            Toque numa posição para registrar as qualidades (superficial e profundo).
          </p>
          <PulsoMapa
            value={pulsos}
            onChange={setPulsos}
            estados={pulsosPosicao}
            onChangeEstados={setPulsosPosicao}
          />
        </div>
        <Area
          label="Observação geral do pulso"
          placeholder="Ritmo, força global, achados não ligados a uma posição…"
          value={pulso}
          onChange={(e) => setPulso(e.target.value)}
        />
        <Campo
          label="Padrão / síndrome"
          placeholder="Ex.: Deficiência de Qi do Baço"
          value={padrao}
          onChange={(e) => setPadrao(e.target.value)}
        />
        <Campo
          label="Cinco Elementos (opcional)"
          value={cincoElementos}
          onChange={(e) => setCincoElementos(e.target.value)}
        />
      </Secao>

      <Secao titulo="Pontos">
        <span className="block text-sm font-medium text-stone-600">Pontos agulhados</span>
        <SeletorPontos value={pontos} onChange={setPontos} />
      </Secao>

      <Secao titulo="Conduta e evolução">
        <Area
          label="Conduta"
          placeholder="Técnica empregada, moxa, recomendações…"
          value={conduta}
          onChange={(e) => setConduta(e.target.value)}
        />
        <Area
          label="Evolução"
          placeholder="Como o paciente respondeu ao tratamento"
          value={evolucao}
          onChange={(e) => setEvolucao(e.target.value)}
        />
        <Area
          label="Observações"
          value={observacoes}
          onChange={(e) => setObservacoes(e.target.value)}
        />
      </Secao>

      <Botao type="submit" disabled={salvando} className="w-full">
        {salvando ? "Salvando…" : rotuloSalvar}
      </Botao>
    </form>
  );
}
