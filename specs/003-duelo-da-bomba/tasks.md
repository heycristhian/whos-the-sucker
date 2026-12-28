---

description: "Lista de tarefas da feature Duelo da bomba"
---

# Tasks: Duelo da bomba

**Input**: Design documents from `/specs/003-duelo-da-bomba/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/mensagens.md, quickstart.md

**Tests**: obrigatórios para as regras do jogo (constituição). O quickstart.md lista os testes que
precisam passar: grupos de empate, margem e dica, bomba entre 40 e 75 s de tempo aceso, vários
duelistas, presença no duelo e segredo da foto. Telas são validadas jogando e com os scripts de
navegador.

**Organization**: por história de usuário, na ordem da spec. O relógio da bomba e a fase `duelo`
nascem na US1 (dois duelistas); a US2 generaliza para vários grupos e três ou mais duelistas; a US3
cuida de quem assiste; a US4 liga as regras de presença da parte 2 ao duelo.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: pode ser feita em paralelo (arquivos diferentes, sem depender de tarefa incompleta)
- **[Story]**: história da spec

Caminhos relativos à raiz do repositório. Tudo das partes 1 e 2 continua valendo; mudar o mínimo
necessário nos arquivos existentes. Diretrizes de interface: seção "Diretrizes para código de
interface" do plan.md. Os termos **na mesa**, **conectado** e **fora** são os da parte 2; **pior
posição em disputa** é o de data-model.md (seção Duelo).

---

## Phase 1: Setup

**Purpose**: nada a instalar; só preparar os testes

- [ ] T001 Ampliar `testes/apoio.ts`: `montarMesa` aceita um banco com perguntas inteiras sem ano (para o duelo ter o que sortear) e um ajudante `terminarEmpatados(mesa, empates)` que joga a última rodada combinando chutes e votos para deixar os jogadores indicados empatados em pontos; `chutarDuelo(mesa, i, texto)` e `avancarDuelo(mesa)` entram junto com o código novo (T013 e T014)

---

## Phase 2: Foundational

**Purpose**: tipos, contas puras, funções do duelo e o ponto único de fim da partida

**⚠️ CRITICAL**: nenhuma história começa antes desta fase

- [ ] T002 Ampliar `compartilhado/mensagens.ts` com tudo de `contracts/mensagens.md`: `"duelo"` em `Fase`, `EtapaDuelo`, `DicaDuelo`, `FotoDuelo` na união `Foto`, o pedido `chutarDuelo` em `Pedidos`, `"duelo"` aceito em `avancar`, os erros `soComBomba` e `chuteRepetido` em `ERROS`, e as constantes da tabela "Constantes novas" de data-model.md
- [ ] T003 [P] Em `compartilhado/regras.ts`, criar `gruposDeEmpate`, `acertouNoDuelo` e `dicaDoDuelo` e dar a `classificar` um desempate opcional (data-model.md: "Regras de cálculo novas"; `GrupoEmpate.lugar`, `GrupoEmpate.ids`, `ChuteDuelo.dica`)
- [ ] T004 [P] Casos novos em `testes/regras.test.ts`: grupos no 1º, 2º e 3º; grupo que começa no 4º não entra; grupo que começa no 3º e passa dele; ordem do pior lugar para o melhor; margem de exatamente 10% vale e de 10,1% não; resposta pequena (2) só aceita o exato; dica "mais" e "menos"; `classificar` com desempate mantém os pontos e tira o empate
- [ ] T005 [P] Criar `servidor/duelo.ts` com as funções puras de data-model.md ("Funções puras do duelo"): `montarFila`, `prepararGrupo`, `embaralhar`, `proximoDaOrdem` e `eliminar`, usando `Duelo.ordem`, `Duelo.vivos` e `Duelo.eliminados` (research.md §4 e §5)
- [ ] T006 [P] Criar `testes/duelo-contas.test.ts` para `servidor/duelo.ts`: `prepararGrupo` com todos na mesa, com um fora (fica com o pior lugar), com um só na mesa (melhor lugar, sem duelo) e com nenhum (continua empatado); `embaralhar` com sorteador fixo; `proximoDaOrdem` dando a volta e pulando eliminados; `eliminar` grava a pior posição em disputa
- [ ] T007 Em `servidor/perguntas.ts`, criar `bancoDoDuelo(banco)` (filtra `!ano` e resposta inteira) e o sorteio do duelo reaproveitando `sortearUma`, com "da partida" = perguntas da partida + `Sala.perguntasDosDuelos` + `Duelo.usadas` (research.md §6); casos em `testes/perguntas.test.ts`
- [ ] T008 Em `servidor/salas.ts`, adicionar à `Sala` os campos `filaDuelos`, `duelo`, `desempate` e `perguntasDosDuelos` (data-model.md: Sala, campos novos), zerados em `novaSala` e em `jogarDeNovo`, e criar `#terminarPartida`: todos os caminhos que hoje levam a `fim` passam por ela (avançar depois da última rodada, com e sem chutes; regra dos 4 na última rodada; `encerrarPartida`). Por enquanto ela só vai ao `fim` (research.md §2); os testes das partes 1 e 2 devem continuar passando
- [ ] T009 Em `servidor/visao.ts`, a classificação do fim passa `Sala.desempate` a `classificar` (FR-022); caso novo em `testes/visao.test.ts` com desempate preenchido à mão

