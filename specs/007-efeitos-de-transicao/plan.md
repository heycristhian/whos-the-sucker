# Implementation Plan: Efeitos nas transições

**Branch**: `007-efeitos-de-transicao` | **Date**: 2026-12-29 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/007-efeitos-de-transicao/spec.md`

## Summary

Só no cliente. (1) Sai a música de fundo da parte 6 (trilha, composição, barramento, agendador e
constantes). (2) Uma função pura, `momentosDaFoto(anterior, nova)`, compara a foto anterior com a
nova e diz quais efeitos de momento tocar (`plim`, `campainha`, `tada`, `placar`, `fanfarra`, `pop`);
o `App.svelte`, que já acompanha cada foto, guarda a anterior e toca os efeitos. Sem foto anterior
(recarga, volta sem sinal) nada toca. (3) `Chute` e `Votacao` tocam `clique` quando o servidor
responde `ok`. Os sete efeitos novos são sintetizados no motor de hoje, no barramento de efeitos da
parte 6. Servidor e mensagens não mudam.

## Technical Context

**Language/Version**: TypeScript 6.0 (cliente Svelte 5; servidor Node.js 24+ sem mudança)

**Primary Dependencies**: Svelte 5, Vite 8; Web Audio API (nenhuma dependência nova)

**Storage**: nenhum

**Testing**: Vitest 5 (`momentos`, `trilha`, `mistura`); `svelte-check`; scripts de navegador com o
espião de notas e o medidor de volume

**Target Platform**: Safari do iPhone (inclusive no modo silencioso) e Chrome do Android

**Project Type**: aplicação web com servidor e telas num mesmo projeto

**Performance Goals**: efeito em até 0,5 s depois de a tela mudar (SC-002)

**Constraints**: nenhum dado novo do servidor (FR-014); sem arquivos de áudio (FR-013); efeitos de até
~2 s, fanfarra até 4 s (FR-011)

**Scale/Scope**: 1 módulo puro novo (`momentos.ts`); mudanças em `som.svelte.ts`, `trilha.ts`,
`mistura.ts`, `App.svelte`, `Chute.svelte`, `Votacao.svelte`; remoção de `fundo.ts`

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Princípio ou regra | Como o plano atende | Antes | Depois |
|---|---|---|---|
| I. Celular primeiro | efeitos curtos, sem música contínua: menos custo no celular que o fundo | OK | OK |
| II. Entrar sem atrito | nada muda na entrada | OK | OK |
| III. O jogo nunca trava | som nunca bloqueia; falha no áudio só deixa em silêncio | OK | OK |
| IV. Segredo até a hora certa | efeitos vêm só da foto que o aparelho já tem; o `tada` toca quando a resposta já está na tela | OK | OK |
| V. Zoação, nunca humilhação | efeitos curtos, festivos; nenhum efeito aponta o trouxa além da cena que já existe | OK | OK |
| VI. Perguntas confiáveis | não se aplica | OK | OK |
| VII. Simplicidade | apaga o fundo em vez de deixar desligado; sem opções novas; uma função pura decide tudo | OK | OK |
| Restrições técnicas | Safari e Chrome atuais; modo silencioso pelo caminho da parte 4 | OK | OK |
| Fluxo e qualidade | testes da função pura; validação no navegador; REGRAS.md atualizado (FR-015) | OK | OK |

**Resultado:** aprovado, sem exceções.

**REGRAS.md a atualizar na implementação:** na seção de som, sai o "Fundo" e entram os efeitos dos
momentos e das ações; volta a frase de que lobby, votação, revelação, placar, pódio e pausa ficam sem
música.

## Project Structure

### Documentation (this feature)

```text
specs/007-efeitos-de-transicao/
├── plan.md
├── research.md          # tirar o fundo, momentos, clique, sons, validação
├── data-model.md        # Efeito, Momento, foto anterior, Trilha, Mistura
├── quickstart.md
├── contracts/
│   └── som.md
├── checklists/
│   └── requirements.md
└── tasks.md
```

### Source Code (repository root)

```text
cliente/src/
├── momentos.ts          # NOVO: momentosDaFoto(anterior, nova)
├── som.svelte.ts        # sem fundo; 7 efeitos novos
├── trilha.ts            # sem a trilha "fundo"
├── mistura.ts           # sem FUNDO e TROCA_S
├── fundo.ts             # APAGADO
├── App.svelte           # guarda a foto anterior e toca os momentos
└── telas/
    ├── Chute.svelte     # clique no chute aceito
    └── Votacao.svelte   # clique no voto aceito

testes/
├── momentos.test.ts     # NOVO
├── trilha.test.ts       # fundo → nenhuma
├── mistura.test.ts      # sem FUNDO e TROCA_S
└── fundo.test.ts        # APAGADO

REGRAS.md
```

**Structure Decision**: mesmo desenho das partes 4 e 6: regras em módulos puros testados no Vitest;
o motor só executa e é validado no navegador.
