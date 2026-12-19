---

description: "Lista de tarefas da feature Entradas e saídas"
---

# Tasks: Entradas e saídas

**Input**: Design documents from `/specs/002-entradas-e-saidas/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/mensagens.md, quickstart.md

**Tests**: obrigatórios para as regras do jogo (constituição). O plano pede testes das transições de
presença, da pausa, da regra dos 4 e da foto de quem volta e dos atrasados (research.md §9). Telas
são validadas jogando e com os scripts de navegador.

**Organization**: por história de usuário, na ordem da spec. A pausa nasce na US1 (queda de mais de
15 s) e é reaproveitada pela US2 (saída de propósito).

## Format: `[ID] [P?] [Story] Description`

- **[P]**: pode ser feita em paralelo (arquivos diferentes, sem depender de tarefa incompleta)
- **[Story]**: história da spec

Caminhos relativos à raiz do repositório. Tudo da parte 1 continua valendo; mudar o mínimo necessário
nos arquivos existentes. Diretrizes de interface: seção "Diretrizes para código de interface" do
plan.md. Os termos **conectado**, **na mesa**, **fora** e **ocupa vaga** são os de data-model.md.

---

## Phase 1: Setup

**Purpose**: nada a instalar; só preparar os testes

- [X] T001 Ampliar `testes/apoio.ts`: a `Mesa` guarda a sessão (codigo, token) de cada jogador, para os testes poderem reconectar o mesmo aparelho; `RelogioFalso` continua igual. Os ajudantes que dependem de código novo entram junto com ele: `derrubar()` e `religar()` na T007, `decidir(esperar)` na T013, `sair(i)` e `remover(id)` na T021

---

## Phase 2: Foundational

**Purpose**: tipos, presença, alarme pausável, sorteio por rodada e a base da foto

**⚠️ CRITICAL**: nenhuma história começa antes desta fase

- [X] T002 Ampliar `compartilhado/mensagens.ts` com tudo de `contracts/mensagens.md`: pedidos novos e alterados no mapa `Pedidos`, eventos `removido`, `voltaAprovada` e `voltaRecusada` em `ServidorParaCliente`, erros novos em `ERROS`, `situacao` em `JogadorVisivel`, `anfitriaoId`, `pausa` e `pedidosVolta` na foto, `atrasado` e `aguardando` em `Voce`, `partidaParada` na foto do lobby; os tipos de data-model.md `Jogador.situacao`, `Jogador.motivoFora`; a constante `TOLERANCIA_QUEDA_MS`
- [X] T003 [P] Criar `servidor/presenca.ts` com funções puras sobre a lista de jogadores e espectadores: `conectados`, `naMesa`, `ocupamVaga` e `cabeMais` (limite de 16), seguindo a tabela "Termos" e `Jogador.situacao` de data-model.md
- [X] T004 [P] Escrever `testes/presenca.test.ts`: cada situação de `Jogador.situacao` (data-model.md) contada certo em `conectados`, `naMesa` e `ocupamVaga`; espectador atrasado ocupa vaga; antigo anfitrião espectador não ocupa; `cabeMais` em 15 e 16
- [X] T005 Em `servidor/salas.ts`, trocar `Sala.cancelarAlarme` por `Sala.alarme` (data-model.md: `{ prazo, acao }`) e criar `#pausarAlarme` e `#retomarAlarme`, que guardam e devolvem o tempo que faltava e empurram `Rodada.prazo` (research.md §3); os testes da parte 1 em `testes/salas.test.ts` devem continuar passando
- [X] T006 Em `servidor/salas.ts` e `servidor/perguntas.ts`, sortear uma pergunta por rodada ao abrir a rodada, evitando as de `Sala.perguntasUsadas` e as já usadas na partida (data-model.md: `Sala.perguntasDaPartida`; research.md §7); ajustar `testes/perguntas.test.ts` e os testes de "não repetir" de `testes/salas.test.ts`
- [X] T007 Em `servidor/salas.ts`, guardar `Jogador.situacao`, `Jogador.caiuEm` e `Jogador.motivoFora` (data-model.md), começando em `conectado`, e contar as conexões por token: o `disconnect` passa a chamar um tratamento de queda que, quando a última conexão de um token fecha, marca `caiu` e retransmite; uma conexão que volta marca `conectado`. Em `testes/apoio.ts`, o `CanalFalso` ganha `derrubar()` (chama esse tratamento de queda) e a mesa ganha `religar(mesa, i)` (nova conexão do mesmo aparelho, que envia `retomar` com a sessão guardada)
- [X] T008 Em `servidor/visao.ts`, preencher `situacao` de cada jogador, `anfitriaoId`, `pausa` (nada por enquanto), `voce.espectador` para todo aparelho que não é jogador na mesa, `voce.atrasado` e `voce.aguardando`, conforme `contracts/mensagens.md`; casos novos em `testes/visao.test.ts` (situação visível, nenhum token, espectador genérico sem segredos)
- [X] T009 Em `cliente/src/conexao.svelte.ts`, guardar a sessão em `localStorage` com a marca `saiu` (research.md §1); só enviar `retomar` ao conectar quando `saiu` estiver desligada; função `marcarSaida()` para as telas
- [X] T010 [P] Em `cliente/src/componentes/Boneco.svelte`, mostrar o boneco apagado (cinza e transparente) para `caiu`, `pendente` e `fora`; em `cliente/src/componentes/Mesa.svelte`, repassar a situação de cada jogador
- [X] T011 [P] Criar `cliente/src/componentes/Confirmar.svelte`: caixa de confirmação com texto, botão de confirmar e de cancelar, usada por sair, remover e encerrar