**Checkpoint**: `npm test` passa (partes 1 e 2 inteiras); nada muda para quem joga

---

## Phase 3: User Story 1 - Desempatar o 1º lugar com a bomba (Priority: P1) 🎯 MVP

**Goal**: dois empatados no 1º duelam com a bomba antes do pódio, e o pódio sai sem empate

**Independent Test**: spec.md, US1 (4 jogadores, 1 rodada, dois empatados no topo)

### Tests for User Story 1

- [ ] T010 [P] [US1] Criar `testes/duelo.test.ts` com os cenários de aceitação 1 a 7 da US1: entra no duelo em vez do placar; abertura de 5 s e depois pergunta, com a bomba no primeiro da ordem sorteada; só o dono chuta (`soComBomba`); chute fora da margem entra com dica; chute repetido é recusado (`chuteRepetido`); acerto mostra a resposta por 2 s com a bomba parada e passa a bomba com pergunta nova; explosão no tempo sorteado (relógio falso e `aleatorio` fixo: 40 000 e 75 000 ms), contando só a etapa `pergunta`; vencedor; `avancar { de: "duelo" }` leva ao `fim` com o desempate; sem empate no pódio, vai direto ao `fim`
- [ ] T011 [P] [US1] Casos novos em `testes/visao.test.ts` (contracts/mensagens.md, "O que nunca sai antes da hora"): nenhuma foto do duelo, em nenhuma etapa, tem o pavio, o tempo queimado ou tempo restante; `respostaCerta` só na etapa `acerto`; `pergunta` sem `certa`; `chutes` com no máximo 4, do mais recente ao mais antigo; nenhum token

### Implementation for User Story 1

