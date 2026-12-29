# Data Model: Efeitos nas transições

Tudo é estado do cliente, em memória. Nada novo no servidor nem nas mensagens.

## Efeito (muda)

`cliente/src/som.svelte.ts`, tipo `Efeito`:

| Valor | Novo? | Quem dispara |
|---|---|---|
| `abertura`, `acerto`, `bum`, `trouxa` | não | as cenas, como hoje |
| `plim`, `campainha`, `tada`, `placar`, `fanfarra`, `pop` | sim | `App.svelte`, por `momentosDaFoto` |
| `clique` | sim | `Chute.svelte` e `Votacao.svelte`, com a resposta `ok` |

Duração e marca de cada um: research.md §4.

## Momento (novo)

`cliente/src/momentos.ts`:

- `momentosDaFoto(anterior: Foto | null, nova: Foto | null): Efeito[]`, pura. Regras: research.md §2.
- Devolve no máximo um efeito de cada tipo por chamada.

## Foto anterior (novo, no App)

`cliente/src/App.svelte` guarda a última foto vista com conexão (variável comum, não reativa). Zera
quando a conexão cai ou a foto some (sala encerrada, saiu), para nada tocar atrasado na volta.

## Trilha (volta à parte 4)

`cliente/src/trilha.ts`: sai a variante `{ musica: "fundo" }`; fora do chute e do duelo, `nenhuma`.

## Mistura (encolhe)

`cliente/src/mistura.ts`: saem `FUNDO` e `TROCA_S`. Ficam `MESTRE`, `EFEITOS`, `MUSICA`, `ABAIXAR`,
`JOELHO`, `TETO`, `ALCANCE` e a curva do limitador.