**Checkpoint**: `npm test` passa (parte 1 inteira); fechar uma aba apaga o boneco nos outros aparelhos

---

## Phase 3: User Story 1 - Cair e voltar sem perder o lugar (Priority: P1) 🎯 MVP

**Goal**: queda e aba fechada não tiram ninguém do jogo; ausentes não seguram fases; depois de 15 s,
pausa e pergunta ao anfitrião

**Independent Test**: com 4 aparelhos, deixar um offline por 10 s durante o chute e outro fechar e
reabrir a aba; os dois voltam ao lugar com os pontos. Deixar um offline por 20 s: o jogo pausa e o
anfitrião decide.

### Tests for User Story 1

- [ ] T012 [P] [US1] Em `testes/entradas.test.ts`, casos de queda: volta antes de 15 s sem pausa e com os pontos; volta depois de fechar a aba (`religar`) no mesmo lugar; todos os conectados chutaram com um caído encerra o chute na hora; o mesmo na votação; quem volta com o chute aberto ainda chuta e com a votação aberta ainda vota; várias conexões do mesmo token só caem quando a última fecha
- [ ] T013 [P] [US1] Em `testes/apoio.ts`, ajudante `decidir(esperar)` na `Mesa`. Em `testes/entradas.test.ts`, casos de pausa: caído há 15 s vira `pendente` e a sala pausa; durante a pausa `chutar`, `votar`, `encerrarVotacao`, `revelarTrouxa` e `avancar` respondem `pausado`; `decidirEspera` com esperar mantém a pausa e a volta dele a encerra; com continuar (ou desistir) ele fica `fora` com `motivoFora` dispensado; o cronômetro retoma com o tempo que faltava, no chute e nos 2,5 s do "Hora de votar"; duas quedas juntas viram uma pausa só; dispensado volta sozinho pelo `retomar` com os pontos

### Implementation for User Story 1

