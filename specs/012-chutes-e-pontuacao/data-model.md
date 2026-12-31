# Data Model: Tela dos chutes e como pontuar

## Sala.fase (servidor)

`lobby → chute → votacao → revelacao → trouxa → distancias → placar → chute ...`

| De | Ação do anfitrião | Para |
|---|---|---|
| trouxa | avançar | distancias (sempre) |
| distancias | avançar | placar; na última rodada, fim (com duelo antes, se houver empate no pódio) |
| revelacao sem chutes | avançar | placar ou fim, como hoje (não passa por distancias) |

- `distancias` é fase em jogo: vale a pausa, a volta e a regra dos 4 (com a rodada já contada).

## LinhaDistancia (só na foto)

| Campo | Tipo | Regra |
|---|---|---|
| id | number | jogador que chutou |
| posicao | number | 1 + quantos ficaram estritamente mais perto |
| chute | number | valor enviado |
| maisPerto | boolean | `posicao === 1` |
| trouxa | boolean | está na lista de trouxas do resultado da rodada |

Ordem: posição crescente e, no empate, ordem de entrada.

## Constantes da pontuação (`regras.ts`)

`PONTOS_POR_POSICAO` = 3, 2, 1 · `PONTO_NA_MOSCA` = 1 · `PONTO_DO_VOTO` = 1. Os valores não mudam; só passam
a ter nome e a ser lidos também pelo cartão do lobby.
