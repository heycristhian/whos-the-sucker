# Contrato: Som

O som não tem mensagens de rede. Este contrato é a interface entre as telas e o motor de som, e a
tabela do que toca em cada situação.

## O que toca em cada situação

| Situação (pela foto do aparelho) | Música | Efeito |
|---|---|---|
| Lobby, votação, revelação, placar, pódio | nenhuma | — |
| Chute com o tempo correndo | chute (tensão pelo tempo restante) | — |
| Chute encerrado (tempo ou todos chutaram) | nenhuma | — |
| Revelação → cena do trouxa aparece | nenhuma | `trouxa` (pular corta) |
| Duelo, abertura | nenhuma | `abertura` (pular corta) |
| Duelo, pergunta, bomba acesa | duelo (constante) | — |
| Duelo, pergunta, `bombaParada` | nenhuma | — |
| Duelo, acerto | nenhuma | `acerto` |
| Duelo, explosão | nenhuma | `bum` |
| Duelo, vencedor | nenhuma | — |
| Qualquer fase com a sala pausada | nenhuma | — |
| Aparelho desconectado | nenhuma | — |
| Som desligado | nada toca | nada toca |

## Interface do motor (`cliente/src/som.svelte.ts`)

```text
som.ligado: boolean                    // reativo, para o botão
alternarSom(): void                    // liga/desliga e grava a preferência
tocarTrilha(trilha: Trilha): void      // chamada pelo App a cada foto; idempotente
tocarEfeito(nome: Efeito): () => void  // devolve "cortar"; descartado se desligado/não destravado
```

## Garantias

- Nenhuma mensagem do servidor muda; o som usa só a foto já recebida (FR-021, SC-004).
- `Trilha` do duelo não tem campo de tempo (FR-019).
- `tocarTrilha` com a mesma trilha não reinicia a música (só atualiza o restante do chute).
