# Feature Specification: Placar mais claro

**Feature Branch**: `011-placar-mais-claro`

**Created**: 2026-12-30

**Status**: Draft

**Input**: User description: "Parte 11: Placar mais claro. No playtest, o dono achou a descrição do
placar confusa: hoje cada jogador tem uma linha só, como "chutou 32: +3 1º mais perto, +1 na mosca,
+1 achou o trouxa", ao lado do número grande, que é o total da partida e parece ser a soma da
linha. Passa a ser assim: a 1ª linha mostra o chute e quanto ganhou nesta rodada, por exemplo
"chutou 32 · ganhou +5 agora" (quem não ganhou nada vê "não pontuou agora"; quem não chutou vê "não
chutou · não pontuou agora"); a 2ª linha mostra de onde vieram os pontos, separados por "·", por
exemplo "+3 1º mais perto · +1 na mosca · +1 achou o trouxa", e só aparece quando pontuou; o número
grande continua sendo o total da partida, agora com a palavra "TOTAL" embaixo. Nada muda nas
regras, na pontuação, na ordem do placar nem no que o servidor manda; muda só o jeito de mostrar."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Entender o placar de relance (Priority: P1)

No playtest, o dono viu "Você 15" e "Elo 13" com descrições que somavam 5 e 4, e achou que a conta
estava errada. O número grande é o total da partida; a descrição fala só da rodada. O placar passa
a deixar isso explícito: uma linha diz quanto o jogador ganhou agora, outra diz de onde vieram
esses pontos, e o número grande ganha o rótulo "TOTAL".

**Why this priority**: é o único pedido desta parte.

**Independent Test**: jogar uma rodada com jogadores que pontuam de jeitos diferentes (ganhou
vários motivos, ganhou um, não ganhou nada, não chutou) e conferir as duas linhas e o rótulo
"TOTAL" de cada um.

**Acceptance Scenarios**:

1. **Given** um jogador que chutou 32 e ganhou +3 (1º mais perto), +1 (na mosca) e +1 (achou o
   trouxa), com total 15, **Then** a 1ª linha diz "chutou 32 · ganhou +5 agora", a 2ª diz "+3 1º
   mais perto · +1 na mosca · +1 achou o trouxa" e o número grande mostra 15 com "TOTAL" embaixo.
2. **Given** um jogador que chutou 900 e não ganhou nada, **Then** a 1ª linha diz "chutou 900 · não
   pontuou agora" e não há 2ª linha.
3. **Given** um jogador que não chutou e não ganhou nada, **Then** a 1ª linha diz "não chutou · não
   pontuou agora" e não há 2ª linha.
4. **Given** um jogador que não chutou mas achou o trouxa, **Then** a 1ª linha diz "não chutou ·
   ganhou +1 agora" e a 2ª diz "+1 achou o trouxa".
5. **Given** qualquer placar, **Then** a ordem, as posições, os totais e os pontos são os mesmos de
   hoje.

---

### Edge Cases

- Respostas com unidade ou ano (ex.: "chutou 1500 d.C."): o chute aparece formatado como hoje.
- Nomes e motivos longos em celular estreito (390 px): o texto quebra linha dentro do cartão, sem
  empurrar o total para fora nem cortar palavras.
- 16 jogadores: o cartão de cada um cresce no máximo uma linha de texto pequeno em relação a hoje.
- O cartão do próprio jogador continua destacado em amarelo.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: A 1ª linha de cada jogador DEVE mostrar o chute ("chutou X" ou "não chutou"), um
  separador "·" e o ganho da rodada ("ganhou +N agora", com N = soma dos motivos, ou "não pontuou
  agora" quando N = 0).
- **FR-002**: Quando o jogador pontuou, a 2ª linha DEVE listar cada motivo como "+pontos texto",
  separados por " · ", na mesma ordem de hoje. Quando não pontuou, a 2ª linha NÃO DEVE aparecer.
- **FR-003**: O número grande DEVE continuar sendo o total da partida e DEVE ter a palavra "TOTAL"
  embaixo.
- **FR-004**: Regras, pontuação, ordem, posições e o que o servidor manda NÃO DEVEM mudar.
- **FR-005**: O REGRAS.md DEVE descrever o novo jeito de mostrar o placar.

### Key Entities

- **Linha do placar**: posição, jogador, chute (ou nenhum), motivos da rodada (pontos e texto) e
  total da partida. Já existe; só muda como é mostrada.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Em 100% das linhas, o "+N" da 1ª linha é igual à soma dos números da 2ª linha.
- **SC-002**: Em 100% das linhas, o número grande traz o rótulo "TOTAL" e bate com o total de hoje.
- **SC-003**: Num celular de 390 px com 16 jogadores, nenhum texto fica cortado ou sai do cartão.
- **SC-004**: No playtest, o dono entende de relance a diferença entre o ganho da rodada e o total.

## Assumptions

- Os textos dos motivos ("1º mais perto", "na mosca", "achou o trouxa") ficam como estão.
- O placar entre rodadas é o único lugar que muda; pódio e duelo ficam como estão.
- O visual segue a maquete aprovada (Opção A): linhas em texto pequeno, ganho em negrito.
