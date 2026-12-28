# Implementation Plan: Som

**Branch**: `004-som` | **Date**: 2026-12-28 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/004-som/spec.md`

## Summary

O jogo ganha música e efeitos sintetizados no próprio aparelho, sem arquivos de áudio. Tudo acontece
no cliente: o servidor e as mensagens não mudam (SC-004, Princípio IV). Uma função pura decide, a
partir da foto que o aparelho já tem, qual música deve tocar agora (`trilhaDaFoto`): a do chute, com
a tensão calculada do tempo restante; a do duelo, sem nenhum dado de tempo; ou nenhuma. Um motor de
som pequeno (`som.svelte.ts`) toca essa trilha, os efeitos pedidos pelas cenas e guarda a preferência
de ligar/desligar. Um botão de som fica no cabeçalho, que já aparece por cima das cenas. Os efeitos
das cenas nascem e morrem com o componente da cena: pular a cena corta o efeito. Mesma tecnologia,
sem dependências novas.

## Technical Context

**Language/Version**: TypeScript 6.0 (cliente Svelte 5; servidor Node.js 24+ sem mudança)

**Primary Dependencies**: Svelte 5, Vite 8; Web Audio API do navegador (nenhuma dependência nova)

**Storage**: preferência de som no `localStorage` do aparelho (chave própria, separada da sessão)

**Testing**: Vitest 5 para as funções puras (trilha e curva de tensão); `svelte-check`; scripts de
navegador (Chrome headless) que registram os sons tocados envolvendo o `AudioContext` da página

**Target Platform**: Safari do iPhone e Chrome do Android, versões atuais (constituição), inclusive
com o iPhone no modo silencioso; navegadores de computador para a TV

**Project Type**: aplicação web com servidor e telas num mesmo projeto

**Performance Goals**: música começa ou para em até 0,5 s depois da foto que muda a situação
(SC-001, SC-002); sem travar a animação das telas

**Constraints**: nenhum dado novo do servidor (SC-004); música do duelo sem entrada de tempo
(SC-003, FR-019); nada de arquivos de áudio (FR-001, SC-006); interface em português do Brasil

**Scale/Scope**: só cliente: 1 motor de som, 1 função de trilha, 1 botão, 4 efeitos, 2 músicas;
pequenas mudanças em 4 componentes (abertura, explosão, cena do trouxa, duelo) e no App

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Princípio ou regra | Como o plano atende | Antes | Depois |
|---|---|---|---|
| I. Celular primeiro | botão de som grande no cabeçalho, ao lado de "Sair"; som começa no primeiro toque | OK | OK |
| II. Entrar sem atrito | nada muda na entrada; som já vem ligado, sem pergunta | OK | OK |
| III. O jogo nunca trava | som nunca bloqueia a tela; falha no áudio só deixa o aparelho em silêncio | OK | OK |
| IV. Segredo até a hora certa | o som usa só a foto; servidor e mensagens intocados; música do duelo não recebe tempo nenhum | OK | OK |
| V. Zoação, nunca humilhação | efeitos curtos, presos às cenas: pular a cena corta o efeito | OK | OK |
| VI. Perguntas confiáveis | não se aplica (só marca no REGRAS.md a regra da resposta zero, que já existe) | OK | OK |
| VII. Simplicidade | sintetizador direto na Web Audio, sem biblioteca; sem volume, sem opções além de ligar/desligar | OK | OK |
| Restrições técnicas | Safari e Chrome atuais, som no modo silencioso do iPhone (research.md §3) | OK | OK |
| Fluxo e qualidade | testes das funções puras; validação no navegador; REGRAS.md atualizado junto | OK | OK |

**Resultado:** aprovado, sem exceções.

**REGRAS.md a atualizar na implementação:** seção "Som" com o que foi decidido (gerado no aparelho,
música do chute e do duelo, efeitos, botão, preferência guardada, silêncio nas demais telas) e o
item "resposta zero na proporção" movido de "Em aberto" para a seção de distância (vale a diferença).

## Project Structure

### Documentation (this feature)

```text
specs/004-som/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── som.md           # o que toca em cada situação e a interface do motor de som
└── tasks.md             # criado depois, pelo /speckit-tasks
```

### Source Code (repository root)

Só os arquivos que mudam ou nascem:

```text
cliente/src/
├── trilha.ts                 # novo, puro: trilhaDaFoto (qual música agora) e tensaoDoChute (curva)
├── som.svelte.ts             # novo: AudioContext, destravar no toque, preferência, músicas, efeitos
├── App.svelte                # botão de som no cabeçalho; liga a trilha à foto (um $effect)
├── componentes/
│   ├── BotaoSom.svelte       # novo: 🔊 / 🔇, mostra e troca a preferência
│   ├── AberturaDuelo.svelte  # toca o efeito ao aparecer, corta ao sumir (pulou)
│   ├── ExplosaoDuelo.svelte  # toca o "BUM" ao aparecer
│   └── CenaTrouxa.svelte     # toca o efeito ao aparecer, corta ao sumir (pulou)
└── telas/
    └── Duelo.svelte          # efeito de acerto quando a etapa vira "acerto"

testes/
└── trilha.test.ts            # novo: trilha por fase/etapa/pausa/conexão; curva de tensão; duelo sem tempo

REGRAS.md                     # seção Som; resposta zero decidida
```

**Structure Decision**: a decisão "o que toca agora" é uma função pura de `trilha.ts`, sem Svelte e
sem áudio, para ser testada com Vitest como as regras do servidor. O motor (`som.svelte.ts`) só
executa: não conhece fases. Os efeitos ficam nos componentes das cenas porque o tempo de vida do
efeito é o da cena (pular corta), e assim nenhuma tela nova precisa saber de som. O servidor não muda.

### Diretrizes para código de interface

Iguais às das partes anteriores: telas só desenham a foto e enviam ações, só o básico do Svelte,
comentários e nomes em português. A referência do som é o protótipo (`prototipo/musica.js`): acorde
menor, notas curtas de oscilador, tique-taque agudo e alarme no fim; o código dele não é
reaproveitado.

## Complexity Tracking

Nenhuma violação a justificar.
