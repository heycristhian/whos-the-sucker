# Data Model: Entradas e saídas

Amplia o [data-model.md da parte 1](../001-partida-basica/data-model.md). Tudo continua em memória.
Só aparece aqui o que muda.

## Termos

| Termo | Quem é | Usado para |
|---|---|---|
| **conectado** | jogador com pelo menos uma conexão aberta | "todos chutaram" e "todos votaram" (FR-004); sorteio do novo anfitrião |
| **na mesa** | jogador conectado, ou que caiu há menos de 15 s e não está pendente | regra dos 4 (FR-016) |
| **fora** | saiu, foi removido ou foi dispensado | boneco apagado; não ocupa vaga; mantém os pontos |
| **ocupa vaga** | jogador conectado, caído ou pendente, mais os espectadores atrasados (quem aguarda vaga não ocupa) | limite de 16 (FR-022) |

## Jogador (campos novos)

| Campo | Valores | Regras |
|---|---|---|
| situacao | `conectado`, `caiu`, `pendente`, `fora`, `aguardando` | ver transições abaixo |
| caiuEm | horário ou nada | quando a última conexão fechou |
| motivoFora | `saiu`, `removido`, `dispensado` ou nada | `saiu` e `removido` não voltam sozinhos (FR-013) |

O token pode ser trocado por um novo quando um pedido de volta é aprovado (FR-024).

## Espectador (novo)

| Campo | Regras |
|---|---|
| token | secreto |
| apelido, boneco | escolhidos ao entrar; nada para o antigo anfitrião espectador |
| atrasado | sim: entra como jogador no próximo lobby (FR-017, FR-021); não: o antigo anfitrião espectador, que só assiste |

## Sala (campos novos)

| Campo | Regras |
|---|---|
| espectadores | lista de Espectador |
| pendentes | ids dos jogadores que motivam a pausa |
| pausa | nada, ou `{ esperando, restanteMs }`: `esperando` é falso enquanto o anfitrião decide |
| alarme | `{ prazo, acao }` do relógio em andamento, para poder pausar e retomar |
| partidaParada | nada, ou `{ rodadasJogadas }` quando a partida voltou ao lobby por falta de gente |
| pedidosVolta | lista de `{ id do pedido, id do jogador, conexão que pediu }` |
| perguntasDaPartida | passa a crescer uma pergunta por rodada aberta (research §7) |
| filaVaga | ids de quem aguarda vaga, na ordem de chegada (FR-022a) |
| tokensAssumidos | tokens trocados por um pedido de volta aprovado; quem tenta com eles recebe `lugarAssumido` |

`anfitriaoToken` continua sendo o único jeito de saber quem comanda.

## Situação do jogador

```text
conectado ──última conexão fecha──▶ caiu
caiu ──conexão volta antes de 15 s──▶ conectado
caiu ──15 s, no lobby sem partida──▶ (sai da lista)
caiu ──15 s, no lobby da partida parada──▶ fora (dispensado)
caiu ──15 s, partida em andamento──▶ pendente (sala pausa)
conectado ──sair, partida em andamento──▶ pendente (sala pausa)
conectado ──sair, lobby sem partida──▶ (sai da lista)
conectado ──sair, lobby da partida parada──▶ fora (saiu)
qualquer ──anfitrião remove──▶ fora (removido); no lobby sem partida, sai da lista
pendente ──volta──▶ conectado
pendente ──anfitrião escolhe continuar ou desiste de esperar──▶ fora (dispensado, ou saiu)
fora ──volta (retomar se dispensado; voltar se saiu ou removido)──▶ conectado, ou aguardando se a sala estiver cheia
aguardando ──abre vaga──▶ conectado
```

"Volta" no lobby sem partida é entrar de novo: lá ninguém tem pontos para guardar.

## Estados da sala (mudanças)

```text
partida em andamento ──menos de 4 na mesa──▶ lobby com partidaParada
   antes da revelação: rodada descartada (não conta, sem pontos, pergunta não volta)
   da revelação em diante: rodada vale
   se era a última rodada (ou a descartada era a última): ──▶ fim
lobby com partidaParada ──anfitrião começa, 4 a 16 na mesa──▶ chute da rodada seguinte, pontos mantidos
lobby com partidaParada ──anfitrião encerra (confirmado)──▶ fim
qualquer fase da partida ──pendentes não vazio──▶ mesma fase, pausada
pausada ──pendentes vazio──▶ mesma fase, com o tempo que faltava
fim ──jogar de novo──▶ lobby: fora saem da lista, atrasados e aguardando viram jogadores
```

- Ao entrar no lobby da partida parada, os espectadores atrasados viram jogadores com zero pontos.
- A regra dos 4 é conferida sempre que alguém fica fora (continuar, desistir, remover, saída no
  lobby da partida parada).
- "Todos chutaram" e "todos votaram" são conferidos de novo sempre que alguém cai ou fica fora.
- `garantirAnfitriao` roda depois de toda mudança de presença (research §5).

## Constantes novas (`compartilhado/mensagens.ts`)

| Nome | Valor |
|---|---|
| TOLERANCIA_QUEDA_MS | 15 000 |
