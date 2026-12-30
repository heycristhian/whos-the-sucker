# Feature Specification: Início suave dos efeitos

**Feature Branch**: `010-inicio-suave-dos-efeitos`

**Created**: 2026-12-29

**Status**: Draft

**Input**: User description: "Parte 10: Início suave dos efeitos. No playtest, o dono achou que alguns
efeitos sonoros começam de um jeito brusco, sem suavidade (não é um problemão). Hoje cada nota de
efeito vai do silêncio ao volume cheio quase na hora, e nos sons mais ásperos (ta-dã, fanfarra,
campainha, placar, plim, pop e os efeitos do duelo e do trouxa) isso soa como um estalo no começo.
Passa a ser assim: as notas dos efeitos começam com uma entrada um pouco mais suave (cerca de 0,05
segundo para chegar ao volume, em vez de 0,02), sem atrasar o efeito de forma perceptível e sem
baixar o volume deles. Ficam como estão, secos de propósito: o clique de confirmação (toque
curtinho), o "BUM" da explosão e as pancadas da abertura do duelo, e as músicas do chute e do duelo
(batida e tique-taque). Notas muito curtas não podem perder o som por causa da entrada mais lenta.
Nada muda nas regras, nas telas nem no que o servidor manda."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Efeitos que entram macios (Priority: P1)

No playtest da parte 7, o dono gostou dos efeitos, mas notou que alguns começam bruscos, com um
pequeno estalo. Cada nota dos efeitos passa a entrar um pouco mais devagar, como quem aumenta o
volume rapidinho em vez de ligar de uma vez. O efeito continua tocando na hora do momento e no
mesmo volume; só a entrada fica mais macia.

**Why this priority**: é o único pedido desta parte.

**Independent Test**: tocar cada efeito e conferir que as notas levam cerca de 0,05 s para chegar ao
volume (antes 0,02), que o volume final não caiu e que clique, BUM, pancadas da abertura e as
músicas continuam com a entrada de antes.

**Acceptance Scenarios**:

1. **Given** o plim, a campainha, o ta-dã, o placar, a fanfarra, o pop, o acerto do duelo, as notas
   e o assobio da abertura do duelo e o trombone do trouxa, **When** tocam, **Then** cada nota leva
   cerca de 0,05 s para chegar ao volume.
2. **Given** uma nota mais curta que 0,1 s (ex.: o pop), **Then** a entrada se encurta para caber
   na nota, e a nota continua soando.
3. **Given** o clique de confirmação, o BUM, as pancadas e o baque da abertura do duelo e o rufar
   do trouxa, **Then** a entrada continua como hoje.
4. **Given** as músicas do chute e do duelo e o tique-taque, **Then** nada muda.
5. **Given** qualquer efeito, **Then** ele começa no mesmo instante de hoje e chega ao mesmo volume
   de hoje.

---

### Edge Cases

- Dois efeitos juntos: continuam soando juntos sem distorcer.
- Efeito cortado (ex.: pular a cena do trouxa): corta como hoje.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: As notas dos efeitos listados no cenário 1 DEVEM levar cerca de 0,05 s para chegar ao
  volume.
- **FR-002**: A entrada NUNCA DEVE passar de 40% da duração da nota, para notas curtas não perderem
  o som.
- **FR-003**: O clique, o BUM, as pancadas e o baque da abertura do duelo, o rufar do trouxa e as
  músicas do chute e do duelo NÃO DEVEM mudar.
- **FR-004**: O volume final e o instante de início de cada efeito NÃO DEVEM mudar; nenhum pico pode
  passar do máximo de hoje.
- **FR-005**: Nada muda nas regras, telas e mensagens; o REGRAS.md ganha uma linha sobre a entrada
  suave.

### Key Entities

- **Entrada da nota**: tempo que uma nota leva do silêncio ao volume dela. Seca (0,02 s) ou suave
  (0,05 s), limitada a 40% da duração da nota.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% das notas dos efeitos suaves entram em 0,05 s (ou 40% da duração, se a nota for
  mais curta); 100% das notas secas continuam em 0,02 s.
- **SC-002**: O volume de cada efeito fica a menos de 10% do de hoje, e nenhum pico passa do
  máximo.
- **SC-003**: No playtest, o dono diz que os efeitos começam mais suaves.

## Assumptions

- 0,05 s de entrada é curto demais para soar como atraso, mas tira o estalo do começo.
- As notas com entrada já mais lenta (assobio e trombone, hoje 0,04 s) passam a 0,05 s, para ficar
  tudo igual.
