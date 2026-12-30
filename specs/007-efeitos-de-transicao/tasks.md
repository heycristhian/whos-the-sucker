---

description: "Lista de tarefas da feature Efeitos nas transições"
---

# Tasks: Efeitos nas transições

**Input**: Design documents from `/specs/007-efeitos-de-transicao/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/som.md, quickstart.md

**Tests**: regras em funções puras com Vitest: `testes/momentos.test.ts` (quando cada efeito toca),
`testes/trilha.test.ts` (sem fundo) e `testes/mistura.test.ts`. O motor é validado no navegador com o
espião de notas e no playtest.

**Organization**: a fundação tira o fundo e cria os sete sons novos no motor. A US1 liga os efeitos
dos momentos; a US2, o clique e o pop.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: pode ser feita em paralelo (arquivos diferentes, sem depender de tarefa incompleta)
- **[Story]**: história da spec

---

## Phase 1: Setup

- [X] T001 Criar o roteiro de navegador `navegador/momentos.mjs` no scratchpad, a partir de `navegador/fundo.mjs`: espião de notas, reconhecimento de cada efeito pela marca (research.md §4) e de notas de música; partida com 4 abas até o pódio

---

## Phase 2: Foundational (Blocking Prerequisites)

- [X] T002 Tirar o fundo (research.md §1): apagar `cliente/src/fundo.ts` e `testes/fundo.test.ts`; em `cliente/src/trilha.ts`, sair a variante `fundo` (data-model.md: `Trilha`), fora do chute e do duelo volta a ser `nenhuma`; em `cliente/src/som.svelte.ts`, sair o barramento, o agendador e a descida do fundo; em `cliente/src/mistura.ts`, sair `FUNDO` e `TROCA_S` (data-model.md: `Mistura`)
- [X] T003 [P] Atualizar `testes/trilha.test.ts` (fundo → nenhuma; pausa → nenhuma) e `testes/mistura.test.ts` (sem `FUNDO` e `TROCA_S`)
- [X] T004 Em `cliente/src/som.svelte.ts`, os sete efeitos novos (data-model.md: `Efeito`; research.md §4): `plim`, `campainha`, `tada`, `placar`, `fanfarra`, `clique` e `pop`, cada um com a sua duração em `DURACAO_EFEITO` e a sua marca de frequência

**Checkpoint**: sem música fora do chute e do duelo; os sons novos existem, mas ainda ninguém os toca.

---

## Phase 3: User Story 1 - Efeitos que marcam os momentos do jogo (Priority: P1) 🎯 MVP

**Independent Test**: roteiro 1 do quickstart.md.

- [X] T005 [P] [US1] Criar `testes/momentos.test.ts` (contracts/som.md, tabelas): `plim` em chute de rodada nova e não na mesma rodada; `campainha` de chute correndo para encerrado, votação ou revelação, e não de encerrado para votação; `tada` ao entrar na revelação e não de trouxa para revelação; `placar`; `fanfarra`; nada sem anterior, de outra sala ou com a anterior nula; no máximo um de cada
- [X] T006 [US1] Criar `cliente/src/momentos.ts` com `momentosDaFoto(anterior, nova)` (data-model.md: `Momento`; research.md §2), sem o `pop` ainda
- [X] T007 [US1] Em `cliente/src/App.svelte`, guardar a foto anterior (data-model.md: "Foto anterior"), tocar os efeitos de `momentosDaFoto` a cada foto nova e zerar a anterior quando a conexão cai ou a foto some
- [X] T008 [US1] Validar no navegador (roteiro 1 do quickstart.md): nenhuma música fora do chute e do duelo; `plim`, `campainha`, `tada`, `placar` e `fanfarra` uma vez cada; recarregar não repete

**Checkpoint**: a partida soa pelas viradas, sem fundo.

---

## Phase 4: User Story 2 - Som das ações do jogador (Priority: P2)

**Independent Test**: roteiro 2 do quickstart.md.

- [X] T009 [P] [US2] Em `testes/momentos.test.ts`, os casos do `pop`: jogador novo no lobby da mesma sala toca um `pop` (mesmo com dois novos); reconexão (mesma lista) não toca; lobby → chute não toca; espectador atrasado (não entra na lista de jogadores) não toca
- [X] T010 [US2] Em `cliente/src/momentos.ts`, a regra do `pop` (research.md §2)
- [X] T011 [US2] Em `cliente/src/telas/Chute.svelte` e `cliente/src/telas/Votacao.svelte`, tocar `clique` quando a resposta do servidor vier `ok` (research.md §3)
- [X] T012 [US2] Validar no navegador (roteiro 2 do quickstart.md): `pop` nas entradas do lobby e não no espectador atrasado; `clique` só na aba que chutou ou votou

---

## Phase 5: Polish & Cross-Cutting Concerns

- [X] T013 Medir com `navegador/volume.mjs` dois efeitos juntos (ex.: `campainha` com `clique`, `fanfarra` com `pop`): pico abaixo do teto (roteiro 3 do quickstart.md)
- [X] T014 Atualizar `REGRAS.md` (FR-015; plan.md, "REGRAS.md a atualizar")
- [X] T015 Rodar `npm test`, `npm run check` e `npm run build`
- [X] T016 Playtest do dono no site (roteiro 4 do quickstart.md, SC-007) (feito pelo usuário)

---

## Dependencies & Execution Order

- T001 antes das validações (T008, T012).
- Fundação (T002–T004) antes das histórias. T003 depende de T002.
- US1: T005 → T006 → T007 → T008.
- US2: depende de T006 (mesmo arquivo); T009 → T010; T011 independente; T012 no fim.
- Polish depois das duas histórias.

## Implementation Strategy

1. Roteiro de navegador (T001).
2. Tirar o fundo e criar os sons (T002–T004). Commit.
3. US1 (T005–T008). Commit.
4. US2 (T009–T012). Commit.
5. Volume, REGRAS.md, testes e build (T013–T015). Commit.
6. Playtest do dono (T016); PR, merge e deploy só quando pedido.
