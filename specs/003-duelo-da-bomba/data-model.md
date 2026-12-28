# Data Model: Duelo da bomba

Amplia o modelo das partes anteriores ([parte 1](../001-partida-basica/data-model.md),
[parte 2](../002-entradas-e-saidas/data-model.md)). Tudo continua em memória, no servidor.

## Constantes novas

| Nome | Valor | Uso |
|---|---|---|
| `PAVIO_MIN_MS` | 40 000 | menor tempo aceso de uma bomba (FR-011) |
| `PAVIO_MAX_MS` | 75 000 | maior tempo aceso de uma bomba (FR-011) |
| `ABERTURA_DUELO_MS` | 5 000 | duração da etapa de abertura (FR-017) |
| `RESPOSTA_DUELO_MS` | 2 000 | resposta certa na tela depois do acerto, bomba parada (FR-010) |
| `EXPLOSAO_DUELO_MS` | 3 000 | duração da cena de explosão (FR-020) |
| `MARGEM_DUELO` | 0,1 | margem de acerto, 10% da resposta (FR-009) |
| `CHUTES_VISIVEIS_DUELO` | 4 | chutes da pergunta atual que vão na foto (FR-018) |

## Sala (campos novos)

| Campo | Tipo | Regra |
|---|---|---|
| `fase` | ganha `"duelo"` | entre a última rodada e o `fim` |
| `filaDuelos` | `GrupoEmpate[]` | grupos que ainda faltam, do pior lugar para o melhor |
| `duelo` | `Duelo \| null` | o duelo em andamento; `null` fora da fase `duelo` |
| `desempate` | `Map<id, posicao>` | posição final de quem passou por um duelo (ou ficou com um lugar sem duelar) |
| `perguntasDosDuelos` | `Set<id da pergunta>` | já usadas nos duelos desta partida (FR-016) |

`jogarDeNovo` zera `filaDuelos`, `duelo`, `desempate` e `perguntasDosDuelos`.

## GrupoEmpate

| Campo | Tipo | Regra |
|---|---|---|
| `lugar` | 1, 2 ou 3 | melhor lugar do grupo, é o "lugar em disputa" (FR-001) |
| `ids` | `number[]` | os empatados, dois ou mais |

Disputa os lugares de `lugar` a `lugar + ids.length − 1`. Grupos que começam no 4º ou abaixo não
entram na fila (FR-002).

## Duelo

| Campo | Tipo | Regra |
|---|---|---|
| `lugar` | number | igual ao do grupo |
| `ordem` | `number[]` | duelistas sorteados no começo; não muda (FR-006) |
| `vivos` | `number[]` | quem ainda está no duelo, na ordem |
| `eliminados` | `{ id, posicao, motivo: "explodiu" \| "saiu" }[]` | na ordem em que saíram |
| `comBomba` | `number \| null` | id de quem segura a bomba; `null` na abertura e no vencedor |
| `etapa` | `"abertura" \| "pergunta" \| "acerto" \| "explosao" \| "vencedor"` | ver estados |
| `pergunta` | `Pergunta \| null` | a pergunta atual, com a resposta (só no servidor) |
| `chutes` | `ChuteDuelo[]` | da pergunta atual, do mais antigo para o mais recente |
| `bomba` | `Bomba \| null` | a bomba acesa deste duelo |
| `usadas` | `Set<id da pergunta>` | perguntas deste duelo |
| `explodiu` | `number \| null` | quem explodiu por último (para a cena e para a tela de vencedor) |

**Pior posição em disputa:** `lugar + vivos.length − 1`, contada antes de tirar a pessoa dos vivos.

## Bomba (só no servidor)