- [ ] T014 [US1] Em `servidor/salas.ts`, ao fechar a última conexão ou ao alguém ficar fora, conferir de novo "todos chutaram" e "todos votaram" só com os jogadores conectados (FR-004), e usar a mesma conta em `chutar` e `votar`
- [ ] T015 [US1] Em `servidor/salas.ts`, alarme de queda por token (`TOLERANCIA_QUEDA_MS`); ao vencer com a partida em andamento, colocar o jogador em `Sala.pendentes` e pausar a sala (data-model.md: `Sala.pendentes`, `Sala.pausa`); cancelar o alarme quando a conexão voltar e ao apagar a sala
- [ ] T016 [US1] Em `servidor/salas.ts`, pedido `decidirEspera` (só anfitrião, só com a sala pausada): esperar liga `Sala.pausa.esperando`; não esperar dispensa todos os pendentes e retoma o alarme; a volta de um pendente o tira da lista e, com a lista vazia, a pausa acaba sozinha; recusar com `pausado` os pedidos de jogo durante a pausa
- [ ] T017 [US1] Em `servidor/salas.ts`, `retomar` de jogador `fora` com `motivoFora` dispensado o devolve como conectado, com os pontos; `retomar` de quem saiu ou foi removido responde `voceSaiu` (contracts/mensagens.md)
- [ ] T018 [US1] Em `servidor/visao.ts`, preencher `pausa` com os pendentes e `esperando`, e congelar `restanteMs` do chute durante a pausa; caso em `testes/visao.test.ts`
- [ ] T019 [P] [US1] Criar `cliente/src/componentes/Pausa.svelte`: faixa por cima da tela com quem está sendo esperado; para o anfitrião, botões "Esperar" e "Continuar sem" e, enquanto espera, "Desistir de esperar"
- [ ] T020 [US1] Em `cliente/src/App.svelte`, mostrar `Pausa` por cima da tela da fase quando a foto tiver `pausa`; em `cliente/src/conexao.svelte.ts`, quando `retomar` responder `voceSaiu`, ligar a marca `saiu` e voltar ao início

**Checkpoint**: roteiro 2, 3 e 4 do quickstart.md funcionam

---

## Phase 4: User Story 2 - Sair, remover e decidir se espera (Priority: P1)

**Goal**: saída com confirmação e pausa na hora, remoção pelo boneco, volta pelo mesmo link e anfitrião
sempre presente

**Independent Test**: com 5 aparelhos, um sai no chute (continuar), outro sai na votação (esperar e
desistir), o anfitrião remove um terceiro e depois sai; a partida segue até o fim.

### Tests for User Story 2

- [ ] T021 [P] [US2] Em `testes/apoio.ts`, ajudantes `sair(i)` e `remover(id)` na `Mesa`. Em `testes/entradas.test.ts`, casos de saída e remoção: sair durante a partida pausa na hora; sair no lobby sem partida tira da lista; remover deixa `fora` com `motivoFora` removido, manda `removido` às conexões dele e não pausa; o anfitrião não remove a si mesmo; `voltar` de quem saiu ou foi removido devolve o lugar com os pontos; o apelido de quem saiu continua reservado; no lobby, caído há 15 s sai da lista e `podeComecar` não o conta
- [ ] T022 [P] [US2] Em `testes/entradas.test.ts`, casos de anfitrião: anfitrião que sai passa o comando a um jogador conectado sorteado; anfitrião caído há 15 s também; anfitrião espectador que some passa o comando a um jogador e, ao voltar, vê a tela de espectador sem comando; a pergunta de esperar aberta passa para o novo anfitrião; sem ninguém conectado, o comando passa a quem voltar primeiro

### Implementation for User Story 2

