# Contrato: Som (parte 7)

Atualiza specs/006-som-mais-cheio/contracts/som.md. O som continua sem mensagens de rede. A interface
do motor não muda (`som.ligado`, `alternarSom`, `tocarTrilha`, `tocarEfeito`); o tipo `Efeito` ganha
sete valores.

## Música

| Situação (pela foto do aparelho) | Música |
|---|---|
| Chute com o tempo correndo, sem pausa | chute |
| Duelo, pergunta, bomba acesa, sem pausa | duelo |
| Qualquer outra (lobby, votação, revelação, trouxa, placar, fim, pausa, sem foto, sem conexão) | nenhuma |

## Efeitos dos momentos (todos os aparelhos com som)

| Mudança de foto (anterior → nova) | Efeito |
|---|---|
| qualquer coisa → chute de uma rodada nova | `plim` |
| chute correndo → chute encerrado, votação ou revelação da mesma rodada | `campainha` |
| outra fase (não revelação nem trouxa) → revelação | `tada` |
| outra fase → placar | `placar` |
| outra fase → fim | `fanfarra` |
| lobby → lobby da mesma sala com jogador novo | `pop` (um só) |
| sem anterior, outra sala ou sem conexão | nada |

## Efeitos das ações (só no aparelho que agiu)

| Ação | Efeito |
|---|---|
| `chutar` respondido com `ok` | `clique` |
| `votar` respondido com `ok` | `clique` |

## Efeitos de antes (sem mudança)

`abertura`, `acerto`, `bum`, `trouxa`, disparados pelas cenas como na parte 4.

## Garantias

- Nenhuma mensagem do servidor muda (FR-014, SC-006).
- Cada efeito de momento toca no máximo uma vez por mudança de foto; recarregar, ligar o som depois ou
  voltar sem sinal não toca nada atrasado (FR-010).
- Efeitos juntos passam pelo limitador da parte 6: nenhum pico acima do teto (FR-012).
