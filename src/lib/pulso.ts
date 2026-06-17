/**
 * pulso.ts — Dados de domínio do diagnóstico de pulso (MTC).
 *
 * Centraliza o mapeamento clássico das 6 posições do pulso radial (Cun/Guan/Chi
 * em cada punho) para os órgãos/vísceras, em dois níveis de profundidade
 * (superficial = Yang/víscera; profundo = Yin/órgão), além da lista de
 * qualidades de pulso usadas como chips. Manter isso fora dos componentes
 * permite ajustar a "escola"/mapeamento num só lugar.
 */

import type { Punho, PosicaoPulso, NivelPulso, FluxoEnergetico } from "@/lib/db";

/** Definição de uma posição do pulso e os órgãos/elemento associados. */
export interface DefinicaoPosicao {
  punho: Punho;
  posicao: PosicaoPulso;
  /** Órgão/víscera sentido no nível superficial (Yang). */
  superficial: string;
  /** Órgão sentido no nível profundo (Yin). */
  profundo: string;
  /** Elemento (Wu Xing) associado à posição. */
  elemento: string;
}

/** Rótulos legíveis das posições (do punho em direção ao cotovelo). */
export const ROTULO_POSICAO: Record<PosicaoPulso, string> = {
  cun: "Cun (polegar)",
  guan: "Guan (meio)",
  chi: "Chi (cotovelo)",
};

/** Rótulos dos punhos. */
export const ROTULO_PUNHO: Record<Punho, string> = {
  esquerdo: "Mão esquerda",
  direito: "Mão direita",
};

/** Rótulos dos níveis de profundidade. */
export const ROTULO_NIVEL: Record<NivelPulso, string> = {
  superficial: "Superficial (Yang)",
  profundo: "Profundo (Yin)",
};

/**
 * Mapeamento clássico das 6 posições. Esquerda relaciona-se a Coração, Fígado e
 * Rim (Yin); direita a Pulmão, Baço-Pâncreas e Rim (Yang)/Mingmen.
 */
export const POSICOES_PULSO: DefinicaoPosicao[] = [
  { punho: "esquerdo", posicao: "cun", superficial: "Intestino Delgado", profundo: "Coração", elemento: "Fogo" },
  { punho: "esquerdo", posicao: "guan", superficial: "Vesícula Biliar", profundo: "Fígado", elemento: "Madeira" },
  { punho: "esquerdo", posicao: "chi", superficial: "Bexiga", profundo: "Rim (Yin)", elemento: "Água" },
  { punho: "direito", posicao: "cun", superficial: "Intestino Grosso", profundo: "Pulmão", elemento: "Metal" },
  { punho: "direito", posicao: "guan", superficial: "Estômago", profundo: "Baço-Pâncreas", elemento: "Terra" },
  { punho: "direito", posicao: "chi", superficial: "Triplo Aquecedor", profundo: "Rim (Yang)", elemento: "Água" },
];

/** Estados de fluxo energético (rótulos para os chips). */
export const FLUXOS: { valor: FluxoEnergetico; rotulo: string }[] = [
  { valor: "deficiente", rotulo: "Deficiente" },
  { valor: "normal", rotulo: "Normal" },
  { valor: "excessivo", rotulo: "Excessivo" },
  { valor: "estagnado", rotulo: "Estagnado" },
  { valor: "rebelde", rotulo: "Rebelde" },
];

/** Rótulo legível de um fluxo energético. */
export function rotuloFluxo(fluxo?: FluxoEnergetico): string | null {
  return FLUXOS.find((f) => f.valor === fluxo)?.rotulo ?? null;
}

/** Chave de uma posição (sem nível) no MapaEstadoPosicao. */
export function chavePosicao(punho: Punho, posicao: PosicaoPulso): string {
  return `${punho}-${posicao}`;
}

/**
 * Qualidades de pulso mais usadas na prática (subconjunto dos 28 pulsos
 * clássicos). Servem como chips de seleção rápida durante o atendimento.
 */
export const QUALIDADES_PULSO: string[] = [
  "Flutuante",
  "Profundo",
  "Lento",
  "Rápido",
  "Vazio",
  "Cheio",
  "Escorregadio",
  "Rugoso",
  "Em corda",
  "Tenso",
  "Fino",
  "Amplo",
  "Fraco",
  "Forte",
];

/** Monta a chave única de uma leitura no `MapaPulso`. */
export function chavePulso(
  punho: Punho,
  posicao: PosicaoPulso,
  nivel: NivelPulso,
): string {
  return `${punho}-${posicao}-${nivel}`;
}