- [ ] T023 [US2] Em `servidor/salas.ts`, pedido `sair`: no lobby sem partida tira da lista (como o `#liberarLugarAnterior` da parte 1); com a partida em andamento marca `motivoFora` saiu e entra em `Sala.pendentes` na hora, pausando; no lobby da partida parada fica `fora` sem pausa; manda `removido` com motivo `saiu` às outras conexões do mesmo jogador (outras abas do mesmo navegador), para todas voltarem ao início, e desliga as conexões
- [ ] T024 [US2] Em `servidor/salas.ts`, pedido `remover` (só anfitrião, nunca a si mesmo): `fora` com `motivoFora` removido, ou fora da lista no lobby sem partida; emite `removido`; não pausa
- [ ] T025 [US2] Em `servidor/salas.ts`, pedido `voltar` (codigo e token de quem saiu ou foi removido): volta como conectado com os pontos (data-model.md: transições de `Jogador.situacao`); no lobby sem partida responde `semSala` para a tela oferecer entrar de novo
- [ ] T026 [US2] Em `servidor/salas.ts`, `#garantirAnfitriao` (research.md §5), chamado depois de toda mudança de presença: sorteia um jogador conectado quando o anfitrião saiu ou está caído há 15 s; com anfitrião espectador, guarda o token antigo como `Espectador` sem apelido e com `atrasado` falso (data-model.md: `Espectador.atrasado`); `sair` do anfitrião passa o comando antes de sair
- [ ] T027 [US2] No alarme de queda de `servidor/salas.ts`, no lobby sem partida tirar o jogador da lista em vez de pausar (FR-006)
- [ ] T028 [P] [US2] Em `cliente/src/App.svelte`, botão "Sair" discreto em todas as telas da sala, com `Confirmar`; ao confirmar envia `sair`, chama `marcarSaida()` e volta ao início; em `cliente/src/conexao.svelte.ts`, o evento `removido` faz o mesmo e, só com o motivo `removido`, guarda o aviso "Você foi removido da sala"
- [ ] T029 [P] [US2] Em `cliente/src/componentes/Mesa.svelte`, o anfitrião toca no boneco de outro jogador e confirma com `Confirmar` para enviar `remover`
- [ ] T030 [US2] Em `cliente/src/telas/Inicio.svelte`, quando houver sessão com `saiu` para a sala do link (ou a última sala), mostrar "Voltar para a sala como (apelido)", que envia `voltar` e desliga a marca; mostrar o aviso de removido quando houver; se `voltar` responder `semSala`, seguir para o formulário de entrar
- [ ] T031 [US2] Em `cliente/src/telas/Lobby.svelte` e nas telas que mostram o anfitrião, usar `anfitriaoId` da foto para indicar quem comanda e mostrar os botões de comando para quem acabou de receber o comando

**Checkpoint**: roteiro 5, 6, 7 e 15 do quickstart.md funcionam

---

## Phase 5: User Story 3 - Menos de 4 jogadores (Priority: P1)

**Goal**: com menos de 4 na mesa, a partida para no lobby, retoma com os mesmos pontos ou termina

**Independent Test**: partida de 5 rodadas com 4; na 2ª um sai e o anfitrião continua; todos no
lobby; entra um novo; a partida segue com os pontos. Na última rodada, vai ao pódio.

### Tests for User Story 3

- [ ] T032 [P] [US3] Em `testes/entradas.test.ts`, casos da regra dos 4: em chute e votação a rodada é descartada (sem pontos, `numeroRodada` não avança, pergunta não volta); em revelação, trouxa e placar a rodada vale; na última rodada vai a `fim`; caído há menos de 15 s ainda conta na mesa; a pergunta de esperar aberta deixa de valer; `comecar` no lobby da partida parada mantém pontos e segue na rodada seguinte até completar `config.rodadas`; quem entra nesse lobby joga com zero pontos; `encerrarPartida` vai a `fim` com os pontos até ali

### Implementation for User Story 3

- [ ] T033 [US3] Em `servidor/salas.ts`, conferir a regra dos 4 com `naMesa` (servidor/presenca.ts) sempre que alguém fica fora; aplicar FR-016a (descartar antes da revelação) e FR-019 (última rodada vai a `fim`); preencher `Sala.partidaParada` (data-model.md) com as rodadas jogadas, parar o alarme e limpar a pausa
- [ ] T034 [US3] Em `servidor/salas.ts`, `comecar` no lobby com `Sala.partidaParada` retoma a partida sem zerar pontos, contando só quem está na mesa; `entrarSala` nesse lobby entra como jogador; pedido `encerrarPartida` (só anfitrião, só com partida parada) vai a `fim`
- [ ] T035 [US3] Em `servidor/visao.ts`, `partidaParada` com `rodadasJogadas` e `totalRodadas` na foto do lobby, e `podeComecar` contando só quem está na mesa; a lista de jogadores do lobby mostra só quem está na mesa ou aguardando, sem quem está fora (FR-006); o pódio inclui quem está fora; casos em `testes/visao.test.ts`
- [ ] T036 [US3] Em `cliente/src/telas/Lobby.svelte`, com `partidaParada`: aviso "Partida parada: esperando mais gente", rodadas jogadas, botão "Continuar a partida" (envia `comecar`) e "Encerrar a partida" com `Confirmar` (envia `encerrarPartida`)

**Checkpoint**: roteiro 8, 9, 10 e 11 do quickstart.md funcionam

---

