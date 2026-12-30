---
description: "Lista de tarefas da Parte 8: voltar depois de minimizar"
---

# Tasks: Voltar depois de minimizar

**Input**: documentos de `/specs/008-voltar-depois-de-minimizar/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/regras.md, quickstart.md

**Tests**: a constituição pede testes automatizados das regras do jogo; as regras da sala (lobby)
ganham testes no Vitest. Telas e som são validados no navegador.

**Organization**: uma fase por história, na ordem de prioridade da spec.

## Format: `[ID] [P?] [Story] Description`

## Phase 1: Setup

- [X] T001 Roteiro de navegador `navegador/minimizar.mjs` no scratchpad (congela uma aba para simular minimizar), com os cenários do quickstart.md: jogador e anfitrião no lobby, chute, remoção com botão de voltar, aviso do som

---

## Phase 2: Foundational

Sem tarefas: cada história mexe em partes diferentes e pode ser feita sozinha.

---

## Phase 3: User Story 1 - Minimizar no lobby não tira ninguém da sala (Priority: P1) 🎯 MVP

**Goal**: no lobby sem partida parada, quem cai fica na lista até voltar; o anfitrião não perde o comando; começar conta só conectados.

**Independent Test**: roteiro 1 do quickstart.md.

- [X] T002 [US1] Atualizar os testes do lobby em `testes/entradas.test.ts` (data-model.md: Jogador; contracts/regras.md): caído não sai da lista com o tempo; anfitrião jogador e anfitrião só assistindo caídos continuam anfitriões; começar e `podeComecar` contam só conectados; ao começar, o caído vira pendente depois de 15 s e a sala pausa; alarme antigo que dispara no lobby não tira ninguém; partida parada e pódio sem mudança
- [X] T003 [US1] Em `servidor/salas.ts`: `desligar` sem prazo no lobby sem partida parada; `#venceuQueda` sem efeito nesse lobby; `#garantirAnfitriao` com o anfitrião só assistindo presente nesse lobby; `comecar` conta `conectados` e arma a tolerância de cada caído (research.md §2)
- [X] T004 [US1] Em `servidor/visao.ts`, `podeComecar` conta `conectados`; em `cliente/src/telas/Lobby.svelte`, "Faltam N" conta os conectados
- [X] T005 [US1] Validar no navegador (roteiro 1 do quickstart.md)

**Checkpoint**: minimizar no lobby não tira ninguém e o anfitrião continua anfitrião.

---

## Phase 4: User Story 2 - Voltar com o mesmo nome quando o lugar se perdeu (Priority: P2)

**Goal**: botão "Voltar para a sala (código) como (apelido)" sempre que o lugar se perdeu e a sala existe; entra de novo com o mesmo apelido e personagem.

**Independent Test**: roteiro 2 do quickstart.md.

- [X] T006 [US2] Em `cliente/src/conexao.svelte.ts`, a sessão guardada ganha `boneco` (data-model.md: Sessão guardada.boneco), lembrado a cada foto; em `retomarLugar`, `semSala` marca a saída em vez de esquecer (research.md §3)
- [X] T007 [US2] Em `cliente/src/telas/Inicio.svelte`: com sessão de saída, consultar a sala e esconder o botão se ela não existir; texto "Voltar para a sala (código) como (apelido)"; se `voltar` responder `semSala`, entrar de novo com o mesmo apelido e personagem; recusa mostra o aviso e o formulário preenchido
- [X] T008 [US2] Validar no navegador (roteiro 2 do quickstart.md)

**Checkpoint**: quem perdeu o lugar volta com um toque.

---

## Phase 5: User Story 3 - O som volta sozinho depois de minimizar (Priority: P3)

**Goal**: o primeiro toque depois de voltar religa o som; aviso enquanto travado.

**Independent Test**: roteiro 3 do quickstart.md.

- [X] T009 [US3] Em `cliente/src/som.svelte.ts`: marcar `reviver` ao esconder a página; no primeiro toque, suspender e retomar o áudio e tocar o silêncio de novo; `som.travado` reativo (data-model.md: Som travado; research.md §4)
- [X] T010 [US3] Em `cliente/src/App.svelte`, a faixa "Toque na tela para ligar o som" enquanto `som.travado`, sem receber toque
- [X] T011 [US3] Validar no navegador (roteiro 3 do quickstart.md)

**Checkpoint**: o som volta com um toque e o aviso aparece só quando precisa.

---

## Phase 6: Polish & Cross-Cutting Concerns

- [X] T012 Atualizar `REGRAS.md` (FR-017; plan.md, "REGRAS.md a atualizar")
- [X] T013 Rodar `npm test`, `npm run check` e `npm run build`; repetir os roteiros 1 a 3 inteiros
- [ ] T014 Playtest do dono no Safari do iPhone (roteiro 4 do quickstart.md, SC-006) (feito pelo usuário)

---

## Dependencies & Execution Order

- T001 antes das validações (T005, T008, T011).
- US1, US2 e US3 são independentes; a ordem é a de prioridade.
- Dentro de US1: T002 (testes) antes de T003 e T004.
- Polish depois das três histórias.

## Parallel Opportunities

- T004 pode andar junto de T003 (arquivos diferentes).
- US3 (som) não toca em nenhum arquivo de US1 e US2.

## Implementation Strategy

MVP = US1 (resolve o caso do dono: o anfitrião não perde o comando). Depois US2 e US3, um commit por
fase, e o acabamento.
