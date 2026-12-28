---

description: "Lista de tarefas da feature Som"
---

# Tasks: Som

**Input**: Design documents from `/specs/004-som/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/som.md, quickstart.md

**Tests**: as decisões puras (qual música toca, curva de tensão) têm testes Vitest em
`testes/trilha.test.ts`. O som em si é validado no navegador com os scripts do scratchpad, que
registram as notas tocadas (research.md §10), e no playtest (iPhone no silencioso).

**Organization**: por história de usuário, na ordem da spec. O motor de som e a trilha nascem na
fundação; a US1 liga a música do chute; a US2 o botão e a preferência; a US3 o duelo; a US4 a cena do
trouxa. O servidor não muda em nenhuma tarefa.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: pode ser feita em paralelo (arquivos diferentes, sem depender de tarefa incompleta)
- **[Story]**: história da spec

Caminhos relativos à raiz do repositório. Diretrizes de interface: seção "Diretrizes para código de
interface" do plan.md. A tabela "O que toca em cada situação" de contracts/som.md é a referência de
comportamento.

---

## Phase 1: Setup

- [ ] T001 Criar o script de navegador do som no scratchpad (`navegador/som.mjs`, puppeteer-core com o Chrome instalado): injeta antes da página um envoltório de `AudioContext`/`OscillatorNode.start` que registra cada nota (frequência, instante) e permite ler o registro por aba (research.md §10); reaproveita o jeito de montar 4 abas de `navegador/duelo.mjs`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: a decisão "o que toca agora" e o motor que toca. Nenhuma história funciona sem isso.

- [ ] T002 [P] Criar `cliente/src/trilha.ts` (puro, sem Svelte nem áudio): o tipo `Trilha` e `trilhaDaFoto(foto, conectado, agora)` com as regras em ordem de data-model.md (seção "Trilha"), e `tensaoDoChute(restanteMs)` com `intervaloMs`, `semitons`, `volume`, `tiqueTaque` e `alarme` conforme a tabela de data-model.md; a `Trilha` do duelo sem campo de tempo (research.md §6)
- [ ] T003 [P] Criar `testes/trilha.test.ts`: trilha por fase (lobby, votação, revelação, placar, fim → nenhuma), chute correndo → chute com o restante, chute com `encerramento` → nenhuma, pausa → nenhuma, desconectado → nenhuma, duelo em cada etapa (só `pergunta` sem `bombaParada` → duelo), a trilha do duelo não tem nenhum campo além de `musica`; curva de tensão nos extremos (30 s, 10 s, 5 s, 0), monotônica e limitada
- [ ] T004 Criar `cliente/src/som.svelte.ts` com a interface de contracts/som.md: preferência (data-model.md: `Preferência de som.ligado`, chave do research.md §8, leitura protegida), destravar no primeiro toque com ouvintes permanentes (research.md §2), modo silencioso do iPhone (`audioSession` e `<audio>` de silêncio gerado em memória, research.md §3), agendador pelo relógio do áudio que não acumula atraso e suspende em segundo plano (research.md §4; data-model.md: `Estado do motor.proximaBatida`), ganho mestre e mistura com a música abaixando durante efeitos (research.md §9), `tocarTrilha` idempotente que nunca deixa duas músicas tocando (data-model.md: `Estado do motor.trilhaAtual`), `tocarEfeito` que devolve `cortar` e descarta o pedido se desligado ou não destravado (data-model.md: `Estado do motor.destravado`, `Estado do motor.efeitos`)

**Checkpoint**: `npm test` com a trilha passando; nada toca ainda.

---

## Phase 3: User Story 1 - Música de suspense no chute (Priority: P1) 🎯 MVP

**Goal**: a música do chute toca, acelera e para conforme o tempo, o fim do chute e a pausa.

**Independent Test**: roteiros 1 a 3 do quickstart.md: começa com a rodada, acelera e sobe de tom,
tique-taque nos últimos 10 s, para no fim ou quando todos chutam, para na pausa e volta na tensão
do tempo que faltava.

- [ ] T005 [US1] Em `cliente/src/som.svelte.ts`, a música do chute: a cada batida calcula o restante (`restanteMs − (agora − recebidaEm)`, nunca abaixo de 0) e usa `tensaoDoChute` para andamento, tom, volume, tique-taque e alarme, no estilo do protótipo (`prototipo/musica.js`: acorde menor, baixo a cada 4 batidas); para sozinha ao chegar a 0
- [ ] T006 [US1] Em `cliente/src/App.svelte`, um `$effect` que chama `tocarTrilha(trilhaDaFoto(jogo.foto, jogo.conectado, ...))` a cada foto e mudança de conexão (contracts/som.md, "O que toca em cada situação"), registrando o instante em que a foto chegou para o restante do chute
- [ ] T007 [US1] Validar no navegador com `navegador/som.mjs`: notas durante o chute com intervalo diminuindo e frequência subindo, notas agudas de tique-taque só nos últimos 10 s, nenhuma nota depois de todos chutarem, nenhuma durante a pausa e retomada depois

**Checkpoint**: uma partida comum já tem música.

---

## Phase 4: User Story 2 - Ligar e desligar o som no próprio aparelho (Priority: P1)

**Goal**: botão sempre visível, preferência guardada, som no primeiro toque, iPhone no silencioso.

**Independent Test**: roteiros 4 e 5 do quickstart.md.

- [ ] T008 [P] [US2] Criar `cliente/src/componentes/BotaoSom.svelte`: pílula 🔊/🔇 com `aria-pressed` e rótulo em português, que chama `alternarSom` e mostra `som.ligado` (data-model.md: `Preferência de som.ligado`)
- [ ] T009 [US2] Em `cliente/src/App.svelte`, colocar o `BotaoSom` no cabeçalho, ao lado de "Sair", visível em todas as telas (inclusive Início, TV, cenas e pausa: o cabeçalho já fica por cima das cenas; conferir que continua acima do aviso de pausa e do pedido de volta)
- [ ] T010 [US2] Em `cliente/src/som.svelte.ts`, desligar silencia tudo em até 0,5 s (música, efeitos e `<audio>` de silêncio) e religar destrava e retoma a trilha atual; validar no navegador: desligar numa aba para as notas só nela, recarregar continua desligado, religar volta na situação atual, e sem toque nada toca até o primeiro toque

**Checkpoint**: o som é controlável e começa do jeito certo.

---

## Phase 5: User Story 3 - Som do duelo (Priority: P2)

**Goal**: efeito da abertura, música constante com a bomba acesa, efeito de acerto, "BUM".

**Independent Test**: roteiro 6 do quickstart.md, com o andamento e as frequências da música iguais
do começo ao "BUM".

- [ ] T011 [US3] Em `cliente/src/som.svelte.ts`, a música do duelo (laço fixo com tique-taque, andamento, tom e volume constantes, research.md §6) e os efeitos `abertura`, `acerto` e `bum` (o `bum` com ruído gerado em memória, research.md §1; data-model.md, seção "Efeitos")
- [ ] T012 [P] [US3] Em `cliente/src/componentes/AberturaDuelo.svelte` e `cliente/src/componentes/ExplosaoDuelo.svelte`: tocar o efeito ao aparecer; a abertura corta ao sumir, a explosão não (research.md §7)
- [ ] T013 [P] [US3] Em `cliente/src/telas/Duelo.svelte`, tocar `acerto` quando chegar a etapa `acerto` de uma pergunta nova (chave pelo texto da pergunta, para não repetir a cada foto)
- [ ] T014 [US3] Validar no navegador com `navegador/som.mjs` num duelo de 4 empatados: efeito na abertura (e corte numa aba que pula), notas do duelo com intervalos e frequências constantes até o "BUM", silêncio da música durante o acerto e na tela do vencedor

**Checkpoint**: o duelo tem som sem entregar a explosão.

---

## Phase 6: User Story 4 - Efeito da cena do trouxa (Priority: P3)

**Goal**: efeito de "fracasso" na cena do trouxa, cortado ao pular.

**Independent Test**: roteiro 7 do quickstart.md.

- [ ] T015 [US4] Em `cliente/src/som.svelte.ts`, o efeito `trouxa` (descida de tom "fracasso", no ritmo da cena de ~4,5 s: começa no suspense e cai junto com o trouxa) e em `cliente/src/componentes/CenaTrouxa.svelte` tocar ao aparecer e cortar ao sumir (research.md §7)
- [ ] T016 [US4] Validar no navegador: efeito em todas as abas ao revelar; a aba que pula para de tocar e as outras seguem; rodada sem chutes não tem efeito

**Checkpoint**: todas as histórias funcionando.

---

## Phase 7: Polish & Cross-Cutting Concerns

- [ ] T017 Atualizar `REGRAS.md` conforme o plan.md ("REGRAS.md a atualizar"): seção Som com as decisões, e a pergunta da resposta zero na proporção movida de "Em aberto" para a seção de distância (vale a diferença)
- [ ] T018 Conferir que o servidor e `compartilhado/mensagens.ts` não mudaram nesta feature (`git diff main --stat`) (SC-004) e que o build não ganhou arquivos de áudio (SC-006)
- [ ] T019 Rodar `npm test`, `npm run check` e `npm run build`; rodar os roteiros 1 a 7 do quickstart.md com `navegador/som.mjs` e conferir que não há erros no navegador
- [ ] T020 Playtest com celulares de verdade, inclusive iPhone com a chave do silencioso ligada (roteiro 8 do quickstart.md, SC-005, SC-007) (feito pelo usuário)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)** e **Foundational (Phase 2)**: antes de tudo
- **US1 (Phase 3)**: depois da Foundational
- **US2 (Phase 4)**: depois da Foundational; na prática depois da US1 (precisa de algo tocando para validar)
- **US3 (Phase 5)**: depois da Foundational e da ligação da trilha no App (T006)
- **US4 (Phase 6)**: depois da Foundational; independe das outras
- **Polish (Phase 7)**: depois das histórias

### Within Each User Story

- Motor (`som.svelte.ts`) antes das telas que o chamam; validação no navegador por último
- Tarefas no mesmo arquivo (`cliente/src/som.svelte.ts`, `cliente/src/App.svelte`) seguem a ordem dos IDs

---

## Parallel Examples

```text
Foundational: T002 (trilha.ts) junto com T003 (trilha.test.ts); T004 depois de T002
US2: T008 (BotaoSom) junto com T005/T006 da US1
US3: T012 (abertura e explosão) junto com T013 (Duelo.svelte), depois de T011
```

---

## Implementation Strategy

### MVP First

Setup, Foundational e US1: toda rodada passa a ter a música de suspense.

### Incremental Delivery

1. Foundational → trilha testada e motor pronto, sem som ainda
2. US1 → música do chute
3. US2 → botão, preferência, primeiro toque, iPhone no silencioso
4. US3 → som do duelo
5. US4 → efeito da cena do trouxa
6. Polish → REGRAS.md, verificação e playtest

Todas as fases numa execução só, com commit ao fim de cada fase (ritmo combinado).

---

## Notes

- As partes 1 a 3 têm 333 testes; todos devem continuar passando.
- Nenhuma tarefa mexe em `servidor/` nem em `compartilhado/` (SC-004).
- Qualquer dúvida de comportamento: contracts/som.md primeiro, depois spec.md.
