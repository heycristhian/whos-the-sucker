# Data Model: Som

Tudo vive no aparelho. O servidor e as mensagens (`compartilhado/mensagens.ts`) não mudam.

## Preferência de som

| Campo | Tipo | Regra |
|---|---|---|
| `ligado` | boolean | começa `true`; guardado em `localStorage["quem-e-o-trouxa:som"]` (`"desligado"` quando falso; ausente = ligado) |

Transições: o botão alterna `ligado`. Desligar para a música, corta os efeitos e para o `<audio>` de
silêncio (research.md §3); religar destrava de novo e toca a trilha atual.

## Estado do motor (som.svelte.ts)

| Campo | Tipo | Regra |
|---|---|---|
| `destravado` | boolean | verdadeiro quando o `AudioContext` está rodando (depois de um toque) |
| `trilhaAtual` | `Trilha` | a última pedida por `tocarTrilha`; nunca duas músicas ao mesmo tempo |
| `proximaBatida` | número (tempo do áudio) | quando tocar a próxima nota; se ficou para trás, recomeça de agora |
| `efeitos` | conjunto de efeitos tocando | cada um com `cortar()`; desligar corta todos |

## Trilha (trilha.ts, puro)

```text
Trilha =
  | { musica: "nenhuma" }
  | { musica: "chute"; restanteMs: number; recebidaEm: number }  // chute congelado = nenhuma
  | { musica: "duelo" }                     // sem nenhum dado de tempo (research.md §6)
```

`trilhaDaFoto(foto, conectado, recebidaEm)` — regras, em ordem:

1. Sem foto, desconectado (`jogo.conectado` falso) ou `foto.pausa` não nula → `nenhuma`.
2. `fase === "chute"`, sem `encerramento` e `restanteMs > 0` → `chute` com o `restanteMs` da foto.
3. `fase === "duelo"`, `etapa === "pergunta"`, `bombaParada` falso → `duelo`.
4. Qualquer outra situação → `nenhuma`.

`tensaoDoChute(restanteMs)` — puro:

| Saída | Regra (t = 1 − restanteMs / DURACAO_CHUTE_MS, limitado a 0..1) |
|---|---|
| `intervaloMs` | 520 − 340·t (520 ms no começo, 180 ms no fim) |
| `semitons` | ⌊8·t⌋ (sobe em degraus até +8) |
| `volume` | 0,25 + 0,15·t (relativo à música) |
| `tiqueTaque` | `restanteMs ≤ 10 000` |
| `alarme` | `restanteMs ≤ 5 000` |

O motor calcula o restante a cada batida: `restanteMs − (agora − recebidaEm)`, nunca abaixo de 0.

## Efeitos

| Efeito | Quem dispara | Cortado ao pular? |
|---|---|---|
| `abertura` | `AberturaDuelo` ao aparecer | sim (ao sumir) |
| `acerto` | `Duelo` ao chegar a etapa `acerto` de uma pergunta nova | não (curto, ~0,6 s) |
| `bum` | `ExplosaoDuelo` ao aparecer | não (cena não pulável) |
| `trouxa` | `CenaTrouxa` ao aparecer | sim (ao sumir) |

Efeito pedido com o som desligado ou ainda não destravado: descartado (não toca depois).
