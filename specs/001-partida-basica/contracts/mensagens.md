# Contrato: mensagens entre aparelho e servidor

Canal: Socket.IO, mesmo endereço do jogo. Os tipos ficam em `compartilhado/mensagens.ts`.

## Aparelho → servidor

Toda mensagem recebe resposta: `{ ok: true, ... }` ou `{ ok: false, erro: "texto em português" }`.

| Evento | Dados | Quem | Fase | Resposta de sucesso |
|---|---|---|---|---|
| `criarSala` | config, apelido e boneco (se joga) | qualquer um | — | codigo, token |
| `entrarSala` | codigo, apelido, boneco | qualquer um | lobby | token |
| `retomar` | codigo, token | dono do token | qualquer | — |
| `configurar` | config (categoria, rodadas, criterio) | anfitrião | lobby | — |
| `comecar` | — | anfitrião | lobby | — |
| `chutar` | texto digitado | jogador | chute | — |
| `votar` | id do votado | jogador | votacao | — |
| `encerrarVotacao` | — | anfitrião | votacao | — |
| `revelarTrouxa` | — | anfitrião | revelacao (com chutes) | — |
| `avancar` | de (a fase que o anfitrião viu; outra fase é recusada, contra toque duplo) | anfitrião | trouxa, placar, revelacao (sem chutes) | — |
| `jogarDeNovo` | — | anfitrião | fim | — |

O servidor valida tipo e formato de tudo o que chega, e identifica quem pede pela conexão (ligada ao
token), nunca por um id enviado nos dados.

Erros previstos: sala inexistente, sala cheia, apelido inválido, apelido repetido, partida em
andamento, menos de 4 jogadores, chute inválido, voto em si mesmo, já enviado, ação fora de fase, só quem joga,
só o anfitrião.

**Entrada com a partida em andamento:** recusada nesta feature com "A partida já começou". O modo
espectador para atrasados é da feature "Entradas e saídas".

## Servidor → aparelho

| Evento | Quando |
|---|---|
| `estado` | depois de qualquer mudança na sala, um para cada aparelho |
| `salaEncerrada` | quando a sala é apagada |

## A foto (`estado`)

Sempre presente:

- `codigo`, `fase`, `config`
- `voce`: `anfitriao`, `espectador`, `id` (se joga)
- `jogadores`: `id`, `apelido`, `boneco`

Por fase, **somente** o que está abaixo:

| Fase | Campos |
|---|---|
| lobby | podeComecar |
| chute | numeroRodada, totalRodadas, pergunta (texto, unidade, ano), restanteMs, quemChutou (ids), seuChute, encerramento (`todos`, `tempo` ou nada) |
| votacao | pergunta, chutes (**só valores**, do menor para o maior), quemFalta (ids), seuChute, seuVoto |
| revelacao | pergunta, contagemVotos (id → quantidade), respostaCerta, criterioAplicado, semChutes, ehUltimaRodada |
| trouxa | o da revelação + trouxas (id, chute, ids de quem votou nele) |
| placar | pergunta (texto, unidade, ano), linhas: id, posicao, pontos, chute, motivos |
| fim | podio (posicao, id, pontos), demais, premios |

## O que nunca sai antes da hora (Princípio IV, FR-031)

| Informação | Só a partir de |
|---|---|
| Valor do chute alheio, sem dono | votacao |
| Dono de um chute | trouxa (o dos trouxas) e placar (todos) |
| Quantos votos cada um recebeu | revelacao |
| Quem votou em quem | trouxa, e só os eleitores dos trouxas |
| Resposta certa | revelacao |
| Quem é o trouxa e pontos ganhos | trouxa (identidade) e placar (pontos) |

Na última rodada, os totais de pontos só aparecem em `fim`. Tokens nunca aparecem na foto.

A ordem dos chutes anônimos é sempre por valor, nunca a ordem de envio ou de entrada.

## Endereços

| Caminho | Uso |
|---|---|
| `/` | criar ou entrar numa sala |
| `/?sala=ABCD` | link da sala, já com o código |
