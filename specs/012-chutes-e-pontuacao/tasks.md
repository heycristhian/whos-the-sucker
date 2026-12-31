---
description: "Lista de tarefas da Parte 12: tela dos chutes e como pontuar"
---

# Tasks: Tela dos chutes e como pontuar

**Input**: documentos de `/specs/012-chutes-e-pontuacao/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/mensagens.md, quickstart.md

**Tests**: obrigatórios para regras, fases e segredo (constituição); telas validadas no navegador.

## Format: `[ID] [P?] [Story] Description`

## Phase 1: Setup

- [X] T001 Criar `navegador/chutes.mjs` no scratchpad: partida completa com Ana no navegador e robôs, com fotos de cada tela (quickstart.md, passo 2)

## Phase 2: Foundational

- [X] T002 Testes de `posicoesPorDistancia` em `testes/regras.test.ts`: ordem, empates, critério, ano, chute ≤ 0, lista vazia (data-model.md, LinhaDistancia.posicao)
- [X] T003 Em `compartilhado/regras.ts`, `posicoesPorDistancia` e as constantes `PONTOS_POR_POSICAO`, `PONTO_NA_MOSCA` e `PONTO_DO_VOTO` (data-model.md, Constantes da pontuação); `pontuarRodada` passa a usá-las

## Phase 3: User Story 1 - Ver o chute de cada um (Priority: P1) 🎯 MVP

**Goal**: tela "Os chutes" entre o trouxa e o placar (ou o fim).

**Independent Test**: quickstart.md, passo 2, telas do trouxa em diante.

- [X] T004 [US1] Testes das fases em `testes/salas.test.ts`, `testes/entradas.test.ts`, `testes/fotos.test.ts`: trouxa → distancias → placar; última rodada → fim ou duelo; sem chutes pula; toque duplo; só o anfitrião; retomar, pausa e regra dos 4 na fase nova (data-model.md, Sala.fase)
- [X] T005 [US1] Testes do segredo em `testes/visao.test.ts`: campos da fase nova, nada de pontos, votos ou tokens, chutes com dono só a partir dela (contracts/mensagens.md)
- [X] T006 [US1] Em `compartilhado/mensagens.ts`, fase `distancias`, `LinhaDistancia` e `FotoDistancias` (data-model.md: LinhaDistancia.id, .posicao, .chute, .maisPerto, .trouxa)
- [X] T007 [US1] Em `servidor/salas.ts`, `avancar` e `EM_JOGO`; em `servidor/visao.ts`, a foto da fase nova
- [X] T008 [P] [US1] Testes de `descreverErro` em `testes/formato.test.ts` (research.md §3) e a função em `cliente/src/formato.ts`
- [X] T009 [P] [US1] Fase nova em `testes/momentos.test.ts` e `testes/trilha.test.ts`: silêncio ao entrar, efeito do placar ao sair
- [X] T010 [US1] `cliente/src/telas/Distancias.svelte`, `Fase.svelte` e o botão "VER OS CHUTES" em `Revelacao.svelte` (research.md §4)

## Phase 4: User Story 2 - Lembrar a resposta certa no placar (Priority: P2)

**Goal**: faixa amarela no topo do placar.

**Independent Test**: placar com unidade, com ano e sem chutes.

- [X] T011 [US2] `respostaCerta` na foto do placar: `testes/visao.test.ts`, `compartilhado/mensagens.ts`, `servidor/visao.ts`
- [X] T012 [US2] Faixa em `cliente/src/telas/Placar.svelte`

## Phase 5: User Story 3 - Saber como se ganha ponto (Priority: P1)

**Goal**: cartão no lobby e lembrete na votação.

**Independent Test**: lobby do anfitrião, do jogador e da TV; votação antes e depois do voto.

- [X] T013 [US3] `cliente/src/componentes/ComoPontuar.svelte` e uso em `cliente/src/telas/Lobby.svelte` (research.md §5)
- [X] T014 [US3] Lembrete em `cliente/src/telas/Votacao.svelte` (FR-013)

## Phase 6: Polish & Cross-Cutting Concerns

- [X] T015 Atualizar `REGRAS.md` (FR-015)
- [X] T016 `npm test`, `npm run check` e `npm run build`
- [X] T017 Validar no navegador com 4 e 16 jogadores, olhando as fotos (quickstart.md, passo 2)
- [X] T018 Casos especiais: recarregar, sair, TV, 15 dígitos, ninguém chutou, um só chutou (quickstart.md, passo 3)
- [ ] T019 Regressão: som, minimizar e duelo (quickstart.md, passo 4)
- [ ] T020 Playtest do dono (SC-005) (feito pelo usuário)

## Dependencies & Execution Order

- T002 → T003 antes de tudo. US1: T004 e T005 → T006 → T007 → T010; T008 e T009 em paralelo.
- US2 e US3 não dependem da US1 (US2 mexe nos mesmos arquivos de servidor: fazer depois).
- MVP: US1. Polish no fim.
