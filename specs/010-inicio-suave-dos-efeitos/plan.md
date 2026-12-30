# Implementation Plan: Início suave dos efeitos

**Branch**: `010-inicio-suave-dos-efeitos` | **Date**: 2026-12-29 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/010-inicio-suave-dos-efeitos/spec.md`

## Summary

Só no motor de som. Em `cliente/src/mistura.ts`, duas entradas (`ATAQUE_SECO` = 0,02 s e
`ATAQUE_SUAVE` = 0,05 s) e uma função pura `entradaDaNota(duracao, alvo)` = o menor entre o alvo e
40% da duração. Em `cliente/src/som.svelte.ts`, `nota` e `deslize` recebem a entrada (padrão: a de
hoje). Os efeitos suaves (plim, campainha, ta-dã, placar, fanfarra, pop, acerto, notas e assobio da
abertura, trombone do trouxa) passam `ATAQUE_SUAVE`; clique, BUM, pancadas e baque da abertura,
rufar do trouxa e as músicas ficam como estão.

## Technical Context

**Language/Version**: TypeScript 6.0, Svelte 5 (cliente)

**Primary Dependencies**: Web Audio API (nenhuma nova)

**Storage**: nenhum

**Testing**: Vitest (`testes/mistura.test.ts`: `entradaDaNota`); script de navegador que registra a
entrada de cada nota (`navegador/entrada.mjs`); medidor de volume da parte 6/7 (`volume.mjs --juntos`)

**Target Platform**: Safari do iPhone e Chrome do Android

**Project Type**: aplicação web com servidor e telas num mesmo projeto

**Performance Goals**: nenhuma mudança no instante de início dos efeitos

**Constraints**: volume final igual (SC-002); pico abaixo do máximo

**Scale/Scope**: `mistura.ts`, `som.svelte.ts`, um teste, REGRAS.md

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Princípio ou regra | Como o plano atende | Antes | Depois |
|---|---|---|---|
| I. Celular primeiro | nada muda nas telas | OK | OK |
| II. Entrar sem atrito | não se aplica | OK | OK |
| III. O jogo nunca trava | não se aplica | OK | OK |
| IV. Segredo até a hora certa | nenhuma informação nova | OK | OK |
| V. Zoação, nunca humilhação | não se aplica | OK | OK |
| VI. Perguntas confiáveis | não se aplica | OK | OK |
| VII. Simplicidade | um parâmetro a mais em duas funções, sem opção nova | OK | OK |
| Restrições técnicas | Web Audio de hoje | OK | OK |
| Fluxo e qualidade | teste da função pura; validação no navegador; REGRAS.md com a linha nova | OK | OK |

**Resultado:** aprovado, sem exceções.

## Project Structure

### Documentation (this feature)

```text
specs/010-inicio-suave-dos-efeitos/
├── plan.md
├── research.md
├── quickstart.md
├── checklists/
│   └── requirements.md
└── tasks.md
```

### Source Code (repository root)

```text
cliente/src/
├── mistura.ts       # ATAQUE_SECO, ATAQUE_SUAVE, entradaDaNota
└── som.svelte.ts    # nota/deslize com a entrada; efeitos suaves

testes/
└── mistura.test.ts  # entradaDaNota

REGRAS.md
```

**Structure Decision**: mesma divisão da parte 6: números da mistura em `mistura.ts`, testados; o
motor só executa.
