/**
 * db.ts — Camada de persistência local (IndexedDB via Dexie).
 *
 * Decisão de arquitetura: os dados de prontuário são SENSÍVEIS (saúde) e, por
 * escolha do produto, ficam exclusivamente no dispositivo do profissional.
 * Não há backend nem transmissão pela rede — atende privacidade/LGPD e permite
 * uso offline. Toda a modelagem de dados vive aqui; as telas nunca falam direto
 * com o Dexie (passam pelos repositórios em `repositorios/`).
 */

import Dexie, { type EntityTable } from "dexie";

/** Sexo biológico, relevante para o raciocínio clínico em MTC. */
export type Sexo = "feminino" | "masculino" | "outro";

/** Punho onde o pulso é palpado. */
export type Punho = "esquerdo" | "direito";

/** Posição do pulso na artéria radial (do punho em direção ao cotovelo). */
export type PosicaoPulso = "cun" | "guan" | "chi";

/**
 * Nível de profundidade da palpação: superficial (Yang/víscera oca) e
 * profundo (Yin/órgão pleno) — base do diagnóstico de pulso da MTC.
 */
export type NivelPulso = "superficial" | "profundo";

/**
 * Leitura de uma única posição+nível do pulso: qualidades classificadas
 * (chips) e uma observação livre complementar.
 */
export interface LeituraPulso {
  qualidades: string[];
  observacao?: string;
}

/**
 * Mapa de pulso de uma sessão. A chave combina punho, posição e nível
 * no formato `${punho}-${posicao}-${nivel}` (ver `lib/pulso.ts`), permitindo
 * registrar as 12 leituras (6 posições × 2 níveis) de forma esparsa — só o que
 * foi efetivamente palpado é gravado.
 */
export type MapaPulso = Record<string, LeituraPulso>;

/**
 * Estado energético do fluxo numa posição do pulso (avaliação qualitativa do
 * órgão associado). "Rebelde" = Qi subindo na direção errada (ex.: náusea).
 */
export type FluxoEnergetico =
  | "deficiente"
  | "normal"
  | "excessivo"
  | "estagnado"
  | "rebelde";

/**
 * Estado de uma POSIÇÃO do pulso (não do nível): o "gerenciador de Qi" —
 * intensidade do Qi (0–10) e o estado do fluxo energético do órgão.
 */
export interface EstadoPosicao {
  nivelQi?: number; // 0–10
  fluxo?: FluxoEnergetico;
}

/**
 * Mapa de estados por posição. Chave no formato `${punho}-${posicao}`
 * (sem o nível, pois Qi e fluxo descrevem o órgão/canal, não a profundidade).
 */
export type MapaEstadoPosicao = Record<string, EstadoPosicao>;

/**
 * Paciente — pessoa atendida pelo acupunturista.
 * Reúne dados de identificação e o histórico/antecedentes que contextualizam
 * todas as sessões (queixas crônicas, cirurgias, alergias, etc.).
 */
export interface Paciente {
  id: string;
  nome: string;
  dataNascimento?: string; // ISO (yyyy-mm-dd); opcional para não travar o cadastro rápido
  sexo?: Sexo;
  telefone?: string;
  email?: string;
  ocupacao?: string;
  historico?: string; // antecedentes, queixas crônicas, medicações em uso
  observacoes?: string;
  criadoEm: string; // ISO datetime
  atualizadoEm: string; // ISO datetime
}

/**
 * Sessao — registro de um atendimento, ancorado no paradigma energético
 * (MTC / corrente francesa). Os campos espelham os "Quatro Exames" e a conduta:
 * queixa → diagnóstico energético (língua, pulso, padrão) → pontos → evolução.
 */
export interface Sessao {
  id: string;
  pacienteId: string; // vínculo com o Paciente (indexado para busca rápida)
  data: string; // ISO (yyyy-mm-dd) do atendimento

  queixaPrincipal?: string; // de preferência nas palavras do próprio paciente
  anamnese?: string; // relato/cronologia do quadro nesta sessão

  // Diagnóstico energético (MTC)
  lingua?: string; // inspeção da língua (cor, saburra, forma)
  pulsos?: MapaPulso; // qualidades/observação por posição × nível
  pulsosPosicao?: MapaEstadoPosicao; // Nível de Qi e fluxo por posição
  pulso?: string; // observação geral do pulso (texto livre, complementar ao mapa)
  padrao?: string; // padrão/síndrome energético identificado
  cincoElementos?: string; // leitura por Cinco Elementos (opcional)

  pontos: string[]; // pontos agulhados (ex.: ["F3", "IG4", "E36"])

  conduta?: string; // técnica empregada, recomendações ao paciente
  evolucao?: string; // resposta ao tratamento / como o paciente reagiu
  observacoes?: string;

  criadoEm: string; // ISO datetime
}

/**
 * Banco local da aplicação. As declarações de tipo (`EntityTable`) dão
 * autocompletar e checagem nas operações de cada tabela.
 */
export class ProntuarioDB extends Dexie {
  pacientes!: EntityTable<Paciente, "id">;
  sessoes!: EntityTable<Sessao, "id">;

  constructor() {
    super("prontuario-acupuntura");

    // Schema v1. Apenas os campos indexados são listados; demais campos são
    // gravados normalmente. `pacienteId` e `data` ficam indexados para listar
    // o histórico de um paciente em ordem cronológica de forma eficiente.
    this.version(1).stores({
      pacientes: "id, nome, criadoEm",
      sessoes: "id, pacienteId, data, criadoEm",
    });
  }
}

/**
 * Instância única do banco (singleton). Como o IndexedDB só existe no
 * navegador, este módulo deve ser importado apenas em componentes client.
 */
export const db = new ProntuarioDB();
