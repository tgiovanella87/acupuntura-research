"use client";

/**
 * PulsoMapa — Entrada VISUAL do diagnóstico de pulso (MTC).
 *
 * Em vez de uma caixa de texto única, apresenta o mapa clássico das 6 posições
 * (Cun/Guan/Chi em cada punho). O profissional toca numa posição e registra,
 * para os níveis superficial e profundo, as qualidades do pulso (chips) e uma
 * observação livre. Posições já preenchidas ficam destacadas, dando uma leitura
 * rápida do estado de cada órgão.
 *
 * Componente controlado: recebe o `MapaPulso` atual e devolve as alterações via
 * `onChange`, sem conhecer banco nem roteamento.
 */

import { useEffect, useState } from "react";
import type {
  MapaPulso,
  LeituraPulso,
  MapaEstadoPosicao,
  EstadoPosicao,
  FluxoEnergetico,
  Punho,
  PosicaoPulso,
  NivelPulso,
} from "@/lib/db";
import {
  POSICOES_PULSO,
  QUALIDADES_PULSO,
  FLUXOS,
  rotuloFluxo,
  ROTULO_POSICAO,
  ROTULO_PUNHO,
  ROTULO_NIVEL,
  chavePulso,
  chavePosicao,
  type DefinicaoPosicao,
} from "@/lib/pulso";

/** Um estado de posição tem conteúdo se houver Qi definido ou fluxo escolhido. */
function estadoTemConteudo(e?: EstadoPosicao): boolean {
  return !!e && (e.nivelQi !== undefined || !!e.fluxo);
}

/** Uma leitura tem conteúdo se houver ao menos uma qualidade ou observação. */
function temConteudo(l?: LeituraPulso): boolean {
  return !!l && (l.qualidades.length > 0 || !!l.observacao?.trim());
}

/** Leituras (superficial e profundo) de uma posição. */
function leiturasDaPosicao(mapa: MapaPulso, def: DefinicaoPosicao) {
  return [
    mapa[chavePulso(def.punho, def.posicao, "superficial")],
    mapa[chavePulso(def.punho, def.posicao, "profundo")],
  ];
}

/** Indica se a posição tem qualquer conteúdo (qualidade ou observação). */
function posicaoTemConteudo(mapa: MapaPulso, def: DefinicaoPosicao): boolean {
  return leiturasDaPosicao(mapa, def).some(temConteudo);
}

/** Total de qualidades selecionadas na posição (somando os dois níveis). */
function totalQualidades(mapa: MapaPulso, def: DefinicaoPosicao): number {
  return leiturasDaPosicao(mapa, def).reduce(
    (soma, l) => soma + (l?.qualidades.length ?? 0),
    0,
  );
}

/** Busca a definição de uma posição (punho + Cun/Guan/Chi). */
function acharDef(punho: Punho, posicao: PosicaoPulso): DefinicaoPosicao {
  return POSICOES_PULSO.find((d) => d.punho === punho && d.posicao === posicao)!;
}

/**
 * Célula clicável de uma posição do pulso.
 * `destacado` indica que há qualquer conteúdo (controla a cor); `qtdQualidades`
 * é o total de qualidades marcadas, exibido no badge (só quando > 0).
 */