## Phase 6: User Story 4 - Chegar atrasado (Priority: P2)

**Goal**: quem chega com a partida em andamento assiste e joga na próxima; vagas contam só quem ocupa

**Independent Test**: com a partida em andamento, entrar com um 5º aparelho; ele assiste sem campos e
sem segredos; no "jogar de novo", está no lobby.

### Tests for User Story 4

- [ ] T037 [P] [US4] Em `testes/entradas.test.ts`, casos de entrada tardia e vagas: `entrarSala` com a partida em andamento cria `Espectador` atrasado; apelido não repete com jogadores (inclusive fora) nem com espectadores; limite de 16 com `ocupamVaga`; atrasados viram jogadores com zero pontos quando a partida para no lobby e no `jogarDeNovo`; no `jogarDeNovo` quem está fora sai da lista; quem volta com a sala cheia fica `aguardando` e entra quando abre vaga, na ordem de chegada
- [ ] T038 [P] [US4] Em `testes/visao.test.ts`, a foto do espectador atrasado e de quem aguarda vaga em todas as fases não tem dono de chute, voto alheio nem resposta antes da hora, nem botões de comando (`voce.anfitriao` falso)

### Implementation for User Story 4

- [ ] T039 [US4] Em `servidor/salas.ts`, lista `Sala.espectadores` (data-model.md: `Espectador.token`, `Espectador.apelido`, `Espectador.boneco`, `Espectador.atrasado`); `entrarSala` em qualquer fase: no lobby entra como jogador, com a partida em andamento como espectador atrasado; recusa com `salaCheia` usando `cabeMais` (servidor/presenca.ts); `retomar` e `sair` também valem para espectadores
- [ ] T040 [US4] Em `servidor/salas.ts`, situação `aguardando` (data-model.md: `Jogador.situacao`): `voltar` e `retomar` com a sala cheia colocam o jogador nela; ao abrir vaga, o primeiro que aguarda volta como conectado; `jogarDeNovo` transforma atrasados e quem aguarda em jogadores e tira da lista quem está fora; a parada no lobby transforma os atrasados em jogadores
- [ ] T041 [US4] Em `cliente/src/telas/Espectador.svelte` e `cliente/src/App.svelte`, mostrar a tela de espectador para atrasados e para quem aguarda, sem os botões de comando, com o aviso "Você entra na próxima partida" ou "Sala cheia: você volta quando abrir uma vaga"; em `cliente/src/telas/Inicio.svelte`, tirar `partidaEmAndamento` de `ERROS_DA_SALA`

**Checkpoint**: roteiro 12 do quickstart.md funciona

---

## Phase 7: User Story 5 - Voltar por outro aparelho (Priority: P3)

**Goal**: quem perdeu o aparelho volta tocando no seu boneco, com aprovação do anfitrião

**Independent Test**: desligar um aparelho; noutro navegador, abrir o link, tocar no boneco dele e
aprovar; ele continua com os pontos e o aparelho antigo perde o lugar.

### Tests for User Story 5

- [ ] T042 [P] [US5] Em `testes/entradas.test.ts`, casos do pedido de volta: `consultarSala` lista só apelido e boneco de quem não está conectado; `pedirVolta` para jogador conectado responde `jogadorPresente`; aprovar gera token novo, liga a conexão que pediu, manda `voltaAprovada` só para ela e o token antigo passa a receber `lugarAssumido`; recusar manda `voltaRecusada`; o jogador que volta sozinho cancela os pedidos para ele; `responderVolta` de pedido encerrado responde `pedidoEncerrado`; pedido de quem já está noutra sala

### Implementation for User Story 5

