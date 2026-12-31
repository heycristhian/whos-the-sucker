---
description: "Lista de tarefas da Parte 11: placar mais claro"
---

# Tasks: Placar mais claro

**Input**: documentos de `/specs/011-placar-mais-claro/`

**Prerequisites**: plan.md, spec.md, research.md, quickstart.md

**Tests**: teste da função pura no Vitest; tela validada no navegador.

## Format: `[ID] [P?] [Story] Description`

## Phase 1: Setup

- [X] T001 Criar `navegador/placar.mjs` no scratchpad: joga uma rodada com quatro perfis de pontuação, lê os cartões do placar e fotografa em 390 px (quickstart.md)

## Phase 2: Foundational

Sem tarefas.

## Phase 3: User Story 1 - Entender o placar de relance (Priority: P1) 🎯 MVP

**Goal**: cada cartão mostra o ganho da rodada, de onde ele veio e o total rotulado.

**Independent Test**: quickstart.md, passos 1 a 3.

- [X] T002 [US1] Criar `testes/formato.test.ts` com os quatro perfis do spec (cenários 1 a 4) para `descreverLinha`
- [X] T003 [US1] Em `cliente/src/formato.ts`, `descreverLinha(linha, ano)` → `{ chute, ganho, motivos }` (research.md §2)
- [X] T004 [US1] Em `cliente/src/telas/Placar.svelte`, usar `descreverLinha`: 1ª linha com o ganho em negrito, 2ª linha só com motivos, "TOTAL" embaixo do número; texto quebra sem empurrar o total (research.md §3)
- [X] T005 [US1] Validar no navegador com 4 e com 16 jogadores (quickstart.md, passos 2 e 3)

## Phase 4: Polish & Cross-Cutting Concerns

- [X] T006 Atualizar `REGRAS.md` (FR-005)
- [X] T007 Rodar `npm test`, `npm run check` e `npm run build`
- [ ] T008 Playtest do dono (SC-004) (feito pelo usuário)

## Phase 5: Revisão — selos (pedido do dono após ver a Opção A no jogo)

- [X] T009 [US1] Atualizar spec, plano, pesquisa e roteiro para os selos (spec.md, Revisão)
- [X] T010 [US1] `descreverLinha` devolve `ganho` "+N nesta rodada", `pontuou` e `motivos` em lista; `testes/formato.test.ts` atualizado
- [X] T011 [US1] `Placar.svelte`: chute, selo verde (apagado em +0), selos cinza, "TOTAL"; colunas apertadas para os selos caberem lado a lado
- [X] T012 [US1] Validar no navegador com 4 e 16 jogadores (`navegador/placar.mjs` com os selos) e atualizar `REGRAS.md`; `npm test`, `npm run check`, `npm run build`
- [X] T013 [US1] Selo cinza com o motivo antes e os pontos no fim, em negrito ("2º mais perto +2"), pedido do dono

## Dependencies & Execution Order

T001 → T002 → T003 → T004 → T005 → T006 → T007 → T008.
