# Implementation Plan: Placar mais claro

**Branch**: `011-placar-mais-claro` | **Date**: 2026-12-30 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/011-placar-mais-claro/spec.md`

## Summary

Só na tela do placar. Em `cliente/src/formato.ts`, uma função pura `descreverLinha(linha, ano)` que
devolve `chute` ("chutou 32" ou "não chutou"), `ganho` ("+5 nesta rodada"), `pontuou` e `motivos`
(lista de `{ texto, pontos }`: "1º mais perto" / "+3" ...). Em `cliente/src/telas/Placar.svelte`, o
cartão mostra o chute, o selo verde do ganho (apagado quando é +0), os selos cinza das parcelas e o
total com "TOTAL" embaixo. Servidor, mensagens e regras ficam como estão.

## Technical Context

**Language/Version**: TypeScript 6.0, Svelte 5 (cliente)

**Primary Dependencies**: nenhuma nova

**Storage**: nenhum

**Testing**: Vitest (`testes/formato.test.ts`: `descreverLinha`); script de navegador que joga uma
rodada com quatro perfis de pontuação e fotografa o placar em 390 px (`navegador/placar.mjs`)

**Target Platform**: Safari do iPhone e Chrome do Android

**Project Type**: aplicação web com servidor e telas num mesmo projeto

**Performance Goals**: nenhuma mudança

**Constraints**: nada sai do cartão em 390 px; selos cinza lado a lado quando cabem

**Scale/Scope**: `formato.ts`, `Placar.svelte`, um teste novo, REGRAS.md

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Princípio ou regra | Como o plano atende | Antes | Depois |
|---|---|---|---|
| I. Celular primeiro | pensado e validado em 390 px, com 16 jogadores; colunas apertadas para os selos caberem | OK | OK |
| II. Entrar sem atrito | não se aplica | OK | OK |
| III. O jogo nunca trava | não se aplica | OK | OK |
| IV. Segredo até a hora certa | mostra só o que o placar já recebe | OK | OK |
| V. Zoação, nunca humilhação | "não pontuou agora" é neutro | OK | OK |
| VI. Perguntas confiáveis | não se aplica | OK | OK |
| VII. Simplicidade | uma função pura e ajuste de uma tela; nenhum dado novo | OK | OK |
| Restrições técnicas | mesma pilha | OK | OK |
| Fluxo e qualidade | teste da função pura; validação no navegador; REGRAS.md atualizado | OK | OK |

**Resultado:** aprovado, sem exceções.

## Project Structure

### Documentation (this feature)

```text
specs/011-placar-mais-claro/
├── plan.md
├── research.md
├── quickstart.md
├── checklists/
│   └── requirements.md
└── tasks.md
```

Sem `data-model.md` nem `contracts/`: a linha do placar e as mensagens não mudam.

### Source Code (repository root)

```text
cliente/src/
├── formato.ts              # descreverLinha
└── telas/Placar.svelte     # selo verde, selos cinza e "TOTAL"

testes/
└── formato.test.ts         # descreverLinha

REGRAS.md
```

**Structure Decision**: o texto sai de uma função pura em `formato.ts` (onde já mora `numero`), para
ser testado sem abrir o navegador; a tela só arruma.