- [ ] T012 [US1] Em `servidor/salas.ts`, `#terminarPartida` monta a fila (`montarFila` + `prepararGrupo`, gravando em `Sala.desempate` quem não duela) e abre o primeiro duelo: ordem sorteada (`Duelo.ordem`), etapa `abertura` com o alarme de `ABERTURA_DUELO_MS`, depois etapa `pergunta` com a pergunta do duelo e a bomba no primeiro da ordem (data-model.md: Duelo, "Estados do duelo")
- [ ] T013 [US1] Em `servidor/salas.ts`, criar a bomba (data-model.md: `Bomba.pavioMs`, `Bomba.queimadoMs`, `Bomba.acesaDesde`, `Bomba.cancelar`) com `pavioMs` sorteado pelo `aleatorio` da sala, e `#ajustarBomba`, que acende ou para conforme a regra "queima se, e só se" de data-model.md (research.md §3); chamar depois de toda mudança de etapa. Ao vencer o alarme: etapa `explosao` (`EXPLOSAO_DUELO_MS`), elimina quem tinha a bomba (`eliminar`, motivo `explodiu`) e, com um só vivo, etapa `vencedor` com o desempate gravado. Ampliar `testes/apoio.ts` com `chutarDuelo`
- [ ] T014 [US1] Em `servidor/salas.ts`, o pedido `chutarDuelo` (validações da tabela de data-model.md), registrado em `atender`: lê com `lerChute`, guarda em `Duelo.chutes` com a dica; no acerto, etapa `acerto` por `RESPOSTA_DUELO_MS` (bomba parada) e depois `pergunta` nova com a bomba no próximo da ordem (`proximoDaOrdem`). `avancar` aceita `{ de: "duelo" }` na etapa `vencedor` e vai ao `fim` (ou ao próximo duelo, na US2). Ampliar `testes/apoio.ts` com `avancarDuelo`
- [ ] T015 [US1] Em `servidor/visao.ts`, montar a `FotoDuelo` campo a campo, conforme `contracts/mensagens.md` (só os 4 últimos chutes, do mais recente; `respostaCerta` só no acerto; `bombaParada` falso por enquanto)
- [ ] T016 [P] [US1] Em `cliente/src/conexao.svelte.ts`, a função de enviar `chutarDuelo`, no mesmo jeito de `chutar`
- [ ] T017 [P] [US1] Criar `cliente/src/componentes/ChutesDuelo.svelte`: os chutes da foto (até 4), o mais recente em cima, os mais antigos esmaecendo, sem rolagem; números no formato brasileiro (`cliente/src/formato.ts`)
- [ ] T018 [P] [US1] Criar `cliente/src/componentes/AberturaDuelo.svelte` (research.md §8): tarjas de cinema, "EMPATE!", "Valendo o Nº lugar", os duelistas entrando de lados opostos com "VS" e a bomba caindo; um toque esconde a cena só neste aparelho; respeita `prefers-reduced-motion`. Referência visual: `prototipo/jogo.css`, seção da abertura do empate
- [ ] T019 [P] [US1] Criar `cliente/src/componentes/ExplosaoDuelo.svelte` (research.md §8): clarão, tela tremendo, onda de choque, estilhaços, "BUM!" e o boneco de quem explodiu arremessado e chamuscado, sem botão de pular; respeita `prefers-reduced-motion`. Referência visual: `prototipo/jogo.css`, seção da explosão
- [ ] T020 [US1] Criar `cliente/src/telas/Duelo.svelte` e ligar em `cliente/src/telas/Fase.svelte`: abertura (com "Prepare-se..." depois de pulada), pergunta, duelistas com quem tem a bomba destacado, bomba acesa sem tempo (`cliente/src/componentes/Bomba.svelte` ou um desenho próprio, sem número), lista de chutes, campo de chute só para o dono (com os erros do servidor), resposta no acerto, explosão e tela do vencedor com o botão do anfitrião ("VER O PÓDIO")

**Checkpoint**: roteiros 2 a 5 do quickstart.md funcionam no navegador; `npm test` passa

---

## Phase 4: User Story 2 - Vários empates e mais de dois duelistas (Priority: P1)

**Goal**: um duelo por grupo, do pior lugar para o melhor; com três ou mais, cada explosão tira um

**Independent Test**: spec.md, US2 (três empatados no 1º e dois no lugar seguinte)

### Tests for User Story 2

- [ ] T021 [P] [US2] Casos novos em `testes/duelo.test.ts` com os cenários de aceitação 1 a 6 da US2: dois grupos (o de baixo primeiro); grupo do 4º sem duelo; grupo que começa no 3º e passa dele; três duelistas com duas explosões (3º, depois 2º); bomba nova com pavio novo começando pelo próximo depois de quem explodiu; acerto passa pela ordem pulando eliminados; botão do vencedor leva ao próximo duelo e, no último, ao `fim`; perguntas não se repetem entre os duelos da partida

