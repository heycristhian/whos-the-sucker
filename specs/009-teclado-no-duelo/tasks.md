---
description: "Lista de tarefas da Parte 9: teclado aberto no duelo"
---

# Tasks: Teclado aberto no duelo

**Input**: documentos de `/specs/009-teclado-no-duelo/`

**Prerequisites**: plan.md, spec.md, research.md, quickstart.md

**Tests**: tela validada no navegador (a constituição exige teste automatizado só das regras).

## Format: `[ID] [P?] [Story] Description`

## Phase 1: Setup

- [X] T001 Roteiro `navegador/duelo-foco.mjs` no scratchpad: chega ao duelo e confere o foco depois de cada chute, o chute repetido e o chute da rodada normal (quickstart.md)

## Phase 2: Foundational

Sem tarefas.

## Phase 3: User Story 1 - Chutar seguido no duelo sem o teclado fechar (Priority: P1) 🎯 MVP

**Goal**: o campo de chute do duelo guarda o foco entre os chutes.

**Independent Test**: quickstart.md, passos 1 a 3.

- [X] T002 [US1] Em `cliente/src/telas/Duelo.svelte`: o botão "CHUTAR!" não toma o foco; o envio devolve o foco ao campo dentro do toque e de novo depois da resposta, se a vez continua (research.md §2)
- [X] T003 [US1] Validar no navegador (quickstart.md, passos 1 a 3)

## Phase 4: Polish & Cross-Cutting Concerns

- [X] T004 Rodar `npm test`, `npm run check` e `npm run build`
- [ ] T005 Playtest do dono no celular (SC-003) (feito pelo usuário)

## Dependencies & Execution Order

T001 → T002 → T003 → T004 → T005.
