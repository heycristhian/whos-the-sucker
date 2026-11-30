---

description: "Lista de tarefas da feature Partida básica"
---

# Tasks: Partida básica

**Input**: Design documents from `/specs/001-partida-basica/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/mensagens.md, quickstart.md

**Tests**: obrigatórios para as regras do jogo (constituição). O plano pede também testes da foto por
aparelho, das fases da sala e do banco de perguntas. Telas são validadas jogando.

**Organization**: por história de usuário. As três P1 estão na ordem em que dependem uma da outra:
sala (US2), pontuação (US3) e rodada (US1).

## Format: `[ID] [P?] [Story] Description`

- **[P]**: pode ser feita em paralelo (arquivos diferentes, sem depender de tarefa incompleta)
- **[Story]**: história da spec

Caminhos relativos à raiz do repositório. Diretrizes de código de interface: seção "Diretrizes para
código de interface" do plan.md. A pasta `prototipo/` é só referência e não é alterada.

## Phase 1: Setup

**Purpose**: criar o projeto e os comandos

- [X] T001 Criar `package.json` (type module, engines Node >=24) com socket.io, socket.io-client, svelte, vite, @sveltejs/vite-plugin-svelte, sirv, typescript ~6.0, svelte-check, vitest, @types/node e @fontsource/luckiest-guy, nas versões do research.md, e os scripts `dev` (`node --watch servidor/index.ts`), `build` (`vite build`), `start` (`node servidor/index.ts --producao`), `test` (`vitest run`) e `check` (`svelte-check`, que também confere os .ts); rodar `npm install`
- [X] T002 [P] Criar `tsconfig.json` com as opções do research.md §1 e `svelte.config.js`
- [X] T003 [P] Criar `.gitignore` com `node_modules/`, `dist/`, `.env` e `.claude/settings.local.json`
- [X] T004 [P] Criar `vite.config.ts` com raiz `cliente/`, saída em `dist/`, `server.fs.allow` restrito a `cliente/`, `compartilhado/` e `node_modules/` (research.md §8) e a configuração do Vitest apontando para `testes/` na raiz do projeto
- [X] T005 [P] Criar `cliente/index.html` (lang pt-BR, viewport de celular), `cliente/src/main.ts` e um `cliente/src/App.svelte` mínimo

---

## Phase 2: Foundational

**Purpose**: base que todas as histórias usam

**⚠️ CRITICAL**: nenhuma história começa antes desta fase

- [X] T006 Criar `compartilhado/mensagens.ts` com os tipos dos eventos, respostas, erros e da foto por fase de `contracts/mensagens.md`, e os tipos de data-model.md: `Config.categoria`, `Config.rodadas`, `Config.criterio`, `Config.anfitriaoJoga`, `Jogador.boneco`, `Sala.fase`
- [X] T007 Criar `servidor/index.ts`: um `node:http` com Socket.IO; Vite em modo middleware no desenvolvimento e `sirv` em `dist/` quando receber o argumento `--producao`; porta 3000, escutando em todas as interfaces e mostrando no terminal o endereço da rede local (research.md §4)
- [X] T008 Criar `servidor/salas.ts` com o registro de salas em memória, geração de token (`node:crypto`) e de código, ligação conexão → sala e aparelho, envio individual de `estado` a cada aparelho e recusa de ação fora de fase ou de quem não é anfitrião. Seguir data-model.md: `Sala.codigo`, `Sala.anfitriaoToken`, `Sala.fase`, `Jogador.token`, `Jogador.id`
- [X] T009 Criar `servidor/visao.ts` com a função pura que recebe sala e aparelho e devolve a foto, já com os campos sempre presentes de `contracts/mensagens.md` (nunca tokens)
- [X] T010 Criar `cliente/src/conexao.svelte.ts`: único ponto que fala com o Socket.IO, guarda código e token em `sessionStorage`, envia `retomar` ao reconectar, expõe a foto atual como estado do Svelte e uma função de envio que devolve o erro em português
- [X] T011 [P] Criar `cliente/src/estilos.css` adaptado de `prototipo/base.css` e `prototipo/jogo.css`, importando a fonte local
- [X] T012 [P] Criar `cliente/src/componentes/Boneco.svelte` (menino ou menina, expressões e cores), a partir dos desenhos em `prototipo/`

**Checkpoint**: `npm run dev` abre uma página vazia conectada ao servidor

---

## Phase 3: User Story 2 - Criar a sala e reunir a galera (Priority: P1)

**Goal**: criar a sala, convidar por código ou link e ver todos no lobby

**Independent Test**: criar uma sala, entrar com 4 abas (2 pelo código, 2 pelo link) e ver as 4 no
lobby de todos; começar só com 4 ou mais

### Tests for User Story 2

- [X] T013 [P] [US2] Escrever `testes/salas.test.ts` para criação, entrada e lobby: código único, apelido inválido ou repetido, sala inexistente, 17º jogador recusado, espectador fora do limite, começar só liberado com 4 ou mais (`podeComecar`; a recusa do pedido `comecar` fica na T024), entrada com partida em andamento recusada, `retomar` devolvendo o mesmo lugar (e recusando token errado) e sala apagada após 1 h parada (com relógio falso)

### Implementation for User Story 2

- [X] T014 [US2] Implementar em `servidor/salas.ts` os eventos `criarSala`, `entrarSala`, `retomar` e `configurar`, validando tipo e formato de tudo o que chega, conforme data-model.md: `Sala.codigo`, `Sala.config`, `Sala.jogadores`, `Config.categoria`, `Config.rodadas`, `Config.criterio`, `Config.anfitriaoJoga`, `Jogador.apelido`, `Jogador.boneco`
- [X] T015 [US2] Implementar em `servidor/salas.ts` a limpeza periódica de salas paradas, com o evento `salaEncerrada` (data-model.md: `Sala.ultimaAtividade`)
- [X] T016 [US2] Acrescentar em `servidor/visao.ts` os campos da fase `lobby`
- [X] T017 [US2] Criar `cliente/src/telas/Inicio.svelte`: criar sala (categoria, rodadas, critério com explicação e exemplos, jogar ou "Só assistir" com o aviso da TV) e entrar (código, apelido, boneco); com `?sala=ABCD` pede só apelido e boneco; mostrar os erros em português
- [X] T018 [US2] Criar `cliente/src/telas/Lobby.svelte`: código, link como texto selecionável, botão copiar só quando `navigator.clipboard` existir, lista de jogadores, opções editáveis pelo anfitrião e botão começar habilitado conforme `podeComecar`
- [X] T019 [US2] Ligar `Inicio` e `Lobby` em `cliente/src/App.svelte`, incluindo o aviso de sala encerrada

**Checkpoint**: sala e lobby funcionando em várias abas

---

## Phase 4: User Story 3 - Pontuação justa (Priority: P1)

**Goal**: calcular trouxa, pontos e empates exatamente como nas regras

**Independent Test**: `npm test` passa com os exemplos numéricos da spec, sem nenhuma tela

### Tests for User Story 3

> Escrever primeiro e ver falhar

- [X] T020 [P] [US3] Escrever `testes/regras.test.ts` com os 8 cenários de aceitação da US3, os casos de borda de pontuação da spec (ninguém chutou, um só chute, todos iguais, voto em quem não chutou, chute zero ou negativo na proporção, pergunta de ano) e os exemplos de `lerChute` do data-model.md, incluindo a recusa de `1.500`

### Implementation for User Story 3

- [X] T021 [US3] Implementar `distancia`, `trouxas`, `pontuarRodada` e `lerChute` em `compartilhado/regras.ts`, conforme a tabela "Regras de cálculo" do data-model.md (data-model.md: `Pergunta.certa`, `Pergunta.ano`, `Jogador.pontos`)

**Checkpoint**: regras da rodada testadas

---

## Phase 5: User Story 1 - Jogar uma rodada completa (Priority: P1) 🎯 MVP

**Goal**: pergunta, chute, votação, revelação, cena do trouxa e placar, em todos os aparelhos

**Independent Test**: com 4 abas, jogar 3 rodadas e conferir cada fase

**Depende de**: US2 e US3

### Tests for User Story 1

- [X] T022 [P] [US1] Escrever `testes/perguntas.test.ts`: recusa pergunta sem algum campo ou com `certa` ≤ 0 ou `fonte` que não seja URL, ids únicos, pelo menos 15 perguntas com algumas de ano, sorteio sem repetir na partida e recomeço do baralho entre partidas
- [X] T023 [P] [US1] Escrever `testes/visao.test.ts`: para cada fase e para jogador, anfitrião e espectador, conferir que a foto não contém nada da tabela "O que nunca sai antes da hora" de `contracts/mensagens.md` e que os chutes anônimos vêm ordenados por valor
- [X] T024 [US1] Acrescentar em `testes/salas.test.ts` as transições de fase do data-model.md: `comecar` recusado com menos de 4 jogadores, fim do chute por todos ou por 30 s, pausa de 2,5 s sem aceitar chute, rodada sem nenhum chute indo da revelação ao placar ou ao fim, `retomar` no meio da partida, sem troca de chute ou voto, sem voto em si, anfitrião sem como encerrar o chute, encerrar votação, pontos somados uma única vez e ação fora de fase recusada

### Implementation for User Story 1

- [X] T025 [P] [US1] Criar `servidor/perguntas.json` com pelo menos 15 perguntas, algumas de ano, partindo de `prototipo/perguntas.js`; conferir cada resposta numa fonte confiável na internet e registrar a URL; não incluir pergunta que não puder ser conferida (data-model.md: `Pergunta.id`, `Pergunta.texto`, `Pergunta.unidade`, `Pergunta.certa`, `Pergunta.ano`, `Pergunta.categoria`, `Pergunta.fonte`)
- [X] T026 [US1] Criar `servidor/perguntas.ts` para carregar, validar e sortear (data-model.md: `Sala.perguntasUsadas`, `Rodada.pergunta`)
- [X] T027 [US1] Implementar em `servidor/salas.ts` os eventos `comecar`, `chutar`, `votar`, `encerrarVotacao`, `revelarTrouxa` e `avancar` o cronômetro de 30 s e a pausa de 2,5 s antes da votação, conforme os estados do data-model.md (data-model.md: `Sala.encerramentoChute`, `Sala.rodada`, `Sala.numeroRodada`, `Rodada.prazo`, `Rodada.chutes`, `Rodada.votos`, `Rodada.resultado`, `Jogador.vezesTrouxa`, `Jogador.votosCertos`)
- [X] T028 [US1] Acrescentar em `servidor/visao.ts` as fotos de `chute`, `votacao`, `revelacao`, `trouxa` e `placar`, exatamente com os campos de `contracts/mensagens.md`
- [X] T029 [P] [US1] Criar `cliente/src/componentes/Bomba.svelte` (cronômetro a partir de `restanteMs`) e `cliente/src/componentes/Mesa.svelte` (mesa redonda: cinza, verde, suando nos últimos 10 s, vermelho), a partir de `prototipo/mesa.js`
- [X] T030 [US1] Criar `cliente/src/telas/Chute.svelte`: pergunta com unidade, bomba, campo de chute com a mensagem de erro, mesa; depois de enviado, "seu chute", pergunta encolhida e mesa ocupando a tela; ao encerrar, o motivo e "Hora de votar". Criar `cliente/src/formato.ts` com a exibição de números do data-model.md, usada por todas as telas
- [X] T031 [P] [US1] Criar `cliente/src/telas/Votacao.svelte` como na tela de votação de `prototipo/jogo.html`: faixa "QUEM É O TROUXA?", chutes sem nome do menor para o maior com o aviso de ordem, "De quem é o pior chute?" sem o próprio jogador, escolher e confirmar, quem falta votar e botão do anfitrião para encerrar
- [X] T032 [P] [US1] Criar `cliente/src/componentes/CenaTrouxa.svelte`: cerca de 4,5 s, pulável com um toque, tela escura, holofote e chapéu de burro, só visual
- [X] T033 [US1] Criar `cliente/src/telas/Revelacao.svelte` para as fases `revelacao` e `trouxa`: votos, depois a resposta (cerca de 2,5 s), botão do anfitrião para revelar, cena do trouxa, quem votou nele; quando ninguém chutou, aviso e botão avançar sem revelar nem cena; botão avançar ("VER O PÓDIO" na última rodada)
- [X] T034 [P] [US1] Criar `cliente/src/telas/Placar.svelte` com posição, pontos, chute e motivos, e o botão de próxima rodada do anfitrião
- [X] T035 [US1] Ligar `Chute`, `Votacao`, `Revelacao` e `Placar` em `cliente/src/App.svelte`

**Checkpoint**: partida jogável até a última rodada (MVP)

---

## Phase 6: User Story 4 - Fim da partida com pódio e prêmios (Priority: P2)

**Goal**: pódio, prêmios e jogar de novo

**Independent Test**: jogar 3 rodadas até o fim e conferir ordem do pódio, empates, prêmios e o
reinício

**Depende de**: US1

### Tests for User Story 4

- [X] T036 [P] [US4] Acrescentar em `testes/regras.test.ts` os casos de `classificar` e `premios`: empates divididos (1º, 1º, 3º), mais de 3 na mesma posição, prêmio empatado e prêmio ausente quando o máximo é zero
- [X] T037 [P] [US4] Acrescentar em `testes/salas.test.ts` e `testes/visao.test.ts`: última rodada sem placar nem totais antes de `fim`, e `jogarDeNovo` voltando ao lobby com pontos e prêmios zerados e perguntas usadas mantidas

### Implementation for User Story 4

- [X] T038 [US4] Implementar `classificar` e `premios` em `compartilhado/regras.ts`
- [X] T039 [US4] Implementar a fase `fim` e o evento `jogarDeNovo` em `servidor/salas.ts` e a foto de `fim` em `servidor/visao.ts` (data-model.md: `Jogador.pontos`, `Jogador.vezesTrouxa`, `Jogador.votosCertos`, `Sala.perguntasUsadas`)
- [X] T040 [P] [US4] Criar `cliente/src/componentes/Podio.svelte`: 3º, 2º e 1º nessa ordem, medalhas, coroa, empatados no mesmo degrau e animação pulável com um toque
- [X] T041 [US4] Criar `cliente/src/telas/Fim.svelte` (pódio, demais em lista, "Maior trouxa da noite", "Detector de trouxas", jogar de novo) e ligá-la em `cliente/src/App.svelte`

**Checkpoint**: partida completa do lobby ao pódio

---

## Phase 7: User Story 5 - Assistir e comandar pela TV (Priority: P3)

**Goal**: tela do anfitrião espectador, legível numa TV e sem segredos

**Independent Test**: criar como "Só assistir", jogar uma rodada com 4 abas e conferir a tela do
espectador em pé e deitada em cada fase

**Depende de**: US1 e US4

### Implementation for User Story 5

- [X] T042 [US5] Criar `cliente/src/telas/Espectador.svelte`: versão com letras grandes de cada fase, em pé e deitada, com a mesa e os controles do anfitrião e sem campo de chute ou voto, reaproveitando `Mesa`, `Bomba`, `CenaTrouxa` e `Podio`
- [X] T043 [US5] Em `cliente/src/App.svelte`, usar `Espectador` quando `voce.espectador`, e acrescentar em `testes/visao.test.ts` o caso do espectador em cada fase que ainda faltar

**Checkpoint**: todas as histórias funcionando

---

## Phase 8: Polish & Cross-Cutting Concerns

- [ ] T044 [P] Atualizar `REGRAS.md` com os casos listados no plan.md ("REGRAS.md a atualizar na implementação")
- [ ] T045 [P] Criar `README.md` curto, apontando para `specs/001-partida-basica/quickstart.md`
- [ ] T046 Rodar os scripts do `package.json` (`npm test`, `npm run check`, `npm run build` e `npm start`) e corrigir o que falhar
- [ ] T047 Criar `testes/carga.test.ts` simulando 10 salas de 16 jogadores jogando ao mesmo tempo pelo Socket.IO e conferindo que cada `estado` chega em até 1 s (SC-008, SC-003)
- [ ] T048 Executar os passos 1 a 6, 8 e 10 do roteiro de `specs/001-partida-basica/quickstart.md` com várias abas conferir o passo 7 contra `REGRAS.md` e, com `npm run dev`, confirmar que `servidor/perguntas.json` não é baixável pelo navegador, nem por caminho direto nem por `/@fs/`
- [ ] T049 Playtest com celulares de verdade (iPhone e Android) na mesma rede Wi-Fi e numa TV: passos 9 e 11 do quickstart.md e os critérios SC-001, SC-002, SC-006 e SC-007 da spec (tarefa manual, feita pelo dono do projeto)

---

## Dependencies & Execution Order

### Phase Dependencies

```text
Setup → Foundational → US2 (sala) ─┐
                       US3 (regras)┴→ US1 (rodada) → US4 (pódio) → US5 (TV) → Polish
```

- US3 só depende do Setup: pode ser feita a qualquer momento depois dele.
- US5 depende de US4 por mostrar também o fim da partida.

### Within Each User Story

- Testes antes da implementação, vendo falhar.
- Regras, depois servidor, depois foto, depois telas.
- Tarefas que alteram o mesmo arquivo (`salas.ts`, `visao.ts`, `App.svelte`) são feitas em sequência.

---

## Parallel Examples

```text
Setup:  T002, T003, T004, T005
US1:    T022 e T023 (testes); depois T029, T031, T032, T034 (telas e componentes)
US4:    T036 e T037
US2 e US3 podem andar juntas depois da fase Foundational
```

---

## Implementation Strategy

### MVP First

1. Setup e Foundational
2. US2 (sala), US3 (regras) e US1 (rodada)
3. **PARAR E VALIDAR**: jogar com várias abas e, se possível, com celulares

### Incremental Delivery

1. MVP jogável
2. US4: pódio e prêmios
3. US5: tela da TV
4. Polish e playtest

Publicação na internet fica para depois da feature "Entradas e saídas" (exceção ao Princípio III no
plan.md).

---

## Notes

- Fazer commit ao fim de cada fase.
- Parar em cada checkpoint para conferir antes de seguir.
