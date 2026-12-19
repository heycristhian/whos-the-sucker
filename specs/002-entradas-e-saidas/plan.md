# Implementation Plan: Entradas e saídas

**Branch**: `002-entradas-e-saidas` | **Date**: 2026-12-19 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/002-entradas-e-saidas/spec.md`

## Summary

Faz o jogo nunca travar por causa de uma pessoa. O servidor passa a saber quem está conectado,
tolera quedas de até 15 s, pausa a sala com o tempo que faltava quando alguém sai ou não volta, troca
o anfitrião ausente, para a partida no lobby quando sobram menos de 4 e a retoma depois. Entram a
saída com confirmação, a remoção, a entrada tardia como espectador e a volta por outro aparelho com
aprovação. O aparelho passa a ser lembrado pelo navegador. Mesma tecnologia da parte 1, sem
dependências novas.

## Technical Context

**Language/Version**: TypeScript 6.0 em Node.js 24+ (igual à parte 1)

**Primary Dependencies**: Socket.IO 4.8, Svelte 5, Vite 8, sirv 3 (nenhuma nova)

**Storage**: memória do servidor; no navegador, `localStorage` com a sessão (research §1)

**Testing**: Vitest 5 com `RelogioFalso` e conexões falsas; `svelte-check`; scripts de navegador
para as telas

**Target Platform**: igual à parte 1 (servidor Windows e Linux; Safari do iPhone e Chrome do
Android)

**Project Type**: aplicação web com servidor e telas num mesmo projeto

**Performance Goals**: mudanças de presença em todos os aparelhos em até 1 s (SC-007); volta
automática em até 3 s depois do sinal (SC-001)

**Constraints**: tolerância de queda de 15 s; nenhum segredo para quem volta ou chega atrasado;
funciona em rede local sem HTTPS; interface em português do Brasil

**Scale/Scope**: igual à parte 1 (até 10 salas, ~160 pessoas); 1 tela nova de aviso (pausa) e
mudanças em 6 telas

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Princípio ou regra | Como o plano atende | Antes | Depois |
|---|---|---|---|
| I. Celular primeiro | avisos de pausa e pedidos como faixas sobre a tela atual; toque no boneco para remover | OK | OK |
| II. Entrar sem atrito | volta sem digitar nada no mesmo aparelho; atrasado entra só com apelido e boneco | OK | OK |
| III. O jogo nunca trava | tolerância, pausa, troca de anfitrião, regra dos 4 e retomada: cumpre o que a parte 1 deixou como exceção | OK | OK |
| IV. Segredo até a hora certa | foto continua numa só função; atrasados e quem volta testados; token novo na volta por outro aparelho | OK | OK |
| V. Zoação, nunca humilhação | removido vê aviso neutro e pode voltar; nada expõe quem saiu | OK | OK |
| VI. Perguntas confiáveis | sem mudança; sorteio por rodada continua só com o banco conferido | OK | OK |
| VII. Simplicidade | sem dependência nova, sem banco; um mecanismo de pausa para todos os casos | OK | OK |
| Restrições técnicas | mesma tecnologia; som e duelo ficam fora | OK | OK |
| Fluxo e qualidade | testes das transições de presença e da foto; REGRAS.md atualizado junto | OK | OK |

**Resultado:** aprovado, sem exceções. A exceção do Princípio III registrada na parte 1 fica
resolvida.

**REGRAS.md a atualizar na implementação:** decisões da spec que ele não tem (pausa na queda depois
de 15 s, rodada descartada antes da revelação, encerrar partida parada, atrasados viram jogadores
na partida parada, quem saiu não ocupa vaga e aguarda se a sala estiver cheia, várias abas do mesmo
navegador são o mesmo jogador) e tirar da lista "Em aberto" as duas perguntas já decididas.

## Project Structure

### Documentation (this feature)

```text
specs/002-entradas-e-saidas/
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
└── mensagens.ts         # situação do jogador, pausa, pedidos e eventos novos, erros, TOLERANCIA_QUEDA_MS

servidor/
├── salas.ts             # presença, pausa, pendentes, anfitrião, regra dos 4, espectadores, pedidos de volta
├── presenca.ts          # novo: contas puras de quem está conectado, na mesa e ocupando vaga
├── visao.ts             # campos novos da foto; espectador para todo não jogador
└── perguntas.ts         # sorteio de uma pergunta por rodada

cliente/src/
├── conexao.svelte.ts    # localStorage, marca "saiu", eventos removido e voltaAprovada/Recusada
├── App.svelte           # aviso de pausa e de pedidos por cima de qualquer tela; botão Sair
├── telas/
│   ├── Inicio.svelte    # "Voltar para a sala", "Já estava jogando?" e aviso de removido
│   ├── Lobby.svelte     # partida parada: rodadas jogadas, retomar e encerrar
│   └── Espectador.svelte # também para atrasados e quem aguarda vaga, sem comandos
└── componentes/
    ├── Boneco.svelte    # apagado para caiu, pendente e fora
    ├── Mesa.svelte      # anfitrião toca no boneco para remover
    ├── Pausa.svelte     # novo: quem está sendo esperado; esperar, continuar e desistir
    ├── PedidoVolta.svelte # novo: aprovar ou recusar, só no anfitrião
    └── Confirmar.svelte # novo: confirmação de sair, remover e encerrar

testes/
├── apoio.ts             # derrubar e religar conexões, ajudantes de sair e pedir volta
├── presenca.test.ts     # novo: contas de presença e vagas
├── entradas.test.ts     # novo: quedas, pausa, saídas, anfitrião, regra dos 4, atrasados, outro aparelho
└── visao.test.ts        # casos novos de segredo
```

**Structure Decision**: as contas de presença (quem está conectado, na mesa, ocupando vaga) ficam em
`servidor/presenca.ts`, como funções puras, para serem testadas sozinhas e para o `salas.ts` não
crescer com elas. O resto da lógica fica em `salas.ts`, que já é dono das fases e dos alarmes.

### Diretrizes para código de interface

Iguais às da parte 1: um arquivo por tela, telas só desenham a foto e enviam ações, só o básico do
Svelte, comentários em português e nomes em português. Os avisos (pausa, pedido de volta) são
componentes que o `App.svelte` mostra por cima da tela da fase, para nenhuma tela precisar saber
deles.

## Complexity Tracking

Nenhuma violação a justificar.
