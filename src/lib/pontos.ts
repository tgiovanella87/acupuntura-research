/**
 * pontos.ts — Catálogo dos pontos de acupuntura (MTC) no sistema de
 * nomenclatura francês/brasileiro (sigla do meridiano + número).
 *
 * Os pontos clássicos formam um conjunto fechado e numerado sequencialmente
 * por meridiano, então o catálogo (361 pontos) é GERADO a partir das contagens
 * — não precisa ser digitado um a um. Isso mantém a validação simples e exata.
 * A entrada livre continua possível na UI para pontos Extras, auriculares etc.
 */

/** Meridiano/vaso e quantidade de pontos clássicos. */
export interface Meridiano {
  sigla: string;
  nome: string;
  pontos: number;
}

/** Os 14 canais clássicos (12 meridianos + 2 vasos), total de 361 pontos. */
export const MERIDIANOS: Meridiano[] = [
  { sigla: "P", nome: "Pulmão", pontos: 11 },
  { sigla: "IG", nome: "Intestino Grosso", pontos: 20 },
  { sigla: "E", nome: "Estômago", pontos: 45 },
  { sigla: "BP", nome: "Baço-Pâncreas", pontos: 21 },
  { sigla: "C", nome: "Coração", pontos: 9 },
  { sigla: "ID", nome: "Intestino Delgado", pontos: 19 },
  { sigla: "B", nome: "Bexiga", pontos: 67 },
  { sigla: "R", nome: "Rim", pontos: 27 },
  { sigla: "CS", nome: "Circulação-Sexo (Pericárdio)", pontos: 9 },
  { sigla: "TA", nome: "Triplo Aquecedor", pontos: 23 },
  { sigla: "VB", nome: "Vesícula Biliar", pontos: 44 },
  { sigla: "F", nome: "Fígado", pontos: 14 },
  { sigla: "VG", nome: "Vaso Governador", pontos: 28 },
  { sigla: "VC", nome: "Vaso Concepção", pontos: 24 },
];

/** Aliases aceitos na digitação (ex.: PC = Pericárdio → CS Circulação-Sexo). */
const ALIASES: Record<string, string> = { PC: "CS" };

/** Catálogo completo de códigos válidos, na ordem dos meridianos. */
export const PONTOS_CATALOGO: string[] = MERIDIANOS.flatMap((m) =>
  Array.from({ length: m.pontos }, (_, i) => `${m.sigla}${i + 1}`),
);

const SET_CATALOGO = new Set(PONTOS_CATALOGO);

/** Lista os códigos de um meridiano pela sigla (ex.: "VB" → VB1…VB44). */
export function pontosDoMeridiano(sigla: string): string[] {
  const m = MERIDIANOS.find((x) => x.sigla === sigla);
  if (!m) return [];
  return Array.from({ length: m.pontos }, (_, i) => `${m.sigla}${i + 1}`);
}

/**
 * Normaliza o texto digitado: se parecer um código de meridiano (letras +
 * número), padroniza para maiúsculas sem espaço (ex.: "ig 4" → "IG4"). Texto
 * livre (Extras, auriculares como "Yintang") é preservado como digitado.
 */
export function normalizarPonto(texto: string): string {
  const t = texto.trim();
  if (/^[A-Za-z]{1,3}\s*\d{1,2}$/.test(t)) {
    return t.toUpperCase().replace(/\s+/g, "");
  }
  return t;
}

/** Indica se o código pertence ao catálogo clássico. */
export function pontoValido(codigo: string): boolean {
  return SET_CATALOGO.has(normalizarPonto(codigo));
}

/** Nome do meridiano de um código (ou null se for ponto livre/desconhecido). */
export function nomeMeridiano(codigo: string): string | null {
  const m = normalizarPonto(codigo).match(/^([A-Z]{1,3})\d+$/);
  if (!m) return null;
  const sigla = ALIASES[m[1]] ?? m[1];
  return MERIDIANOS.find((x) => x.sigla === sigla)?.nome ?? null;
}

/**
 * Sugere códigos do catálogo a partir do prefixo digitado, ignorando os já
 * selecionados. Só sugere quando a entrada tem cara de código (letras + dígitos
 * opcionais); texto livre não gera sugestões.
 */
export function sugerirPontos(
  entrada: string,
  jaSelecionados: string[] = [],
  limite = 8,
): string[] {
  let prefixo = entrada.trim().toUpperCase().replace(/\s+/g, "");
  if (!/^[A-Z]{1,3}\d*$/.test(prefixo)) return [];
  for (const [alias, canonico] of Object.entries(ALIASES)) {
    if (prefixo.startsWith(alias)) {
      prefixo = canonico + prefixo.slice(alias.length);
      break;
    }
  }
  const selecionados = new Set(jaSelecionados.map((s) => s.toUpperCase()));
  return PONTOS_CATALOGO.filter(
    (p) => p.startsWith(prefixo) && !selecionados.has(p),
  ).slice(0, limite);
}
