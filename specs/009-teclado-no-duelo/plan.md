# Implementation Plan: Teclado aberto no duelo

**Branch**: `009-teclado-no-duelo` | **Date**: 2026-12-29 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/009-teclado-no-duelo/spec.md`

## Summary

Só na tela do duelo (`cliente/src/telas/Duelo.svelte`). O toque em "CHUTAR!" leva o foco para o
botão, que logo fica desabilitado enquanto o chute vai ao servidor; o foco cai na página e o teclado
fecha. Três ajustes: (1) o botão não toma o foco no toque (o `mousedown` dele não muda o foco);
(2) ao enviar, ainda dentro do toque, o campo recebe o foco de novo, que é o que o Safari do iPhone
exige para manter o teclado; (3) depois da resposta, se a bomba continua na mão, o campo recebe o
foco mais uma vez (cobre os outros navegadores). Servidor, mensagens e regras não mudam.

## Technical Context

**Language/Version**: TypeScript 6.0, Svelte 5 (cliente)

**Primary Dependencies**: nenhuma nova

**Storage**: nenhum

**Testing**: `svelte-check`; script de navegador que chega ao duelo e confere o foco depois de cada
chute (`navegador/duelo-foco.mjs`)

**Target Platform**: Safari do iPhone e Chrome do Android

**Project Type**: aplicação web com servidor e telas num mesmo projeto

**Performance Goals**: nenhum toque extra entre chutes (SC-001)

**Constraints**: navegadores só abrem o teclado depois de um toque (aceito na spec)

**Scale/Scope**: um arquivo de tela

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Princípio ou regra | Como o plano atende | Antes | Depois |
|---|---|---|---|
| I. Celular primeiro | é justamente o uso no celular, com o teclado | OK | OK |
| II. Entrar sem atrito | não se aplica | OK | OK |
| III. O jogo nunca trava | nada muda nas regras | OK | OK |
| IV. Segredo até a hora certa | nenhuma informação nova | OK | OK |
| V. Zoação, nunca humilhação | não se aplica | OK | OK |
| VI. Perguntas confiáveis | não se aplica | OK | OK |
| VII. Simplicidade | três linhas na tela do duelo, sem opção nova | OK | OK |
| Restrições técnicas | Safari e Chrome atuais | OK | OK |
| Fluxo e qualidade | tela validada no navegador; REGRAS.md não muda (nenhuma regra muda) | OK | OK |

**Resultado:** aprovado, sem exceções.

## Project Structure

### Documentation (this feature)

```text
specs/009-teclado-no-duelo/
├── plan.md
├── research.md
├── quickstart.md
├── checklists/
│   └── requirements.md
└── tasks.md
```

Sem `data-model.md` nem `contracts/`: nenhum dado e nenhuma mensagem mudam.

### Source Code (repository root)

```text
cliente/src/telas/
└── Duelo.svelte   # foco no campo entre os chutes
```

**Structure Decision**: mudança só na tela do duelo.
