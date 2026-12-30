---
description: "Lista de tarefas da Parte 10: início suave dos efeitos"
---

# Tasks: Início suave dos efeitos

**Input**: documentos de `/specs/010-inicio-suave-dos-efeitos/`

**Prerequisites**: plan.md, spec.md, research.md, quickstart.md

**Tests**: teste da função pura no Vitest; motor validado no navegador.

## Format: `[ID] [P?] [Story] Description`

## Phase 1: Setup

- [X] T001 Medir o volume de hoje dos efeitos com `navegador/volume.mjs --juntos` (referência para SC-002) e criar `navegador/entrada.mjs` no scratchpad (quickstart.md)

## Phase 2: Foundational

Sem tarefas.

## Phase 3: User Story 1 - Efeitos que entram macios (Priority: P1) 🎯 MVP

**Goal**: notas dos efeitos com entrada de 0,05 s; o resto como hoje.

**Independent Test**: quickstart.md, passos 1 a 3.

- [X] T002 [US1] Em `testes/mistura.test.ts`, testes de `entradaDaNota` (alvo, limite de 40%, notas curtas) e das constantes
- [X] T003 [US1] Em `cliente/src/mistura.ts`, `ATAQUE_SECO`, `ATAQUE_SUAVE` e `entradaDaNota` (research.md §1 e §2)
- [X] T004 [US1] Em `cliente/src/som.svelte.ts`, `nota` e `deslize` com a entrada; os efeitos suaves passam `ATAQUE_SUAVE` (research.md §3)
- [X] T005 [US1] Validar no navegador (quickstart.md, passos 2 e 3)

## Phase 4: Polish & Cross-Cutting Concerns

- [ ] T006 Atualizar `REGRAS.md` (FR-005)
- [ ] T007 Rodar `npm test`, `npm run check` e `npm run build`; repetir o roteiro dos efeitos da parte 7 (`navegador/momentos.mjs`)
- [ ] T008 Playtest do dono (SC-003) (feito pelo usuário)

## Dependencies & Execution Order

T001 → T002 → T003 → T004 → T005 → T006 → T007 → T008.
