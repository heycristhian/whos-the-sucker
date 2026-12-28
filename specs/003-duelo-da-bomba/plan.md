# Implementation Plan: Duelo da bomba

**Branch**: `003-duelo-da-bomba` | **Date**: 2026-12-28 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/003-duelo-da-bomba/spec.md`

## Summary

Resolve os empates do pódio com o Duelo da bomba antes de mostrar o pódio. O servidor ganha uma fase
nova, `duelo`, com cinco etapas (abertura, pergunta, acerto, explosão, vencedor) e uma fila de
duelos, do pior lugar para o melhor. A bomba é um relógio só do servidor: o momento da explosão é
sorteado ali e nunca entra na foto. Ela só queima quando há uma pergunta aberta, a sala não está
pausada e quem a segura está conectado. As contas puras (grupos de empate, acerto com 10% de margem,
"é mais"/"é menos") ficam em `compartilhado/regras.ts`. No aparelho entram uma tela de duelo e as
cenas de abertura e de explosão. Mesma tecnologia das partes 1 e 2, sem dependências novas.

## Technical Context

**Language/Version**: TypeScript 6.0 em Node.js 24+ (igual às partes 1 e 2)

**Primary Dependencies**: Socket.IO 4.8, Svelte 5, Vite 8, sirv 3 (nenhuma nova)

**Storage**: memória do servidor (igual às partes anteriores)

**Testing**: Vitest 5 com `RelogioFalso`, conexões falsas e `aleatorio` fixo; `svelte-check`;
scripts de navegador para as telas

**Target Platform**: igual às partes anteriores (servidor Windows e Linux; Safari do iPhone e Chrome
do Android)

**Project Type**: aplicação web com servidor e telas num mesmo projeto

**Performance Goals**: chute, dica, passagem da bomba e explosão em todos os aparelhos em até 1 s
(SC-004)

**Constraints**: momento da explosão e resposta certa nunca saem do servidor antes da hora (SC-003);
bomba entre 40 e 75 s de tempo aceso (SC-002); nunca explode com o dono sem sinal (SC-002a);
interface em português do Brasil

**Scale/Scope**: igual às partes anteriores (até 10 salas, ~160 pessoas); 1 tela nova (duelo), 2
cenas novas (abertura e explosão), mudanças no pódio

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Princípio ou regra | Como o plano atende | Antes | Depois |
|---|---|---|---|
| I. Celular primeiro | tela do duelo em pé, campo de chute grande só para quem tem a bomba, lista curta sem rolagem; TV legível | OK | OK |
| II. Entrar sem atrito | nada muda na entrada; quem chega no duelo assiste como atrasado | OK | OK |
| III. O jogo nunca trava | regras de presença da parte 2 valem para os duelistas; bomba para com o dono sem sinal; duelista dispensado sai do duelo; sobra um, ele vence | OK | OK |
| IV. Segredo até a hora certa | momento da explosão só no servidor (nem tempo restante na foto); resposta certa só na etapa de acerto; testes da foto do duelo | OK | OK |
| V. Zoação, nunca humilhação | abertura pulável; explosão não pulável por ser o resultado do duelo (é essencial), com cerca de 3 s; o duelo não tira pontos | OK | OK |
| VI. Perguntas confiáveis | só o banco conferido, filtrado (resposta inteira, sem ano) | OK | OK |
| VII. Simplicidade | uma fase nova com etapas, um relógio de bomba, sem dependência nova, sem opção nova | OK | OK |
| Restrições técnicas | mesma tecnologia; som fica para a parte 4 | OK | OK |
| Fluxo e qualidade | testes das contas, do fluxo e da foto; REGRAS.md atualizado junto | OK | OK |

**Resultado:** aprovado, sem exceções. A explosão não pulável está de acordo com o Princípio V: ela
é essencial (mostra quem perdeu) e curta.

**REGRAS.md a atualizar na implementação:** as três decisões da clarificação (bomba parada durante a
resposta, bomba parada com o dono sem sinal, empate grande segue a regra normal), quem estava fora no
fim fica com o pior lugar do grupo sem duelar, e o banco do duelo (já marcado na spec).

## Project Structure

### Documentation (this feature)

```text
specs/003-duelo-da-bomba/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── mensagens.md
└── tasks.md             # criado depois, pelo /speckit-tasks
```

### Source Code (repository root)

Só os arquivos que mudam ou nascem:

```text
compartilhado/
├── mensagens.ts         # fase "duelo", FotoDuelo, pedido chutarDuelo, erros e tempos novos
└── regras.ts            # gruposDeEmpate, acertouNoDuelo, dicaDoDuelo, classificar com desempate

servidor/
├── duelo.ts             # novo: montar a fila, ordem sorteada, eliminar, passar a bomba (funções puras)
├── salas.ts             # fase duelo: entrada no lugar do "fim", etapas, relógio da bomba, presença
├── visao.ts             # foto do duelo; pódio com o resultado dos duelos
└── perguntas.ts         # banco do duelo (filtro) reaproveitando sortearUma

cliente/src/
├── conexao.svelte.ts    # pedido chutarDuelo
├── telas/
│   ├── Fase.svelte      # nova fase
│   ├── Duelo.svelte     # novo: pergunta, duelistas, bomba acesa, lista de chutes, campo do dono
│   └── Espectador.svelte # mostra o duelo na TV
└── componentes/
    ├── AberturaDuelo.svelte  # novo: tarjas, "EMPATE!", lugar, VS, bomba caindo (pulável no aparelho)
    ├── ExplosaoDuelo.svelte  # novo: clarão, tremor, onda, estilhaços, "BUM!", boneco arremessado
    └── ChutesDuelo.svelte    # novo: últimos 4 chutes, mais recente em cima, esmaecendo

testes/
├── apoio.ts             # mesa que termina empatada, chutar no duelo
├── regras.test.ts       # casos novos: grupos, margem, dica, classificação com desempate
├── duelo.test.ts        # novo: fila, etapas, bomba, explosão, vários duelistas, presença
└── visao.test.ts        # segredo da foto do duelo
```

**Structure Decision**: as decisões do duelo que não dependem de relógio nem de rede (quem duela,
ordem, quem fica com qual lugar, para quem a bomba passa) ficam em `servidor/duelo.ts`, como funções
puras, igual ao `presenca.ts` da parte 2. O `salas.ts` fica só com o que já é dele: fases, alarmes e
presença. As contas que o aparelho também poderia usar (margem e dica) ficam em `regras.ts`.

### Diretrizes para código de interface

Iguais às das partes anteriores: um arquivo por tela, telas só desenham a foto e enviam ações, só o
básico do Svelte, comentários e nomes em português. As cenas de abertura e explosão são componentes
que a tela do duelo mostra conforme a etapa da foto. Pular a abertura é só local: o componente some,
e a tela mostra "Prepare-se..." até a etapa mudar. A referência visual é o protótipo
(`prototipo/jogo.html`, `jogo.css`, seção do duelo); o código dele não é reaproveitado.

## Complexity Tracking

Nenhuma violação a justificar.
