# Data Model: Partida básica

Tudo vive na memória do servidor. Nada é gravado em disco.

## Sala

| Campo | Tipo | Regras |
|---|---|---|
| codigo | 4 letras maiúsculas | único entre salas ativas; sem `I` e `O`, que confundem |
| config | Config | só muda no lobby |
| encerramentoChute | `todos`, `tempo` ou nada | preenchido durante a pausa de 2,5 s antes da votação |
| anfitriaoToken | texto secreto | identifica o aparelho que comanda |
| jogadores | lista de Jogador | até 16, na ordem de entrada |
| fase | Fase | ver estados abaixo |
| rodada | Rodada ou nada | existe fora do lobby |
| numeroRodada | 1 a config.rodadas | |
| perguntasUsadas | conjunto de ids | mantido entre partidas da mesma sala (FR-009a) |
| perguntasDaPartida | sorteadas ao começar (uma por rodada), sem repetir |
| ultimaAtividade | horário | atualizado a cada ação; 1 h parada apaga a sala (FR-006a) |

## Config

| Campo | Valores | Padrão |
|---|---|---|
| categoria | `gerais` | `gerais` |
| rodadas | 3, 5, 10, 15 | 5 |
| criterio | `diferenca`, `proporcao` | `diferenca` |
| anfitriaoJoga | sim ou não | escolhido na criação |

## Jogador

| Campo | Regras |
|---|---|
| id | número público, sequencial na sala |
| token | secreto, nunca enviado a outro aparelho |
| apelido | 1 a 8 caracteres, sem espaços nas pontas, único sem diferenciar maiúsculas |
| boneco | `menino` ou `menina` |
| pontos | começa em 0, nunca diminui |
| vezesTrouxa | para o prêmio |
| votosCertos | para o prêmio |

O anfitrião espectador não é um Jogador.

## Pergunta

| Campo | Regras |
|---|---|
| id | único e estável |
| texto, unidade | obrigatórios (unidade pode ser vazia em pergunta de ano) |
| certa | número maior que zero |
| ano | sim ou não |
| categoria | `gerais` |
| fonte | URL obrigatória |

## Rodada

| Campo | Regras |
|---|---|
| pergunta | sorteada sem repetir |
| prazo | início + 30 s |
| chutes | jogador → número; um por jogador, sem troca |
| votos | jogador → jogador votado; um por jogador, nunca em si mesmo, sem troca |
| resultado | calculado ao entrar na revelação: trouxas e pontos com motivos |
| restanteAoEncerrar | onde o cronômetro parou quando o chute terminou; a foto mostra esse valor congelado |

## Estados da sala

```text
lobby ──começar (anfitrião, 4 a 16)──▶ chute
chute ──todos chutaram OU 30 s──▶ chute encerrado ──2,5 s──▶ votacao
votacao ──todos votaram OU anfitrião encerra──▶ revelacao
revelacao ──anfitrião revela o trouxa──▶ trouxa
revelacao ──ninguém chutou, anfitrião avança──▶ placar (ou fim, se for a última)
trouxa ──anfitrião avança, não é a última──▶ placar
trouxa ──anfitrião avança, é a última──▶ fim
placar ──anfitrião: próxima rodada──▶ chute
fim ──anfitrião: jogar de novo──▶ lobby (pontos e prêmios zerados)
qualquer ──1 h sem atividade──▶ sala apagada
```

- Os pontos são somados **uma vez**, ao entrar em `revelacao`, mas só são mostrados a partir de
  `trouxa`.
- Sem nenhum chute, não há trouxa: a revelação mostra o aviso, a fase `trouxa` não acontece e não há
  cena.
- "Chute encerrado" continua sendo a fase `chute`, com `encerramentoChute` preenchido. Chutes são
  recusados.
- Uma ação que não vale na fase atual é recusada, sem mudar nada (protege contra toque duplo).

## Regras de cálculo (`compartilhado/regras.ts`)

Funções puras: recebem dados e devolvem resultado.

| Função | Devolve |
|---|---|
| distancia(chute, pergunta, criterio) | diferença: `abs(chute − certa)`. Proporção: `max(chute/certa, certa/chute)`. As duas arredondadas a 9 casas, para empates com decimais (1,2 e 1,0 em volta de 1,1); chute ≤ 0 é infinito. Pergunta de ano usa diferença |
| trouxas(chutes, pergunta, criterio) | todos com a maior distância; vazio se não houve chute |
| pontuarRodada(chutes, votos, pergunta, criterio) | por jogador, lista de (pontos, motivo). Posição = quantos ficaram estritamente mais perto; posições 0, 1, 2 valem 3, 2, 1 |
| classificar(jogadores) | posições com empate dividido (1º, 1º, 3º) |
| premios(jogadores) | "Maior trouxa" e "Detector"; ausente quando o máximo é zero |
| lerChute(texto) | número ou erro. Aceita `4`, `4,5`, `4.5`, `-3`. Recusa ponto de milhar: `1.500` e `1.500,5` |

**Decisão do `lerChute`:** ponto seguido de exatamente 3 dígitos é tratado como milhar e recusado,
com a mensagem "Digite sem ponto de milhar". Sem isso, `1.500` viraria 1,5 em silêncio. Para 3
casas decimais usa-se vírgula (`2,725`).

**Exibição de números:** `toLocaleString("pt-BR")`, exceto em perguntas de ano, que não levam ponto.
