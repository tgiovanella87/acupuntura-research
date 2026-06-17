"use client";

/**
 * DialogoConfirmacao — Confirmação em bottom sheet (estilo app mobile), em
 * pt-BR, substituindo o `window.confirm` nativo (cujos botões seguem o idioma
 * do navegador). Componente controlado: o pai decide quando abrir e o que
 * fazer ao confirmar/cancelar. Reaproveita as animações de PulsoMapa.
 */

import { useEffect } from "react";

interface Props {
  aberto: boolean;
  titulo: string;
  mensagem?: string;
  rotuloConfirmar?: string;
  rotuloCancelar?: string;
  /** Aplica o estilo destrutivo (vermelho) ao botão de confirmar. */
  perigo?: boolean;
  onConfirmar: () => void;
  onCancelar: () => void;
}

export function DialogoConfirmacao({
  aberto,
  titulo,
  mensagem,
  rotuloConfirmar = "Confirmar",
  rotuloCancelar = "Cancelar",
  perigo = false,
  onConfirmar,
  onCancelar,
}: Props) {
  // Enquanto aberto: fecha no Esc (= cancelar) e trava o scroll do fundo.
  useEffect(() => {
    if (!aberto) return;
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancelar();
    };
    document.addEventListener("keydown", aoTeclar);
    const overflowAnterior = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", aoTeclar);
      document.body.style.overflow = overflowAnterior;
    };
  }, [aberto, onCancelar]);

  if (!aberto) return null;

  const estiloConfirmar = perigo
    ? "bg-red-600 hover:bg-red-700"
    : "bg-primary hover:bg-primary-dark";

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={onCancelar} // clique no backdrop cancela
      className="animate-backdrop-in fixed inset-0 z-50 flex items-end justify-center bg-black/40"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-sheet-in w-full max-w-sm rounded-t-3xl bg-stone-50 p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl"
      >
        {/* Alça de arraste */}
        <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-stone-300" />

        <h2 className="text-base font-semibold text-stone-800">{titulo}</h2>
        {mensagem && <p className="mt-1 text-sm text-stone-500">{mensagem}</p>}

        <div className="mt-5 space-y-2">
          <button
            type="button"
            onClick={onConfirmar}
            className={`w-full rounded-xl py-3 text-sm font-semibold text-white transition ${estiloConfirmar}`}
          >
            {rotuloConfirmar}
          </button>
          <button
            type="button"
            onClick={onCancelar}
            className="w-full rounded-xl border border-stone-300 bg-white py-3 text-sm font-medium text-stone-600 transition hover:bg-stone-100"
          >
            {rotuloCancelar}
          </button>
        </div>
      </div>
    </div>
  );
}
