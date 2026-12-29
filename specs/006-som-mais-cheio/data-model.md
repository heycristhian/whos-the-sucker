# Data Model: Som mais cheio

Tudo é estado do cliente, em memória. Nada novo no servidor nem nas mensagens.

## Trilha (muda)

`cliente/src/trilha.ts`, a música que deve tocar agora, decidida só pela foto do aparelho.

| Variante | Quando | Novo? |
|---|---|---|
| `{ musica: "nenhuma" }` | sem foto, sem conexão, chute encerrado, duelo fora da bomba acesa | não |
| `{ musica: "chute"; restanteMs; recebidaEm }` | chute com o tempo correndo, sem pausa | não |
| `{ musica: "duelo" }` | duelo, etapa `pergunta`, bomba acesa, sem pausa | não |
| `{ musica: "fundo" }` | sala pausada (qualquer fase); lobby, votação, revelação, trouxa, placar, fim | **sim** |

Regras (em ordem): research.md §3. A trilha `fundo` não tem nenhum dado: não depende de tempo nem de
segredo (FR-013).

## Mistura (nova)

`cliente/src/mistura.ts`, constantes puras dos ganhos (research.md §1, §2, §7).

| Campo | Valor | Regra |
|---|---|---|
| `MESTRE` | 1,0 | antes 0,5 (no navegador entra dividido por `ALCANCE`, que a curva desfaz) |
| `EFEITOS` | 1,0 | `MESTRE × EFEITOS` = 2 × (0,5) de antes (FR-008) |
| `MUSICA` | 0,3 | `MESTRE × MUSICA` = 0,30, igual a antes (0,5 × 0,6) (FR-010) |
| `FUNDO` | 0,10 | RMS do fundo ≤ metade do RMS do chute calmo (SC-004); medido 0,39 |
| `ABAIXAR` | 0,5 | fator das músicas (tensão e fundo) enquanto um efeito toca (FR-005) |
| `TROCA_S` | 0,25 | constante de tempo da subida e descida do fundo (~1 s até o fim) (FR-004) |
| `JOELHO`, `TETO`, `ALCANCE`, `curvaLimitador` | 0,8; 0,95; 2; idêntico até o joelho, `tanh` acima, nunca passa do teto | FR-009 |

## Fundo (novo)

`cliente/src/fundo.ts`, a composição, como função pura (research.md §6).

- `PASSO_FUNDO_S`: duração de um passo (colcheia, ~0,24 s).
- `CICLO_FUNDO`: 128 passos (16 compassos, quatro frases A, A', B, A'').
- `notasDoFundo(passo: number): NotaFundo[]`, com `NotaFundo = { freq, duracao, volume, tipo }`.

Garantias testadas:

- `notasDoFundo(p)` = `notasDoFundo(p + CICLO_FUNDO)` (o ciclo fecha).
- No máximo 4 notas por passo; frequências entre ~40 Hz e ~2 kHz; volume de cada nota ≤ um teto.
- As quatro frases da melodia não são todas iguais (variação, FR-006).

## Estado do motor (muda)

`cliente/src/som.svelte.ts`, além do que já existe:

- `barramentoEfeitos`, `barramentoFundo` e `limitador`, criados ao destravar o áudio, junto com os
  barramentos atuais.
- `passoFundo`, `proximaFundo`: agendador próprio do fundo (como `passo` e `proxima` da tensão).
- `fundoAte`: até quando o agendador do fundo continua depois de a trilha deixar de ser `fundo`
  (para a descida ser ouvida, research.md §4).
