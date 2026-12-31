# Implementation Plan: Tela dos chutes e como pontuar

**Branch**: `012-chutes-e-pontuacao` | **Date**: 2026-12-31 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/012-chutes-e-pontuacao/spec.md`

## Summary

Uma fase nova no servidor, `distancias`, entre `trouxa` e `placar` (ou o fim). A ordem vem de uma
função pura nova em `compartilhado/regras.ts` (`posicoesPorDistancia`), que a pontuação passa a usar
também, para a tela e os pontos nunca discordarem. A tela nova, `Distancias.svelte`, só desenha; o texto
"faltou / passou" sai de uma função pura em `formato.ts`. O placar ganha a resposta certa. O cartão
"Como pontuar" é um componente do lobby que lê os valores das constantes da pontuação.

## Technical Context

**Language/Version**: TypeScript 6.0, Node.js 24 (servidor), Svelte 5 (cliente)

**Primary Dependencies**: nenhuma nova (Socket.IO 4.8, Vite 8)

**Storage**: memória do servidor, como hoje

**Testing**: Vitest (regras, fases, segredo, textos, som); navegador com robôs em 390 px, com 4 e 16
jogadores, partidas completas com e sem duelo, TV, recarregar, sair e pausar na tela nova

**Target Platform**: Safari do iPhone e Chrome do Android; TV por espelhamento

**Project Type**: aplicação web com servidor e telas num mesmo projeto

**Performance Goals**: nenhuma mudança

**Constraints**: nada sai do cartão em 390 px, nem com 15 dígitos; o chute com dono só sai na fase nova

**Scale/Scope**: 1 fase, 1 tela, 1 componente, 3 telas ajustadas, REGRAS.md

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Princípio ou regra | Como o plano atende | Antes | Depois |
|---|---|---|---|
| I. Celular primeiro | desenhado e validado em 390 px com 16 jogadores; também no modo TV | OK | OK |
| II. Entrar sem atrito | nenhum passo novo para entrar; o cartão do lobby é só leitura | OK | OK |
| III. O jogo nunca trava | a fase entra em pausa, volta e regra dos 4; sem chutes é pulada; só o anfitrião avança, e o comando passa se ele cair | OK | OK |
| IV. Segredo até a hora certa | a ordem com nomes é montada só na fase nova; as anteriores não mudam; os totais não vão na foto nova | OK | OK |
| V. Zoação, nunca humilhação | textos neutros; o trouxa já foi revelado na cena | OK | OK |
| VI. Perguntas confiáveis | não se aplica | OK | OK |
| VII. Simplicidade | nenhuma dependência; a conta da posição fica num lugar só | OK | OK |
| Restrições técnicas | mesma pilha; o servidor continua sendo a autoridade | OK | OK |
| Fluxo e qualidade | testes antes do código; REGRAS.md na mesma entrega | OK | OK |

**Resultado:** aprovado, sem exceções.

## Project Structure

### Documentation (this feature)

```text
specs/012-chutes-e-pontuacao/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── mensagens.md
├── checklists/
│   └── requirements.md
└── tasks.md
```

### Source Code (repository root)

```text
compartilhado/
├── mensagens.ts                    # Fase "distancias", FotoDistancias, FotoPlacar.respostaCerta
└── regras.ts                       # posicoesPorDistancia; constantes da pontuação exportadas

servidor/
├── salas.ts                        # avancar: trouxa → distancias → placar ou fim; EM_JOGO
└── visao.ts                        # foto da fase nova; respostaCerta no placar

cliente/src/
├── formato.ts                      # descreverErro
├── componentes/ComoPontuar.svelte  # cartão do lobby
└── telas/
    ├── Distancias.svelte           # tela nova
    ├── Fase.svelte, Revelacao.svelte, Placar.svelte, Lobby.svelte, Votacao.svelte

testes/                             # regras, salas, visao, entradas, fotos, formato, momentos, trilha

REGRAS.md
```

**Structure Decision**: mesma divisão de sempre: regra em `compartilhado`, segredo em `visao.ts`, texto
testável em `formato.ts` e tela só com desenho.