### Implementation for User Story 2

- [ ] T022 [US2] Em `servidor/salas.ts`, depois da explosão com dois ou mais vivos: etapa `pergunta` com pergunta nova e bomba nova (novo `Bomba.pavioMs`) no próximo da ordem depois de quem explodiu; `avancar { de: "duelo" }` abre o próximo grupo de `Sala.filaDuelos` (abertura de novo) ou vai ao `fim`; `Sala.perguntasDosDuelos` recebe as perguntas de cada duelo
- [ ] T023 [US2] Em `servidor/visao.ts`, `ultimoDuelo`, `vivos` e `eliminados` com a posição de cada um (contracts/mensagens.md)
- [ ] T024 [US2] Em `cliente/src/telas/Duelo.svelte`, mostrar os eliminados com a posição que ficaram (apagados) e o texto do botão do anfitrião: "PRÓXIMO DUELO" ou "VER O PÓDIO" (`ultimoDuelo`)

**Checkpoint**: roteiro 7 do quickstart.md funciona; `npm test` passa

---

## Phase 5: User Story 3 - Assistir ao duelo (Priority: P2)

**Goal**: todos acompanham o duelo, inclusive a TV, sem poder chutar

**Independent Test**: spec.md, US3 (2 duelistas e 3 aparelhos assistindo, um na TV)

### Tests for User Story 3

- [ ] T025 [P] [US3] Casos novos em `testes/duelo.test.ts`: um não duelista, um eliminado, um espectador atrasado e o anfitrião que só assiste recebem a mesma foto do duelo (pergunta, `comBomba`, chutes) e têm o `chutarDuelo` recusado (`soComBomba` ou `soJogador`); quem entra durante o duelo vira espectador atrasado

### Implementation for User Story 3

- [ ] T026 [US3] Em `cliente/src/telas/Espectador.svelte`, mostrar a tela do duelo na TV (mesma classe de letras grandes da parte 2), sem campo de chute; em `cliente/src/telas/Duelo.svelte`, quem não tem a bomba vê "Vez de X" no lugar do campo

**Checkpoint**: roteiro 8 do quickstart.md funciona

---

## Phase 6: User Story 4 - Saídas e quedas no duelo (Priority: P2)

**Goal**: o duelo nunca trava por causa de uma pessoa, e ninguém perde por causa do sinal

**Independent Test**: spec.md, US4 (desligar o Wi-Fi de quem tem a bomba por 20 s)

### Tests for User Story 4

- [ ] T027 [P] [US4] Casos novos em `testes/duelo.test.ts` com os cenários de aceitação 1 a 7 da US4: dono cai e a bomba para na hora (o tempo parado não conta), volta e ela continua; bomba passa para um duelista sem sinal e para na hora; 15 s fora pausa a sala e pergunta ao anfitrião; esperar e voltar continua com o tempo que faltava; continuar sem ele elimina com a pior posição (motivo `saiu`) e, se tinha a bomba, passa com pergunta nova e o mesmo pavio; sobra um, ele vence; não duelista que cai ou sai não pausa; remoção de duelista elimina; regra dos 4 não vale; a bomba nunca explode com o dono sem sinal (SC-002a)

### Implementation for User Story 4