- [ ] T043 [US5] Em `servidor/salas.ts`, pedidos `consultarSala`, `pedirVolta` e `responderVolta` e a lista `Sala.pedidosVolta` (data-model.md), com troca do token do jogador na aprovação (research.md §6); cancelar pedidos quando o jogador volta, quando a conexão que pediu cai e ao apagar a sala; emitir `voltaAprovada` e `voltaRecusada`
- [ ] T044 [US5] Em `servidor/visao.ts`, `pedidosVolta` só na foto do anfitrião; caso em `testes/visao.test.ts` (ninguém além do anfitrião vê os pedidos; nenhum token na foto)
- [ ] T045 [P] [US5] Criar `cliente/src/componentes/PedidoVolta.svelte`: para o anfitrião, "(apelido) quer voltar por outro aparelho" com "Aprovar" e "Recusar"; mostrado por `cliente/src/App.svelte` por cima da tela
- [ ] T046 [US5] Em `cliente/src/telas/Inicio.svelte`, sem sessão para a sala do link, enviar `consultarSala`; havendo ausentes, mostrar "Já estava jogando?" com os bonecos deles; tocar envia `pedirVolta` e mostra "Esperando o anfitrião aprovar"; em `cliente/src/conexao.svelte.ts`, `voltaAprovada` guarda a sessão nova e `voltaRecusada` mostra o motivo e volta ao formulário de entrar

**Checkpoint**: roteiro 13 do quickstart.md funciona

---

## Phase 8: Polish & Cross-Cutting Concerns

- [ ] T047 Atualizar `REGRAS.md` com as decisões listadas no plan.md ("REGRAS.md a atualizar") e tirar de "Em aberto" as perguntas decididas
- [ ] T048 [P] Atualizar `README.md` e `specs/001-partida-basica/quickstart.md` ("Jogar sozinho no computador"): cada jogador num perfil ou navegador diferente, não em abas
- [ ] T049 [P] Conferir que `testes/carga.test.ts` continua passando e que nenhum alarme fica pendurado depois de apagar uma sala com quedas e pausas (`RelogioFalso.pendentes()`)
- [ ] T050 Rodar `npm test`, `npm run check` e `npm run build`; validar com o Chrome (scripts de navegador no scratchpad, um perfil por jogador) os roteiros 2 a 15 do quickstart.md e o roteiro 14 (mensagens sem segredo)
- [ ] T051 Playtest com celulares de verdade, seguindo o quickstart.md (feito pelo usuário)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)** e **Foundational (Phase 2)**: antes de tudo
- **US1 (Phase 3)**: depois da Foundational; cria a pausa e os pendentes
- **US2 (Phase 4)**: depois da US1 (a saída reaproveita a pausa)
- **US3 (Phase 5)**: depois da US2 (a regra dos 4 é conferida quando alguém fica fora)
- **US4 (Phase 6)**: depois da US3 (os atrasados viram jogadores na partida parada); a entrada tardia em si só depende da Foundational
- **US5 (Phase 7)**: depois da US2 (precisa de jogadores fora e de `voltar`)
- **Polish (Phase 8)**: depois das histórias

### Within Each User Story

- Testes primeiro, falhando; depois servidor; depois foto; depois telas
- Tarefas no mesmo arquivo (`servidor/salas.ts`, `testes/entradas.test.ts`) seguem a ordem dos IDs

---

## Parallel Examples

```text
Foundational: T003 (presenca.ts) e T004 (presenca.test.ts) junto com T010 (Boneco) e T011 (Confirmar)
US1: T012 e T013 (testes) junto com T019 (Pausa.svelte)
US2: T028 (App, Sair) e T029 (Mesa, remover) em paralelo depois de T023–T027
US5: T045 (PedidoVolta.svelte) em paralelo com T043
```

---

## Implementation Strategy

### MVP First

Setup, Foundational e US1: quedas e aba fechada deixam de tirar gente do jogo. É o caso mais comum
numa noite entre amigos.

### Incremental Delivery

1. Foundational → nada muda para quem joga, mas o boneco de quem cai apaga
2. US1 → queda e volta, pausa depois de 15 s
3. US2 → sair, remover, troca de anfitrião
4. US3 → regra dos 4 e partida parada
5. US4 → entrada tardia e vagas
6. US5 → volta por outro aparelho
7. Polish → REGRAS.md, documentação, verificação e playtest

Commit e parada para conferir ao fim de cada fase, como na parte 1.

---

## Notes

- A parte 1 tem 187 testes; todos devem continuar passando a cada fase.
- `servidor/salas.ts` concentra a maior parte do trabalho: manter os comentários apontando para FR,
  data-model.md e research.md, como na parte 1.
- Qualquer dúvida de regra: spec.md primeiro, depois REGRAS.md.
