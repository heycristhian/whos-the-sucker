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

**Revisão (2026-12-30)**: depois de ver o placar em texto (Opção A) no jogo, o dono preferiu os
selos da Opção B: em cima, um selo verde com o ganho da rodada; embaixo, selos cinza com cada
parcela da conta, que somam o verde. O número grande continua sendo o TOTAL. Esta spec já descreve
o formato revisado. Nos selos cinza, o motivo vem antes e os pontos no fim
("2º mais perto +2"): "+2 2º mais perto" ficava ruim de ler.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Entender o placar de relance (Priority: P1)

No playtest, o dono viu "Você 15" e "Elo 13" com descrições que somavam 5 e 4, e achou que a conta
estava errada. O número grande é o total da partida; a descrição fala só da rodada. O placar passa
a deixar isso explícito: um selo verde diz quanto o jogador ganhou nesta rodada, selos cinza embaixo
mostram cada parcela dessa conta, e o número grande ganha o rótulo "TOTAL".

**Why this priority**: é o único pedido desta parte.

**Independent Test**: jogar uma rodada com jogadores que pontuam de jeitos diferentes (ganhou
vários motivos, ganhou um, não ganhou nada, não chutou) e conferir o chute, os selos e o rótulo
"TOTAL" de cada um.

**Acceptance Scenarios**:

1. **Given** um jogador que chutou 32 e ganhou +3 (1º mais perto), +1 (na mosca) e +1 (achou o
   trouxa), com total 15, **Then** o cartão mostra "chutou 32", o selo verde "+5 nesta rodada",
   embaixo os selos cinza "1º mais perto +3", "na mosca +1" e "achou o trouxa +1", e o número 15
   com "TOTAL" embaixo.
2. **Given** um jogador que chutou 900 e não ganhou nada, **Then** o cartão mostra "chutou 900" e
   o selo apagado "+0 nesta rodada", sem selos cinza.
3. **Given** um jogador que não chutou e não ganhou nada, **Then** o cartão mostra "não chutou" e
   o selo apagado "+0 nesta rodada".
4. **Given** um jogador que não chutou mas achou o trouxa, **Then** o cartão mostra "não chutou",
   o selo verde "+1 nesta rodada" e o selo cinza "achou o trouxa +1".
5. **Given** qualquer placar, **Then** a ordem, as posições, os totais e os pontos são os mesmos de
   hoje.

---

### Edge Cases

- Respostas com unidade ou ano (ex.: "chutou 1500 d.C."): o chute aparece formatado como hoje.
- Nomes e motivos longos em celular estreito (390 px): o texto quebra linha dentro do cartão, sem
  empurrar o total para fora nem cortar palavras.
- 16 jogadores: o placar fica mais comprido que hoje e rola; os selos cinza ficam lado a lado
  quando cabem e quebram para a linha de baixo quando não cabem.
- O cartão do próprio jogador continua destacado em amarelo.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Cada cartão DEVE mostrar o chute ("chutou X" ou "não chutou") e, embaixo, um selo
  verde com o ganho da rodada ("+N nesta rodada", N = soma dos motivos). Com N = 0, o selo DEVE
  aparecer apagado (cinza), com "+0 nesta rodada".
- **FR-002**: Quando o jogador pontuou, DEVE haver, embaixo do selo verde, um selo cinza por motivo
  ("texto +pontos", com os pontos no fim e em negrito), na mesma ordem de hoje. Quando não pontuou, NÃO DEVE haver selos cinza.
- **FR-003**: O número grande DEVE continuar sendo o total da partida e DEVE ter a palavra "TOTAL"
  embaixo.
- **FR-004**: Regras, pontuação, ordem, posições e o que o servidor manda NÃO DEVEM mudar.
- **FR-005**: O REGRAS.md DEVE descrever o novo jeito de mostrar o placar.

### Key Entities

- **Linha do placar**: posição, jogador, chute (ou nenhum), motivos da rodada (pontos e texto) e
  total da partida. Já existe; só muda como é mostrada.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Em 100% dos cartões, o "+N" do selo verde é igual à soma dos selos cinza.
- **SC-002**: Em 100% das linhas, o número grande traz o rótulo "TOTAL" e bate com o total de hoje.
- **SC-003**: Num celular de 390 px com 16 jogadores, nenhum texto fica cortado ou sai do cartão.
- **SC-004**: No playtest, o dono entende de relance a diferença entre o ganho da rodada e o total.

## Assumptions

- Os textos dos motivos ("1º mais perto", "na mosca", "achou o trouxa") ficam como estão.
- O placar entre rodadas é o único lugar que muda; pódio e duelo ficam como estão.
- O visual segue a maquete aprovada (Opção B): selo verde do ganho e selos cinza das parcelas.
