# Contrato: mensagens da parte 2

Amplia o [contrato da parte 1](../../001-partida-basica/contracts/mensagens.md). Tudo o que não está
aqui continua igual.

## Aparelho → servidor (novos e alterados)

| Evento | Dados | Quem | Quando | Resposta de sucesso |
|---|---|---|---|---|
| `entrarSala` (alterado) | codigo, apelido, boneco | qualquer um | qualquer fase | codigo, token. Com a partida em andamento, entra como espectador atrasado |
| `retomar` (alterado) | codigo, token | dono do token | automático, ao conectar | — . Recusa quem saiu ou foi removido (`voceSaiu`) e token trocado (`lugarAssumido`) |
| `voltar` | codigo, token | quem saiu ou foi removido | ao tocar em "Voltar para a sala" | — |
| `sair` | — | jogador ou espectador | qualquer fase, depois da confirmação na tela | — |
| `remover` | id | anfitrião | qualquer fase; nunca a si mesmo | — |
| `decidirEspera` | esperar (sim ou não) | anfitrião | com a sala pausada | — . Não = continuar sem os pendentes, ou desistir de esperar |
| `consultarSala` | codigo | aparelho sem sessão nesta sala | antes de entrar | fase em andamento (sim ou não), cheia (sim ou não), ausentes (id, apelido, boneco) |
| `pedirVolta` | codigo, id | aparelho sem sessão nesta sala | jogador fora ou caído | id do pedido |
| `responderVolta` | pedido, aprovar | anfitrião | pedido aberto | — |
| `encerrarPartida` | — | anfitrião | lobby com partida parada | — |
| `comecar` (alterado) | — | anfitrião | lobby | — . Com a partida parada, retoma em vez de zerar |

Na sala pausada, `chutar`, `votar`, `encerrarVotacao`, `revelarTrouxa` e `avancar` respondem
`pausado`.

**Erros novos:** `pausado` ("O jogo está pausado."), `voceSaiu` ("Você saiu desta sala."),
`lugarAssumido` ("Seu lugar foi assumido em outro aparelho."), `jogadorPresente` ("Esse jogador já
está na sala."), `pedidoEncerrado` ("Esse pedido não vale mais."). `partidaEmAndamento` deixa de ser
usado ao entrar.

## Servidor → aparelho (novos)

| Evento | Para quem | Quando |
|---|---|---|
| `removido` | as conexões do jogador | leva o motivo: `removido` (o anfitrião o removeu) ou `saiu` (saiu por outra aba do mesmo navegador). O aparelho liga a marca `saiu` e volta ao início; só no motivo `removido` aparece o aviso de remoção |
| `voltaAprovada` | a conexão que pediu | o anfitrião aprovou; leva codigo e token novo |
| `voltaRecusada` | a conexão que pediu | recusado ou cancelado; leva o motivo em português |

## A foto (campos novos)

Sempre presente:

- `jogadores`: cada um ganha `situacao` (`conectado`, `caiu`, `pendente`, `fora`, `aguardando`).
  Caiu, pendente e fora aparecem com o boneco apagado.
- `anfitriaoId`: id do jogador que comanda, ou nada se o anfitrião só assiste.
- `voce`: ganha `atrasado` (espectador que entra na próxima partida) e `aguardando` (voltou com a
  sala cheia). `espectador` passa a valer para todo aparelho que não é jogador na mesa.
- `pausa`: nada, ou `{ quem (ids), esperando }`. Com a pausa, `restanteMs` do chute fica congelado.
- `pedidosVolta`: **só na foto do anfitrião**; lista de `{ pedido, id }`.

Por fase:

| Fase | Campos novos |
|---|---|
| lobby | `partidaParada`: nada, ou `{ rodadasJogadas, totalRodadas }`. `podeComecar` conta só quem está na mesa |
| votacao | `quemFalta` passa a conter só jogadores conectados que não votaram |
| fim | o pódio inclui quem saiu e não voltou, com os pontos que tinha |

## O que nunca sai antes da hora (acréscimos)

| Caso | Regra |
|---|---|
| Espectador atrasado e quem aguarda vaga | mesma foto do espectador da parte 1, sem botões de comando |
| Quem volta no meio de uma fase | recebe a foto da fase atual, como qualquer aparelho; nada da fase que perdeu além do que todos veem |
| `consultarSala` | só apelido e boneco de quem está fora; nada de chutes, votos ou pontos |
| Pedido de volta | o token novo vai só para a conexão aprovada; tokens nunca aparecem na foto |
