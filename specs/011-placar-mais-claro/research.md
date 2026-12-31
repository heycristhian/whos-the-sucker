# Research: Placar mais claro

## §1 Por que confunde

- Hoje: "chutou 32: +3 1º mais perto, +1 na mosca, +1 achou o trouxa" ao lado de "15". A linha soma
  5, o número diz 15: parece conta errada. O número é o total; a linha é só a rodada.
- **Decisão:** mostrar o ganho da rodada num selo verde ("+5 nesta rodada"), as parcelas em selos
  cinza embaixo e rotular o número ("TOTAL"). Na maquete, o dono escolheu primeiro o texto (Opção A:
  "chutou 32 · ganhou +5 agora" + "+3 1º mais perto · +1 na mosca"); ao ver no jogo, preferiu os
  selos (Opção B), que mostram a conta de um jeito mais visual.

## §2 Textos

- Chute: `chutou X` ou `não chutou`.
- Selo verde: `+N nesta rodada`; com N = 0, o mesmo selo em cinza e apagado.
- Selos cinza: um por motivo, `texto +pontos` (pontos no fim, em negrito, para não colar com "2º"), na ordem que o servidor manda. Nenhum quando N = 0.
- Quem não chutou pode pontuar pelo voto: "não chutou" + "+1 nesta rodada" + "achou o trouxa +1".
- O chute continua formatado por `numero(valor, ano)`.

## §3 Espaço

- O cartão passa de nome + uma linha pequena para nome + chute + selo verde + (quando pontuou) selos
  cinza: cerca de 91 px em vez de 61. Com 16 jogadores o placar rola mais; é o preço do formato
  escolhido. Para os selos cinza caberem lado a lado em 390 px, as colunas da posição e do boneco e o
  espaço entre elas ficam um pouco menores (24/42/6 px em vez de 28/46/8), e os selos usam letra de
  .66rem.
- Texto longo quebra dentro da coluna do meio (`1fr`, com `min-width: 0`), sem empurrar o total.

## §4 Validação

- Vitest de `descreverLinha` com os quatro perfis do spec.
- Navegador: rodada com perfis variados; conferir textos, soma = "+N" e foto em 390 px com 16
  jogadores.
