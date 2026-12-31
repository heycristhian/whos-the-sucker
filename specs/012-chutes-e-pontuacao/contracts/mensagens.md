# Contrato: mudanças nas mensagens

Complementa `specs/001-partida-basica/contracts/mensagens.md`.

## Aparelho → servidor

| Evento | Dados | Quem | Fase |
|---|---|---|---|
| `avancar` | de | anfitrião | trouxa, **distancias**, placar, revelacao (sem chutes), duelo |

`de` diferente da fase atual continua recusado com "Agora não dá para fazer isso.".

## Servidor → aparelho: a foto

| Fase | Campos (além dos de sempre) |
|---|---|
| **distancias** (nova) | pergunta, respostaCerta, criterioAplicado, ehUltimaRodada, linhas (id, posicao, chute, maisPerto, trouxa) |
| placar | pergunta, **respostaCerta**, linhas |

## O que nunca sai antes da hora

| Informação | Só a partir de |
|---|---|
| Dono de um chute | trouxa (o dos trouxas) e **distancias** (todos) |
| Pontos da rodada e totais | placar; na última rodada, fim. Nunca em distancias |
| Quem votou em quem | trouxa, e só os eleitores dos trouxas (não vai em distancias) |
