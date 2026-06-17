/**
 * formato.ts — Funções utilitárias de formatação para exibição (pt-BR).
 */

/** Converte uma data ISO (yyyy-mm-dd) para o formato brasileiro dd/mm/aaaa. */
export function formatarData(iso?: string): string {
  if (!iso) return "—";
  // Interpreta como data local sem fuso para evitar deslocamento de um dia.
  const [ano, mes, dia] = iso.slice(0, 10).split("-");
  if (!ano || !mes || !dia) return "—";
  return `${dia}/${mes}/${ano}`;
}

/** Calcula a idade (em anos) a partir da data de nascimento ISO. */
export function calcularIdade(nascimentoIso?: string): number | null {
  if (!nascimentoIso) return null;
  const nasc = new Date(nascimentoIso);
  if (Number.isNaN(nasc.getTime())) return null;
  const hoje = new Date();
  let idade = hoje.getFullYear() - nasc.getFullYear();
  const m = hoje.getMonth() - nasc.getMonth();
  if (m < 0 || (m === 0 && hoje.getDate() < nasc.getDate())) idade--;
  return idade;
}

/** Data de hoje em ISO (yyyy-mm-dd), útil como valor padrão de formulários. */
export function hojeIso(): string {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Aplica a máscara de telefone brasileiro ao texto digitado.
 * Mantém só os dígitos (máx. 11) e formata progressivamente:
 *  - fixo:    (11) 1234-5678   (10 dígitos)
 *  - celular: (11) 91234-5678  (11 dígitos)
 * É idempotente — reaplicar sobre um valor já mascarado dá o mesmo resultado.
 */
export function mascaraTelefone(valor: string): string {
  const d = valor.replace(/\D/g, "").slice(0, 11);
  if (d.length === 0) return "";
  if (d.length <= 2) return `(${d}`;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}
