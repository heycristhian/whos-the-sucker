# Contrato: Som (parte 6)

Atualiza specs/004-som/contracts/som.md. O som continua sem mensagens de rede; a interface do motor
não muda (`som.ligado`, `alternarSom`, `tocarTrilha`, `tocarEfeito`). Muda só a tabela do que toca e
a mistura.

## O que toca em cada situação

| Situação (pela foto do aparelho) | Música | Efeito |
|---|---|---|
| Sem foto (tela inicial, sala encerrada) | nenhuma | — |
| Aparelho desconectado | nenhuma | — |
| Qualquer fase com a sala pausada | **fundo** | — |
| Lobby | **fundo** | — |
| Chute com o tempo correndo | chute (tensão pelo tempo restante) | — |
| Chute encerrado (tempo ou todos chutaram) | nenhuma | — |
| Votação | **fundo** | — |
| Revelação | **fundo** | — |
| Cena do trouxa (fase `trouxa`) | **fundo** (abaixado durante o efeito) | `trouxa` (pular corta) |
| Placar | **fundo** | — |
| Duelo, abertura | nenhuma | `abertura` (pular corta) |
| Duelo, pergunta, bomba acesa | duelo (constante) | — |
| Duelo, pergunta, `bombaParada` | nenhuma | — |
| Duelo, acerto | nenhuma | `acerto` |
| Duelo, explosão | nenhuma | `bum` |
| Duelo, vencedor | nenhuma | — |
| Fim (pódio) | **fundo** | — |
| Som desligado | nada toca | nada toca |

## Mistura

```text
efeito ──► efeitos (1,0) ─┐
chute/duelo ► música (0,3) ┼─► mestre (1,0) ─► limitador (curva) ─► saída
fundo ──► fundo (FUNDO) ───┘
```

- Efeitos: o dobro de antes. Músicas do chute e do duelo: iguais a antes.
- Fundo: no máximo metade da média do volume da música do chute no começo da rodada.
- Enquanto um efeito toca, música e fundo ficam na metade.
- Trocas de/para o fundo: subida e descida em cerca de 1 s; a tensão começa na hora.

## Garantias

- Nenhuma mensagem do servidor muda; o som usa só a foto já recebida (FR-013, SC-006).
- A trilha `fundo` não tem campo nenhum (nem tempo, nem segredo).
- Nunca duas músicas em volume cheio ao mesmo tempo (FR-004).
- Nenhum pico acima do máximo na saída (limitador, FR-009).
