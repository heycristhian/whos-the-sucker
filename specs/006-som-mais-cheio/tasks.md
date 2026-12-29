---

description: "Lista de tarefas da feature Som mais cheio"
---

# Tasks: Som mais cheio

**Input**: Design documents from `/specs/006-som-mais-cheio/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/som.md, quickstart.md

**Tests**: as regras do som ficam em funções puras com testes Vitest: `testes/trilha.test.ts` (onde
toca o fundo), `testes/mistura.test.ts` (dobro, igual, metade) e `testes/fundo.test.ts` (composição).
O motor é validado no navegador com o medidor de volume (research.md §8) e no playtest.

**Organization**: a fundação traz a mistura nova (barramentos e limitador), que as duas histórias
usam. A US2 (efeitos mais altos) vem antes da US1 (fundo) por ser pequena e independente; as duas são
P1. **Antes de mexer no som, medir a versão de hoje**, para ter o "antes" da comparação.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: pode ser feita em paralelo (arquivos diferentes, sem depender de tarefa incompleta)
- **[Story]**: história da spec

Caminhos relativos à raiz do repositório.

---

## Phase 1: Setup

**Purpose**: medidor de volume e a medida "antes", tirada do código de hoje.

- [X] T001 Acrescentar ao `navegador/som.mjs` (scratchpad) o medidor de volume (research.md §8): o envoltório do `AudioContext` passa o que vai para a saída por um `AnalyserNode` e anota pico e média (RMS) em janelas de 100 ms, por instante; e um modo que dispara cada efeito e cada trecho de música (chute no começo, duelo) e grava os números num JSON
- [X] T002 Rodar o medidor na versão de hoje (antes de qualquer mudança no som) e guardar `navegador/som-antes.json` no scratchpad: pico e RMS de abertura, acerto, BUM e trouxa, e RMS dos primeiros 10 s do chute e de 10 s do duelo

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: a mistura nova, sem mudar o que se ouve além do volume dos efeitos.

- [X] T003 Criar `cliente/src/mistura.ts` com as constantes da mistura (data-model.md: `Mistura.MESTRE`, `Mistura.EFEITOS`, `Mistura.MUSICA`, `Mistura.FUNDO`, `Mistura.ABAIXAR`, `Mistura.TROCA_S`, `Mistura.JOELHO`, `Mistura.ALCANCE`, `curvaLimitador`), cada uma com o comentário da regra que atende; `FUNDO` começa com um valor provisório, ajustado na T014
- [X] T004 [P] Criar `testes/mistura.test.ts`: `MESTRE × EFEITOS` = 2 × 0,5 (o efeito de antes); `MESTRE × MUSICA` = 0,5 × 0,6 (a música de antes); `FUNDO` ≤ `MUSICA` / 2; `ABAIXAR` entre 0 e 1; curva do limitador idêntica até o joelho, crescente e sempre abaixo de 1
- [X] T005 Em `cliente/src/som.svelte.ts`, montar a cadeia nova ao destravar (contracts/som.md, "Mistura"): `barramentoEfeitos` e `barramentoMusica` ligados ao `mestre`, `mestre` ligado ao `limitador` (`WaveShaperNode` com a curva de `mistura.ts`; research.md §2) e o limitador à saída; ganhos lidos de `mistura.ts`; `tocarEfeito` passa a ligar o efeito ao `barramentoEfeitos`; a música abaixada usa `MUSICA × ABAIXAR`

**Checkpoint**: efeitos já no dobro e sem estouro; músicas iguais. (Isso já entrega a US2 no código;
a fase seguinte mede.)

---

## Phase 3: User Story 2 - Efeitos sonoros mais altos (Priority: P1)

**Goal**: abertura, acerto, BUM e trouxa cerca de 2× mais altos, sem distorção; músicas iguais.

**Independent Test**: roteiro 2 do quickstart.md.

- [X] T006 [US2] Medir com o `navegador/som.mjs` a versão nova e comparar com `som-antes.json`: RMS de abertura, acerto e trouxa entre 1,7 e 2,3 vezes; BUM mais alto (anotar a razão, research.md §2); nenhum pico acima de 1,0; RMS do chute e do duelo com diferença menor que 5%. Se algum efeito ficar fora, ajustar só `mistura.ts` ou o limitador e medir de novo
- [ ] T007 [US2] Conferir no navegador que efeito por cima de música não estoura: disparar o acerto com a música do duelo e o trouxa com o fundo (depois da US1) e ver o pico ≤ 1,0

**Checkpoint**: os efeitos se destacam, sem distorção.

---

## Phase 4: User Story 1 - Música de fundo onde hoje é silêncio (Priority: P1) 🎯

**Goal**: fundo leve e animado no lobby, votação, revelação, cena do trouxa, placar, pódio e pausa,
mais baixo que o resto, entrando e saindo aos poucos.

**Independent Test**: roteiros 1 e 3 do quickstart.md.

- [ ] T008 [P] [US1] Em `testes/trilha.test.ts`, os casos novos (contracts/som.md, tabela): lobby, votação, revelação, trouxa, placar e fim dão `fundo`; pausa em qualquer fase (inclusive chute e duelo) dá `fundo`; sem foto e sem conexão dão `nenhuma`; chute encerrado e duelo fora da bomba acesa continuam `nenhuma`; chute e duelo com tempo correndo continuam como antes
- [ ] T009 [US1] Em `cliente/src/trilha.ts`, a variante `{ musica: "fundo" }` (data-model.md: `Trilha`) e as regras na ordem de research.md §3; atualizar o comentário das regras
- [ ] T010 [P] [US1] Criar `testes/fundo.test.ts` (data-model.md: `Fundo`): o ciclo fecha (`notasDoFundo(p)` = `notasDoFundo(p + CICLO_FUNDO)`); no máximo 4 notas por passo; frequências entre 40 Hz e 2 kHz; volume de cada nota ≤ teto; as quatro frases da melodia não são todas iguais; todo passo do ciclo tem ao menos uma nota a cada compasso (sem buracos longos)
- [ ] T011 [US1] Criar `cliente/src/fundo.ts` (research.md §6): fá maior, ~126 bpm em colcheias (`PASSO_FUNDO_S`), `CICLO_FUNDO` = 128 passos em frases A, A', B, A''; baixo "pum-pá", acordes curtos no contratempo em onda quadrada baixa e melodia em onda triangular; `notasDoFundo(passo)` pura
- [ ] T012 [US1] Em `cliente/src/som.svelte.ts`, o fundo (research.md §4, §5): `barramentoFundo` ligado ao mestre, começando em 0; agendador próprio (`passoFundo`, `proximaFundo`, mesma janela à frente da tensão) que toca `notasDoFundo`; ao entrar na trilha `fundo`, ganho sobe ao `FUNDO` com `TROCA_S`; ao sair, desce a 0 e o agendador segue até `fundoAte` (agora + 1 s) e para; enquanto um efeito toca, alvo `FUNDO × ABAIXAR`; ao voltar de segundo plano, recomeça de "agora" sem acumular (como a tensão)
- [ ] T013 [US1] Conferir que desligar o som silencia também o fundo em até 0,5 s e que religar retoma o fundo se a tela tiver fundo (FR-007, FR-011), em `cliente/src/som.svelte.ts`
- [ ] T014 [US1] Medir com o `navegador/som.mjs` o RMS do fundo contra o dos primeiros 10 s do chute e ajustar `Mistura.FUNDO` (e, se preciso, o volume das notas em `fundo.ts`) até o fundo ficar ≤ metade (SC-004); atualizar o teste da T004 se o valor mudar
- [ ] T015 [US1] Validar no navegador com 4 abas (roteiro 1 do quickstart.md): fundo no lobby; desce em até 1 s ao começar o chute com a tensão começando na hora; volta na votação; toca na revelação, na cena do trouxa (abaixado durante o efeito), no placar e no pódio; pausa no meio do chute troca a tensão pelo fundo e a volta desfaz; desligar e religar o som
- [ ] T016 [US1] Validar 10 minutos de lobby com o fundo (roteiro 3 do quickstart.md): sem erros no console e sem atraso acumulado entre o instante agendado das notas e o relógio do áudio

**Checkpoint**: o jogo não fica mais em silêncio fora do chute e do duelo.

---

## Phase 5: Polish & Cross-Cutting Concerns

- [ ] T017 Atualizar `REGRAS.md` (FR-014; plan.md, "REGRAS.md a atualizar"): fundo leve nas telas sem tensão, mais baixo, e efeitos mais altos
- [ ] T018 Rodar `npm test`, `npm run check` e `npm run build`; conferir que o build não leva arquivos de áudio
- [ ] T019 Playtest com iPhone (modo silencioso ligado) e Android numa mesa de verdade (roteiro 4 do quickstart.md, SC-007) (feito pelo usuário)

---

## Dependencies & Execution Order

- **Setup (T001–T002)** antes de tudo: a medida "antes" precisa do código de hoje.
- **Fundação (T003–T005)** depende do Setup; bloqueia as duas histórias.
- **US2 (T006–T007)** depende da fundação. A T007 usa o fundo da US1 para um dos casos.
- **US1 (T008–T016)** depende da fundação. Dentro dela: T008 → T009; T010 → T011; T009 e T011 →
  T012 → T013 → T014 → T015 → T016.
- **Polish (T017–T019)** depois das duas histórias.

## Parallel Examples

```text
# Fundação
T004 testes/mistura.test.ts   (em paralelo com o começo da T005)

# US1
T008 testes/trilha.test.ts    |  T010 testes/fundo.test.ts
T009 cliente/src/trilha.ts    |  T011 cliente/src/fundo.ts
```

## Implementation Strategy

1. Medir o "antes" (T001–T002).
2. Fundação e US2: efeitos no dobro e limitador, medidos (T003–T007, menos a parte do fundo da T007).
3. US1: trilha, composição, motor do fundo, ajuste de volume e validação (T008–T016), e fechar a T007.
4. REGRAS.md, testes, build (T017–T018). Commit ao fim de cada fase.
5. Playtest do dono (T019); PR e merge só quando pedido.

## Notes

- Nenhuma tarefa mexe no servidor nem em `compartilhado/` (FR-013).
- Nenhum arquivo de áudio; o medidor vive só no scratchpad (não entra no repositório).
