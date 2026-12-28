# Contrato de mensagens: Duelo da bomba

Amplia os contratos das partes anteriores ([parte 1](../../001-partida-basica/contracts/mensagens.md),
[parte 2](../../002-entradas-e-saidas/contracts/mensagens.md)). Os tipos ficam em
`compartilhado/mensagens.ts`.

## Fase

`Fase` ganha `"duelo"`, entre a última rodada e `"fim"`.

## Pedidos novos e alterados

| Pedido | Dados | Resposta | Quem |
|---|---|---|---|
| `chutarDuelo` | `{ texto: string }` | `{ ok: true }` ou erro | só quem está com a bomba |
| `avancar` | `{ de: "duelo" }` (novo valor) | `{ ok: true }` ou erro | só o anfitrião, na etapa `vencedor` |

`avancar { de: "duelo" }` leva ao próximo duelo da fila ou, se a fila acabou, ao `fim`. Um segundo
toque chega com `de: "duelo"` numa fase que já mudou e é recusado, como nas outras fases.

## Erros novos

| Código | Texto |
|---|---|
| `soComBomba` | "Só quem está com a bomba pode chutar." |
| `chuteRepetido` | "Esse número já foi chutado nesta pergunta." |

## Foto do duelo

```ts
type EtapaDuelo = "abertura" | "pergunta" | "acerto" | "explosao" | "vencedor";
type DicaDuelo = "mais" | "menos" | "acertou";

interface FotoDuelo extends FotoBase {
  fase: "duelo";
  etapa: EtapaDuelo;
  lugar: number;                 // lugar em disputa (o melhor do grupo)
  ultimoDuelo: boolean;          // depois deste vem o pódio (texto do botão do anfitrião)
  duelistas: number[];           // ordem sorteada, todos os do duelo
  vivos: number[];               // quem ainda está no duelo
  eliminados: { id: number; posicao: number; motivo: "explodiu" | "saiu" }[];
  comBomba: number | null;       // null na abertura e no vencedor
  bombaParada: boolean;          // dono sem sinal: a bomba espera por ele
  pergunta: PerguntaVisivel | null;  // null na abertura e no vencedor
  chutes: { valor: number; dica: DicaDuelo }[];  // até 4, do mais recente ao mais antigo
  respostaCerta: number | null;  // só na etapa "acerto"
  explodiu: number | null;       // nas etapas "explosao" e "vencedor", quem explodiu por último
  vencedor: number | null;       // só na etapa "vencedor"
}
```

`Foto` ganha `FotoDuelo` na união. `FotoFim` não muda de forma: `podio` e `demais` já vêm na ordem do
desempate, sem empate nos lugares disputados.

## O que nunca sai antes da hora (amplia a lista das partes anteriores)

- **O momento da explosão:** nem `pavioMs`, nem o tempo queimado, nem tempo restante, em nenhuma
  etapa, nem depois da explosão. A foto só tem `bombaParada`.
- **A resposta certa da pergunta atual:** só em `respostaCerta`, na etapa `acerto`, quando ela já foi
  acertada. Na etapa `pergunta`, a foto tem só `texto`, `unidade` e `ano`.
- **A pergunta seguinte:** só entra na foto quando a etapa vira `pergunta`.
- **Tokens:** como sempre, nunca.

## Quando a sala recebe foto nova

Cada mudança abaixo transmite a foto a todos os aparelhos (SC-004):

- etapa nova (abertura, pergunta, acerto, explosão, vencedor);
- chute recebido (com a dica);
- bomba passa ou para/volta a queimar (dono caiu ou voltou);
- mudança de presença e de pausa, como na parte 2.

A explosão não manda aviso antes: a foto com `etapa: "explosao"` é a primeira notícia.
