/**
 * ui.tsx — Primitivas de interface reutilizáveis (mobile-first).
 *
 * Componentes "burros" e sem estado: só recebem props e renderizam. Concentram
 * o estilo visual num lugar só, para manter as telas limpas e consistentes.
 */

import Link from "next/link";
import type {
  ReactNode,
  FormEvent,
  InputHTMLAttributes,
  TextareaHTMLAttributes,
  SelectHTMLAttributes,
  ButtonHTMLAttributes,
} from "react";

/**
 * Define a mensagem de validação nativa em português, conforme o tipo de erro.
 * Sem isso, o balão do navegador aparece no idioma da interface do usuário.
 */
function aplicarMensagemPtBr(e: FormEvent<HTMLInputElement>) {
  const el = e.currentTarget;
  if (el.validity.valueMissing) {
    el.setCustomValidity("Preencha este campo.");
  } else if (el.validity.typeMismatch) {
    el.setCustomValidity("Formato inválido.");
  } else if (el.validity.tooShort || el.validity.tooLong || el.validity.patternMismatch) {
    el.setCustomValidity("Valor inválido.");
  } else {
    el.setCustomValidity("");
  }
}

/** Limpa a validade customizada para revalidar a cada digitação. */
function limparMensagem(e: FormEvent<HTMLInputElement>) {
  e.currentTarget.setCustomValidity("");
}

/** Cabeçalho fixo no topo, com título e link de voltar opcional. */
export function Header({
  titulo,
  voltarHref,
  acao,
}: {
  titulo: string;
  voltarHref?: string;
  acao?: ReactNode;
}) {
  return (
    <header className="sticky top-0 z-10 flex items-center gap-2 bg-primary px-4 py-3 text-white shadow">
      {voltarHref && (
        <Link
          href={voltarHref}
          aria-label="Voltar"
          className="-ml-1 rounded-full p-1 text-xl leading-none hover:bg-white/15"
        >
          ‹
        </Link>
      )}
      <h1 className="flex-1 truncate text-lg font-semibold">{titulo}</h1>
      {acao}
    </header>
  );
}

/** Campo de texto de uma linha, com rótulo. */
export function Campo({
  label,
  ...props
}: { label: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-stone-600">{label}</span>
      <input
        lang="pt-BR"
        // Mensagens de validação nativas em pt-BR (o navegador, por padrão,
        // usa o idioma da sua interface). Limpamos a validade customizada a
        // cada digitação para não "grudar" a mensagem.
        onInvalid={aplicarMensagemPtBr}
        onInput={limparMensagem}
        className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-stone-800 outline-none focus:border-primary focus:ring-2 focus:ring-primary/30"
        {...props}
      />
    </label>
  );
}

/** Campo de texto multilinha, com rótulo — usado nos campos clínicos longos. */
export function Area({
  label,
  ...props
}: { label: string } & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-stone-600">{label}</span>
      <textarea
        rows={3}
        className="w-full resize-y rounded-lg border border-stone-300 bg-white px-3 py-2 text-stone-800 outline-none focus:border-primary focus:ring-2 focus:ring-primary/30"
        {...props}
      />
    </label>
  );
}

/** Seleção simples, com rótulo. */
export function Selecao({
  label,
  children,
  ...props
}: { label: string; children: ReactNode } & SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-stone-600">{label}</span>
      <select
        className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-stone-800 outline-none focus:border-primary focus:ring-2 focus:ring-primary/30"
        {...props}
      >
        {children}
      </select>
    </label>
  );
}

/** Agrupa campos relacionados sob um título de seção (ex.: "Diagnóstico"). */
export function Secao({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <fieldset className="space-y-3 rounded-xl border border-stone-200 bg-white p-4">
      <legend className="px-1 text-sm font-semibold text-primary">{titulo}</legend>
      {children}
    </fieldset>
  );
}

type VarianteBotao = "primario" | "secundario" | "perigo";

const estilosBotao: Record<VarianteBotao, string> = {
  primario: "bg-primary text-white hover:bg-primary-dark",
  secundario: "border border-stone-300 bg-white text-stone-700 hover:bg-stone-50",
  perigo: "border border-red-300 bg-white text-red-600 hover:bg-red-50",
};

/** Botão de ação. */
export function Botao({
  variante = "primario",
  className = "",
  ...props
}: { variante?: VarianteBotao } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={`rounded-lg px-4 py-2.5 text-sm font-medium transition disabled:opacity-50 ${estilosBotao[variante]} ${className}`}
      {...props}
    />
  );
}

/** Botão que é, na verdade, um link (mesma aparência do Botao). */
export function BotaoLink({
  href,
  variante = "primario",
  children,
  className = "",
}: {
  href: string;
  variante?: VarianteBotao;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={`inline-block rounded-lg px-4 py-2.5 text-center text-sm font-medium transition ${estilosBotao[variante]} ${className}`}
    >
      {children}
    </Link>
  );
}

/** Estado vazio / placeholder amigável. */
export function Vazio({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-stone-300 bg-white px-4 py-10 text-center text-sm text-stone-500">
      {children}
    </div>
  );
}