| Campo | Tipo | Regra |
|---|---|---|
| `pavioMs` | number | sorteado entre `PAVIO_MIN_MS` e `PAVIO_MAX_MS` ao acender (FR-011) |
| `queimadoMs` | number | tempo aceso já gasto, sem pausas, respostas e quedas do dono |
| `acesaDesde` | `number \| null` | hora em que voltou a queimar; `null` quando parada |
| `cancelar` | `(() => void) \| null` | cancela o alarme da explosão |

**Queima se, e só se:** `etapa === "pergunta"` e `sala.pausa === null` e o jogador `comBomba` está
`conectado`. Nada disso entra na foto além de "acesa" ou "parada" (Princípio IV).

## ChuteDuelo

| Campo | Tipo | Regra |
|---|---|---|
| `valor` | number | lido por `lerChute`; o mesmo valor não se repete na pergunta |
| `dica` | `"mais" \| "menos" \| "acertou"` | "mais": a resposta é maior que o chute |

## Regras de cálculo novas (compartilhado/regras.ts)

- `gruposDeEmpate(classificacao)`: grupos com 2 ou mais na mesma posição, posição ≤ 3, do pior para
  o melhor lugar.
- `acertouNoDuelo(chute, certa)`: `|chute − certa| ≤ MARGEM_DUELO × certa`, arredondado a 9 casas.
- `dicaDoDuelo(chute, certa)`: `"mais"` se `certa > chute`, senão `"menos"` (só quando não acertou).
- `classificar(jogadores, desempate?)`: posição = 1 + quantos têm mais pontos; entre empatados, quem
  tem desempate fica na posição dele. Os pontos não mudam.

## Funções puras do duelo (servidor/duelo.ts)

- `montarFila(classificacao)`: os grupos de empate, como `GrupoEmpate`.
- `prepararGrupo(grupo, naMesa)`: separa quem duela de quem fica com os piores lugares sem duelar
  (FR-005). Com um só na mesa, ele fica com o melhor lugar; com nenhum, o grupo fica empatado.
- `embaralhar(ids, aleatorio)`: Fisher-Yates com o sorteador da sala.
- `proximoDaOrdem(duelo, id)`: o próximo vivo depois de `id`, dando a volta.
- `eliminar(duelo, id, motivo)`: grava a pior posição em disputa e tira de `vivos`.

## Estados do duelo

```text
           (fim da última rodada, regra dos 4 na última, encerrar partida parada)
                                  │
                         filaDuelos vazia? ── sim ──► fim
                                  │ não
                                  ▼
 ┌──────────────► abertura (5 s) ──► pergunta ◄──────────────┐
 │                                   │   │                    │
 │                         acerto ◄──┘   └──► explosao (3 s) ─┤ sobram 2+ (bomba nova)
 │                         (2 s, bomba parada)   │            │
 │                              └── pergunta nova┘            │
 │                                               sobra 1      │
 │                                                 ▼          │
 └── próximo grupo ◄── anfitrião avança ◄── vencedor          │
                         (fila vazia: fim)                    │
   duelista sai e não é esperado: eliminado; sobra 1 → vencedor; tinha a bomba → pergunta nova ─┘
```

- Na abertura a bomba ainda não existe; ela acende quando a etapa vira `pergunta` pela primeira vez.
- A pausa da parte 2 congela os alarmes das etapas (`sala.alarme`) e para a bomba.
- Quem não duela e sai ou cai durante a fase `duelo` vai a `fora` sem pausa (FR-025).

## Validação dos pedidos novos

| Pedido | Recusado quando | Erro |
|---|---|---|
| `chutarDuelo` | fora da fase `duelo` ou da etapa `pergunta` | `foraDeFase` |
| | sala pausada | `pausado` |
| | quem pediu não está com a bomba | `soComBomba` |
| | texto não é número | `chuteInvalido` / `chuteComMilhar` |
| | mesmo valor já chutado nesta pergunta | `chuteRepetido` |
| `avancar` `{ de: "duelo" }` | não é o anfitrião, ou a etapa não é `vencedor` | `soAnfitriao` / `foraDeFase` |
