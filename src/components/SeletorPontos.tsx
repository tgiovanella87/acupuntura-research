"use client";

/**
 * SeletorPontos — Entrada de pontos agulhados com autocomplete sobre o catálogo
 * clássico da MTC (sistema francês/brasileiro), mantendo entrada livre para
 * pontos Extras/auriculares. Inclui também um atalho "por meridiano": um bottom
 * sheet onde se escolhe o meridiano e marcam-se os pontos numa grade.
 *
 * Os pontos viram chips removíveis. Componente controlado: recebe `value` e
 * devolve via `onChange`.
 */

import { useEffect, useMemo, useState } from "react";
import {
  MERIDIANOS,
  sugerirPontos,
  normalizarPonto,
  pontoValido,
  nomeMeridiano,
  pontosDoMeridiano,
} from "@/lib/pontos";

export function SeletorPontos({
  value,
  onChange,
}: {
  value: string[];
  onChange: (pontos: string[]) => void;
}) {
  const [texto, setTexto] = useState("");
  const [navAberta, setNavAberta] = useState(false); // bottom sheet por meridiano
  const [siglaSel, setSiglaSel] = useState(MERIDIANOS[0].sigla);

  // Sugestões recalculadas a cada digitação, excluindo o que já foi escolhido.
  const sugestoes = useMemo(() => sugerirPontos(texto, value), [texto, value]);

  // Pontos do meridiano selecionado no navegador.
  const pontosDoCanal = useMemo(() => pontosDoMeridiano(siglaSel), [siglaSel]);

  // Enquanto o sheet está aberto: fecha no Esc e trava o scroll do fundo.
  useEffect(() => {
    if (!navAberta) return;
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === "Escape") setNavAberta(false);
    };
    document.addEventListener("keydown", aoTeclar);
    const overflowAnterior = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", aoTeclar);
      document.body.style.overflow = overflowAnterior;
    };
  }, [navAberta]);

  /** Adiciona um ponto (normalizado), evitando duplicatas, e limpa a entrada. */
  function adicionar(codigo: string) {
    const c = normalizarPonto(codigo);
    if (!c) return;
    if (!value.some((p) => p.toUpperCase() === c.toUpperCase())) {
      onChange([...value, c]);
    }
    setTexto("");
  }

  /** Alterna um ponto do catálogo (usado na grade do navegador). */
  function alternar(codigo: string) {
    if (value.includes(codigo)) {
      onChange(value.filter((p) => p !== codigo));
    } else {
      onChange([...value, codigo]);
    }
  }

  /** Remove um ponto pelo índice. */
  function remover(indice: number) {
    onChange(value.filter((_, i) => i !== indice));
  }

  function aoTeclar(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      if (texto.trim()) adicionar(texto);
      else if (sugestoes[0]) adicionar(sugestoes[0]);
    } else if (e.key === "Backspace" && !texto && value.length) {
      remover(value.length - 1);
    }
  }

  return (
    <div className="space-y-2">
      {/* Chips dos pontos já selecionados */}
      {value.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {value.map((ponto, i) => {
            const doCatalogo = pontoValido(ponto);
            return (
              <span
                key={`${ponto}-${i}`}
                title={nomeMeridiano(ponto) ?? "Ponto livre"}
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-sm font-medium ${
                  doCatalogo
                    ? "bg-primary/10 text-primary"
                    : "bg-stone-200 text-stone-600"
                }`}
              >
                {ponto}
                <button
                  type="button"
                  onClick={() => remover(i)}
                  aria-label={`Remover ${ponto}`}
                  className="leading-none opacity-60 hover:opacity-100"
                >
                  ✕
                </button>
              </span>
            );
          })}
        </div>
      )}

      {/* Campo de digitação + atalho por meridiano */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <input
            type="text"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            onKeyDown={aoTeclar}
            placeholder="Digite a sigla + número (ex.: E36) ou um ponto livre"
            className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-stone-800 outline-none focus:border-primary focus:ring-2 focus:ring-primary/30"
            autoComplete="off"
          />

          {sugestoes.length > 0 && (
            <ul className="absolute left-0 right-0 top-full z-20 mt-1 max-h-56 overflow-y-auto rounded-lg border border-stone-200 bg-white shadow-lg">
              {sugestoes.map((s) => (
                <li key={s}>
                  <button
                    type="button"
                    onClick={() => adicionar(s)}
                    className="flex w-full items-center justify-between px-3 py-2 text-left text-sm hover:bg-primary/5"
                  >
                    <span className="font-medium text-primary">{s}</span>
                    <span className="text-xs text-stone-400">{nomeMeridiano(s)}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <button
          type="button"
          onClick={() => setNavAberta(true)}
          className="shrink-0 rounded-lg border border-stone-300 bg-white px-3 text-sm font-medium text-stone-600 hover:border-primary/50"
        >
          Meridianos
        </button>
      </div>

      <p className="text-xs text-stone-400">
        Pontos do catálogo aparecem em destaque; outros (Extras, auriculares) são
        aceitos como texto livre.
      </p>

      {/* Bottom sheet: navegação por meridiano */}
      {navAberta && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setNavAberta(false)}
          className="animate-backdrop-in fixed inset-0 z-50 flex items-end justify-center bg-black/40"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-sheet-in flex max-h-[88vh] w-full max-w-sm flex-col overflow-hidden rounded-t-3xl bg-stone-50 shadow-2xl"
          >
            {/* Alça */}
            <div className="shrink-0 pt-2.5">
              <div className="mx-auto h-1.5 w-10 rounded-full bg-stone-300" />
            </div>

            {/* Cabeçalho */}
            <div className="flex shrink-0 items-center justify-between px-5 pb-2 pt-2">
              <p className="text-base font-semibold text-primary">Pontos por meridiano</p>
              <button
                type="button"
                onClick={() => setNavAberta(false)}
                aria-label="Fechar"
                className="-mr-1 rounded-full p-1.5 text-lg leading-none text-stone-400 hover:bg-stone-200 hover:text-stone-600"
              >
                ✕
              </button>
            </div>

            {/* Seletor de meridiano (rolagem horizontal) */}
            <div className="shrink-0 overflow-x-auto px-5 pb-3">
              <div className="flex gap-1.5">
                {MERIDIANOS.map((m) => (
                  <button
                    key={m.sigla}
                    type="button"
                    onClick={() => setSiglaSel(m.sigla)}
                    title={m.nome}
                    className={`shrink-0 rounded-full px-3 py-1 text-sm font-medium transition ${
                      m.sigla === siglaSel
                        ? "bg-primary text-white"
                        : "border border-stone-300 bg-white text-stone-600 hover:border-primary/50"
                    }`}
                  >
                    {m.sigla}
                  </button>
                ))}
              </div>
            </div>

            {/* Grade de pontos do meridiano selecionado */}
            <div className="flex-1 overflow-y-auto px-5 pb-2">
              <p className="mb-2 text-xs font-medium text-stone-500">
                {MERIDIANOS.find((m) => m.sigla === siglaSel)?.nome}
              </p>
              <div className="grid grid-cols-4 gap-2">
                {pontosDoCanal.map((codigo) => {
                  const sel = value.includes(codigo);
                  return (
                    <button
                      key={codigo}
                      type="button"
                      onClick={() => alternar(codigo)}
                      className={`rounded-lg border py-2 text-sm font-medium transition ${
                        sel
                          ? "border-primary bg-primary text-white"
                          : "border-stone-300 bg-white text-stone-700 hover:border-primary/50"
                      }`}
                    >
                      {codigo}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Rodapé */}
            <div className="shrink-0 px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-3">
              <button
                type="button"
                onClick={() => setNavAberta(false)}
                className="w-full rounded-xl bg-primary py-3 text-sm font-semibold text-white transition hover:bg-primary-dark"
              >
                Concluir
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