- [ ] T028 [US4] Em `servidor/salas.ts`, chamar `#ajustarBomba` depois de toda mudança de presença e de pausa (`desligar`, `#mudouPresenca`, `#esperarPor`, `#despausar`), para a bomba parar com o dono sem sinal (research.md §3)
- [ ] T029 [US4] Em `servidor/salas.ts`, na fase `duelo`: `#venceuQueda` e `sair` deixam duelista pendente (pausa, como na partida) e não duelista `fora` sem pausa; depois de `decidirEspera` (continuar) e de `remover`, todo duelista que ficou `fora` é eliminado (`eliminar`, motivo `saiu`), com a bomba passando ao próximo com pergunta nova e o mesmo pavio, e vencedor se sobrar um (FR-024, FR-025, research.md §5)
- [ ] T030 [US4] Em `servidor/visao.ts`, `bombaParada` verdadeiro quando o dono está sem sinal (data-model.md: regra "queima se, e só se"); caso em `testes/visao.test.ts`
- [ ] T031 [US4] Em `cliente/src/telas/Duelo.svelte`, aviso "A bomba espera X voltar" quando `bombaParada`; a pausa da parte 2 (`cliente/src/componentes/Pausa.svelte`) continua por cima, sem mudança

**Checkpoint**: roteiro 6 do quickstart.md funciona; `npm test` passa

---

## Phase 7: Polish & Cross-Cutting Concerns

- [ ] T032 Atualizar `REGRAS.md` com as decisões listadas no plan.md ("REGRAS.md a atualizar")
- [ ] T033 [P] Conferir que `testes/carga.test.ts` continua passando e que nenhum alarme fica pendurado depois de apagar uma sala no meio de um duelo (`RelogioFalso.pendentes()`), inclusive a bomba
- [ ] T034 Rodar `npm test`, `npm run check` e `npm run build`; validar com o Chrome (scripts de navegador no scratchpad, um perfil por jogador) os roteiros 2 a 8 do quickstart.md e conferir nas mensagens recebidas que nenhuma traz o pavio nem a resposta antes da hora
- [ ] T035 Playtest com celulares de verdade, seguindo o quickstart.md (feito pelo usuário)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)** e **Foundational (Phase 2)**: antes de tudo
- **US1 (Phase 3)**: depois da Foundational; cria a fase `duelo`, a bomba e as telas
- **US2 (Phase 4)**: depois da US1 (generaliza a explosão e a fila)
- **US3 (Phase 5)**: depois da US1 (só a tela de quem assiste); independe da US2
- **US4 (Phase 6)**: depois da US1 (precisa da bomba); a eliminação por saída usa o `eliminar` da US2,
  então fazer depois da US2
- **Polish (Phase 7)**: depois das histórias

### Within Each User Story

- Testes primeiro, falhando; depois servidor; depois foto; depois telas
- Tarefas no mesmo arquivo (`servidor/salas.ts`, `testes/duelo.test.ts`) seguem a ordem dos IDs

---

## Parallel Examples

```text
Foundational: T003 (regras.ts) e T004 (regras.test.ts) junto com T005 (duelo.ts) e T006 (duelo-contas.test.ts)
US1: T010 e T011 (testes) junto com T016 a T019 (conexão e componentes do aparelho)
US2: T021 (testes) junto com T024 (tela) depois de T023
US4: T027 (testes) junto com T031 (tela)
```

---

## Implementation Strategy

### MVP First

Setup, Foundational e US1: o empate no 1º entre dois jogadores, o caso do teste do usuário, passa a
ter campeão.

### Incremental Delivery

1. Foundational → nada muda para quem joga; o fim da partida passa por um ponto só
2. US1 → duelo de dois, abertura, bomba, explosão e pódio sem empate
3. US2 → vários grupos e três ou mais duelistas
4. US3 → TV e quem assiste
5. US4 → quedas e saídas no duelo
6. Polish → REGRAS.md, verificação e playtest

Todas as fases numa execução só, com commit ao fim de cada fase (ritmo combinado na parte 2).

---

## Notes

- As partes 1 e 2 têm 272 testes; todos devem continuar passando a cada fase.
- `servidor/salas.ts` continua concentrando fases e alarmes: manter os comentários apontando para
  FR, data-model.md e research.md, como nas partes anteriores.
- Qualquer dúvida de regra: spec.md primeiro, depois REGRAS.md.