function Celula({
  def,
  destacado,
  qtdQualidades,
  ativo,
  onClick,
}: {
  def: DefinicaoPosicao;
  destacado: boolean;
  qtdQualidades: number;
  ativo: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative rounded-lg border p-2 text-left text-[11px] leading-tight transition ${
        ativo
          ? "border-primary bg-primary/10"
          : destacado
            ? "border-primary/50 bg-primary/5"
            : "border-stone-300 bg-white hover:border-primary/40"
      }`}
    >
      <span className="block font-medium text-stone-700">{def.superficial}</span>
      <span className="block text-stone-400">{def.profundo}</span>
      <span className="mt-0.5 block text-[10px] uppercase tracking-wide text-primary/70">
        {def.elemento}
      </span>
      {qtdQualidades > 0 && (
        <span className="absolute right-1 top-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[9px] font-bold text-white">
          {qtdQualidades}
        </span>
      )}
    </button>
  );
}

/** Editor de um nível (superficial ou profundo): chips + observação. */
function EditorNivel({
  titulo,
  orgao,
  leitura,
  onChange,
}: {
  titulo: string;
  orgao: string;
  leitura: LeituraPulso;
  onChange: (l: LeituraPulso) => void;
}) {
  function alternarQualidade(q: string) {
    const tem = leitura.qualidades.includes(q);
    const qualidades = tem
      ? leitura.qualidades.filter((x) => x !== q)
      : [...leitura.qualidades, q];
    onChange({ ...leitura, qualidades });
  }

  return (
    <div className="space-y-2 rounded-lg border border-stone-200 bg-stone-50 p-3">
      <p className="text-xs font-semibold text-stone-600">
        {titulo} · <span className="text-primary">{orgao}</span>
      </p>
      <div className="flex flex-wrap gap-1.5">
        {QUALIDADES_PULSO.map((q) => {
          const sel = leitura.qualidades.includes(q);
          return (
            <button
              key={q}
              type="button"
              onClick={() => alternarQualidade(q)}
              className={`rounded-full px-2.5 py-1 text-xs transition ${
                sel
                  ? "bg-primary text-white"
                  : "border border-stone-300 bg-white text-stone-600 hover:border-primary/50"
              }`}
            >
              {q}
            </button>
          );
        })}
      </div>
      <input
        type="text"
        placeholder="Observação…"
        value={leitura.observacao ?? ""}
        onChange={(e) => onChange({ ...leitura, observacao: e.target.value })}
        className="w-full rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/30"
      />
    </div>
  );
}

/**
 * EditorEstado — "Gerenciador de Qi" de uma posição: nível de Qi (0–10) e o
 * estado do fluxo energético do órgão. Por posição (não por nível).
 */
function EditorEstado({
  elemento,
  estado,
  onChange,
}: {
  elemento: string;
  estado: EstadoPosicao;
  onChange: (e: EstadoPosicao) => void;
}) {
  const nivel = estado.nivelQi ?? 5; // 5 = neutro, ponto de partida

  function alternarFluxo(f: FluxoEnergetico) {
    onChange({ ...estado, fluxo: estado.fluxo === f ? undefined : f });
  }

  return (
    <div className="space-y-3 rounded-lg border border-primary/30 bg-white p-3">
      <p className="text-xs font-semibold text-primary">
        Elemento: <span className="text-stone-600">{elemento}</span>
      </p>

      {/* Nível de Qi */}
      <div>
        <div className="mb-1 flex items-center justify-between">
          <span className="text-xs font-medium text-stone-600">Nível de Qi</span>
          <span className="text-sm font-bold text-primary">{nivel}</span>
        </div>
        <input
          type="range"
          min={0}
          max={10}
          step={1}
          value={nivel}
          onChange={(e) => onChange({ ...estado, nivelQi: Number(e.target.value) })}
          className="w-full accent-[var(--color-primary)]"
        />
        <div className="flex justify-between text-[10px] text-stone-400">
          <span>Deficiente</span>
          <span>Equilibrado</span>
          <span>Excessivo</span>
        </div>
      </div>

      {/* Fluxo energético */}
      <div>
        <span className="mb-1 block text-xs font-medium text-stone-600">Fluxo energético</span>
        <div className="flex flex-wrap gap-1.5">
          {FLUXOS.map((f) => {
            const sel = estado.fluxo === f.valor;
            return (
              <button
                key={f.valor}
                type="button"
                onClick={() => alternarFluxo(f.valor)}
                className={`rounded-full px-2.5 py-1 text-xs transition ${
                  sel
                    ? "bg-primary text-white"
                    : "border border-stone-300 bg-white text-stone-600 hover:border-primary/50"
                }`}
              >
                {f.rotulo}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function PulsoMapa({
  value,
  onChange,
  estados,
  onChangeEstados,
}: {
  value: MapaPulso;
  onChange: (mapa: MapaPulso) => void;
  estados: MapaEstadoPosicao;
  onChangeEstados: (mapa: MapaEstadoPosicao) => void;
}) {
  // Posição atualmente em edição (null = nenhuma; só o painel da posição abre).
  const [editando, setEditando] = useState<{ punho: Punho; posicao: PosicaoPulso } | null>(
    null,
  );

  /** Devolve a leitura de uma chave (ou uma vazia, sem mutar o estado). */
  function leituraDe(punho: Punho, posicao: PosicaoPulso, nivel: NivelPulso): LeituraPulso {
    return value[chavePulso(punho, posicao, nivel)] ?? { qualidades: [] };
  }

  /** Atualiza (imutavelmente) a leitura de uma chave; remove se ficar vazia. */
  function definirLeitura(
    punho: Punho,
    posicao: PosicaoPulso,
    nivel: NivelPulso,
    leitura: LeituraPulso,
  ) {
    const chave = chavePulso(punho, posicao, nivel);
    const proximo = { ...value };
    if (temConteudo(leitura)) {
      proximo[chave] = leitura;
    } else {
      delete proximo[chave]; // mantém o mapa esparso (só o que foi palpado)
    }
    onChange(proximo);
  }

  /** Estado (Qi/fluxo) de uma posição, ou um vazio. */
  function estadoDe(punho: Punho, posicao: PosicaoPulso): EstadoPosicao {
    return estados[chavePosicao(punho, posicao)] ?? {};
  }

  /** Atualiza (imutavelmente) o estado de uma posição; remove se ficar vazio. */
  function definirEstado(punho: Punho, posicao: PosicaoPulso, estado: EstadoPosicao) {
    const chave = chavePosicao(punho, posicao);
    const proximo = { ...estados };
    if (estadoTemConteudo(estado)) {
      proximo[chave] = estado;
    } else {
      delete proximo[chave];
    }
    onChangeEstados(proximo);
  }

  /** Posição tem qualquer dado (qualidades/observação OU Qi/fluxo)? */
  function posicaoComDado(def: DefinicaoPosicao): boolean {
    return (
      posicaoTemConteudo(value, def) ||
      estadoTemConteudo(estados[chavePosicao(def.punho, def.posicao)])
    );
  }

  /** Renderiza a linha de uma posição: célula esquerda · rótulo · célula direita. */
  function linha(posicao: PosicaoPulso) {
    const esq = acharDef("esquerdo", posicao);
    const dir = acharDef("direito", posicao);
    const ativoEsq = editando?.punho === "esquerdo" && editando?.posicao === posicao;
    const ativoDir = editando?.punho === "direito" && editando?.posicao === posicao;
    return (
      <div key={posicao} className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
        <Celula
          def={esq}
          destacado={posicaoComDado(esq)}
          qtdQualidades={totalQualidades(value, esq)}
          ativo={ativoEsq}
          onClick={() => setEditando(ativoEsq ? null : { punho: "esquerdo", posicao })}
        />
        <span className="w-16 text-center text-[11px] font-semibold text-stone-500">
          {ROTULO_POSICAO[posicao].split(" ")[0]}
        </span>
        <Celula
          def={dir}
          destacado={posicaoComDado(dir)}
          qtdQualidades={totalQualidades(value, dir)}
          ativo={ativoDir}
          onClick={() => setEditando(ativoDir ? null : { punho: "direito", posicao })}
        />
      </div>
    );
  }

  const def = editando ? acharDef(editando.punho, editando.posicao) : null;

  // Enquanto o modal está aberto: fecha no Esc e trava o scroll do fundo.
  useEffect(() => {
    if (!editando) return;
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === "Escape") setEditando(null);
    };
    document.addEventListener("keydown", aoTeclar);
    const overflowAnterior = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", aoTeclar);
      document.body.style.overflow = overflowAnterior;
    };
  }, [editando]);

  return (
    <div className="space-y-3">
      {/* Cabeçalho dos punhos */}
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 text-center text-xs font-semibold text-stone-500">
        <span>{ROTULO_PUNHO.esquerdo}</span>
        <span className="w-16" />
        <span>{ROTULO_PUNHO.direito}</span>
      </div>

      {/* Mapa das 6 posições */}
      <div className="space-y-2">
        {(["cun", "guan", "chi"] as PosicaoPulso[]).map(linha)}
      </div>

      {/* Bottom sheet de edição (estilo app mobile) */}
      {editando && def && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setEditando(null)} // clique no backdrop fecha
          className="animate-backdrop-in fixed inset-0 z-50 flex items-end justify-center bg-black/40"
        >
          <div
            onClick={(e) => e.stopPropagation()} // não fecha ao clicar dentro
            className="animate-sheet-in flex max-h-[88vh] w-full max-w-sm flex-col overflow-hidden rounded-t-3xl bg-stone-50 shadow-2xl"
          >
            {/* Alça de arraste, como nas folhas inferiores de apps nativos */}
            <div className="shrink-0 pt-2.5">
              <div className="mx-auto h-1.5 w-10 rounded-full bg-stone-300" />
            </div>

            {/* Cabeçalho */}
            <div className="flex shrink-0 items-start justify-between px-5 pb-3 pt-2">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-wide text-stone-400">
                  {ROTULO_PUNHO[editando.punho]}
                </p>
                <p className="text-base font-semibold text-primary">
                  {ROTULO_POSICAO[editando.posicao]}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditando(null)}
                aria-label="Fechar"
                className="-mr-1 rounded-full p-1.5 text-lg leading-none text-stone-400 hover:bg-stone-200 hover:text-stone-600"
              >
                ✕
              </button>
            </div>

            {/* Conteúdo rolável: gerenciador de Qi + os dois níveis */}
            <div className="flex-1 space-y-3 overflow-y-auto px-5 pb-2">
              <EditorEstado
                elemento={def.elemento}
                estado={estadoDe(editando.punho, editando.posicao)}
                onChange={(e) => definirEstado(editando.punho, editando.posicao, e)}
              />
              <EditorNivel
                titulo={ROTULO_NIVEL.superficial}
                orgao={def.superficial}
                leitura={leituraDe(editando.punho, editando.posicao, "superficial")}
                onChange={(l) =>
                  definirLeitura(editando.punho, editando.posicao, "superficial", l)
                }
              />
              <EditorNivel
                titulo={ROTULO_NIVEL.profundo}
                orgao={def.profundo}
                leitura={leituraDe(editando.punho, editando.posicao, "profundo")}
                onChange={(l) =>
                  definirLeitura(editando.punho, editando.posicao, "profundo", l)
                }
              />
            </div>

            {/* Rodapé fixo com a área segura inferior (notch) */}
            <div className="shrink-0 px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-3">
              <button
                type="button"
                onClick={() => setEditando(null)}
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

/**
 * PulsoResumo — Exibição somente leitura do mapa de pulso (tela de detalhe).
 * Agrupa por posição: mostra o estado da posição (Qi/fluxo/elemento) e, abaixo,
 * as leituras por nível (superficial/profundo). Só exibe o que foi registrado.
 */
export function PulsoResumo({
  value,
  estados = {},
}: {
  value: MapaPulso;
  estados?: MapaEstadoPosicao;
}) {
  // Para cada posição, reúne estado (Qi/fluxo) e leituras por nível.
  const posicoes = POSICOES_PULSO.map((def) => {
    const estado = estados[chavePosicao(def.punho, def.posicao)];
    const niveis = (["superficial", "profundo"] as NivelPulso[]).flatMap((nivel) => {
      const leitura = value[chavePulso(def.punho, def.posicao, nivel)];
      if (!temConteudo(leitura)) return [];
      const orgao = nivel === "superficial" ? def.superficial : def.profundo;
      return [{ nivel, orgao, leitura: leitura! }];
    });
    return { def, estado, niveis };
  }).filter((p) => estadoTemConteudo(p.estado) || p.niveis.length > 0);

  if (posicoes.length === 0) return null;

  return (
    <div className="space-y-2">
      {posicoes.map(({ def, estado, niveis }) => (
        <div
          key={`${def.punho}-${def.posicao}`}
          className="space-y-1.5 rounded-lg border border-stone-200 bg-stone-50 p-2 text-sm"
        >
          <p className="text-xs text-stone-500">
            {ROTULO_PUNHO[def.punho]} · {ROTULO_POSICAO[def.posicao].split(" ")[0]} ·{" "}
            <span className="text-primary/70">{def.elemento}</span>
          </p>

          {/* Estado da posição: Qi + fluxo */}
          {estadoTemConteudo(estado) && (
            <div className="flex flex-wrap items-center gap-2">
              {estado?.nivelQi !== undefined && (
                <span className="text-xs text-stone-600">
                  Qi: <span className="font-semibold text-primary">{estado.nivelQi}/10</span>
                </span>
              )}
              {estado?.fluxo && (
                <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                  {rotuloFluxo(estado.fluxo)}
                </span>
              )}
            </div>
          )}

          {/* Leituras por nível */}
          {niveis.map(({ nivel, orgao, leitura }) => (
            <div key={nivel} className="border-t border-stone-200 pt-1.5">
              <p className="text-xs text-stone-500">
                {nivel === "superficial" ? "Superficial" : "Profundo"} —{" "}
                <span className="font-medium text-stone-700">{orgao}</span>
              </p>
              {leitura.qualidades.length > 0 && (
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {leitura.qualidades.map((q) => (
                    <span
                      key={q}
                      className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary"
                    >
                      {q}
                    </span>
                  ))}
                </div>
              )}
              {leitura.observacao?.trim() && (
                <p className="mt-1 text-stone-600">{leitura.observacao}</p>
              )}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
