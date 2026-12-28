# Research: Duelo da bomba

Decisões técnicas da parte 3. A tecnologia é a mesma das partes anteriores
([research da parte 1](../001-partida-basica/research.md), [da parte 2](../002-entradas-e-saidas/research.md)):
TypeScript no Node, Socket.IO, Svelte 5, Vite, salas em memória. Nenhuma dependência nova.

## 1. Uma fase nova com etapas

- **Decisão:** a sala ganha a fase `duelo`, com o campo `duelo.etapa`: `abertura` → `pergunta` ⇄
  `acerto` → `explosao` → (`pergunta` de novo, se sobraram dois ou mais) → `vencedor`. Do `vencedor`,
  o anfitrião vai ao próximo duelo (`abertura`) ou ao pódio (`fim`).
- **Por quê:** o aparelho já escolhe a tela pela fase. Uma fase só, com etapas, deixa o duelo inteiro
  numa tela (a pergunta e a lista de chutes não piscam entre etapas) e não mexe nas fases da rodada.
- **Tempos das etapas (servidor):** abertura 5 s (`ABERTURA_DUELO_MS`), resposta depois do acerto
  2 s (`RESPOSTA_DUELO_MS`), explosão 3 s (`EXPLOSAO_DUELO_MS`). Usam o alarme da sala
  (`sala.alarme`), então a pausa da parte 2 os congela do mesmo jeito.
- **Descartado:** uma fase para cada etapa (repetiria os campos da foto em sete fases) e deixar o
  aparelho controlar as etapas (cada aparelho veria uma coisa, e o Princípio IV pede o servidor no
  comando).

## 2. Onde o duelo começa

- **Decisão:** todos os caminhos que hoje levam à fase `fim` passam por uma só função,
  `#terminarPartida`: avançar depois da última rodada (com ou sem chutes), regra dos 4 na última
  rodada e encerrar a partida parada. Ela monta a fila de duelos; com fila vazia, vai ao `fim` como
  antes.
- **Por quê:** um ponto só garante que nenhum caminho pula o duelo (FR-001, FR-004).

## 3. A bomba: relógio secreto que só queima quando pode

- **Decisão:** a bomba guarda `pavioMs` (o momento sorteado, de 40 000 a 75 000 ms), `queimadoMs` (o
  que já queimou) e, quando está queimando, `acesaDesde` e o cancelamento do alarme. Um só método,
  `#ajustarBomba`, decide se ela queima: **queima se, e só se,** a etapa é `pergunta`, a sala não está
  pausada e quem tem a bomba está conectado. Ao parar, soma o que queimou; ao acender, arma um alarme
  com `pavioMs − queimadoMs`. Ele é chamado depois de toda mudança de etapa, de presença e de pausa.
- **Por quê:** cumpre as três decisões da clarificação com uma regra só: a bomba para na resposta do
  acerto (a etapa não é `pergunta`), na pausa e com o dono sem sinal, e nunca explode com ele fora
  (SC-002a). Separada de `sala.alarme`, a bomba não briga com os alarmes das etapas.
- **Sorteio:** `pavioMs = 40 000 + aleatorio(35 001)`. O `aleatorio` é o mesmo do servidor
  (`randomInt` do `node:crypto`), injetável nos testes. Com um gerador criptográfico, nem o histórico
  de explosões ajuda a adivinhar a próxima.
- **Segredo:** `pavioMs` e `queimadoMs` nunca entram na foto, nem como "tempo restante". A foto só diz
  se a bomba está acesa ou parada (Princípio IV, FR-019, FR-026).
- **Chute contra a explosão:** o Node trata um evento por vez. O que chegar primeiro vale: um chute
  depois do alarme da explosão encontra a etapa `explosao` e é recusado.
- **Descartado:** um relógio no aparelho (revelaria o momento) e um tempo total por duelo em vez de
  uma bomba nova por explosão (a spec pede bomba nova a cada explosão).

## 4. Grupos de empate e posições finais

- **Decisão:** `gruposDeEmpate(classificacao)` (função pura em `regras.ts`) devolve os grupos com dois
  ou mais jogadores cuja posição comece no 1º, 2º ou 3º, do pior lugar para o melhor. O grupo que
  começa no lugar *p* com *n* pessoas disputa os lugares de *p* a *p + n − 1*.
- **Quem duela (FR-005):** os do grupo que estão na mesa no fim (conectados ou caídos há menos de
  15 s). Os demais ficam com os piores lugares do grupo, antes de qualquer explosão, na ordem de id.
  Se só sobrar um na mesa, ele fica com o melhor lugar, sem duelo. Se nenhum estiver na mesa, o grupo
  continua empatado (não há quem duele).
- **Resultado:** cada duelo grava `posicao` por id em `sala.desempate`. A classificação final usa os
  pontos e, entre empatados, esse desempate. A função `classificar` ganha o desempate opcional; os
  pontos não mudam (FR-022).
- **Descartado:** guardar a posição no jogador (misturaria o resultado com a presença) e mudar os
  pontos para desempatar (os pontos aparecem no pódio e ficariam errados).

## 5. Ordem, passagem e eliminação

- **Decisão:** no começo do duelo, a ordem é embaralhada com o `aleatorio` (Fisher-Yates). O primeiro
  da ordem começa com a bomba. No acerto, ela passa ao próximo da ordem que ainda está no duelo. Na
  explosão, quem a tinha sai com a pior posição em disputa, e a bomba nova começa com o próximo dele.
  Tudo isso em funções puras de `servidor/duelo.ts`.
- **Saída de duelista (FR-024):** um duelista sai do duelo quando fica `fora` (continuar sem, desistir
  de esperar, remoção). Ele fica com a pior posição em disputa. Se tinha a bomba, ela passa ao
  próximo, com pergunta nova e **o mesmo pavio** (o que já queimou continua contando). Se sobrou um,
  ele vence.
- **Quem não duela:** no duelo, quem não é duelista e cai ou sai vai direto a `fora` (como no `fim`),
  sem pausa (FR-025). A regra dos 4 não vale, porque `duelo` não está nas fases com rodada (`EM_JOGO`).

## 6. Perguntas do duelo

- **Decisão:** o banco do duelo é o banco da categoria filtrado por `!ano && Number.isInteger(certa)`.
  O sorteio reaproveita `sortearUma`, passando como "da partida" as perguntas da partida mais as já
  usadas nos duelos dela. Quando as candidatas acabam, `sortearUma` já volta às da partida; o duelo
  só evita repetir as do próprio duelo enquanto houver outra.
- **Por quê:** nenhum código novo de sorteio; o banco atual tem 209 perguntas que servem, contra no
  máximo 15 rodadas.

## 7. Acerto, dica e chute repetido

- **Decisão:** `acertouNoDuelo(chute, certa)` vale se `|chute − certa| ≤ 0,1 × certa`, com o mesmo
  arredondamento de 9 casas de `regras.ts`. Fora da margem, `dicaDoDuelo` devolve `"mais"` (a
  resposta é maior) ou `"menos"`. O chute é lido por `lerChute`, como na rodada.
- **Chute repetido:** o mesmo valor já chutado nesta pergunta é recusado com o erro novo
  `chuteRepetido`, e não entra na lista.
- **Lista:** o servidor guarda todos os chutes da pergunta atual, mas a foto leva só os 4 últimos,
  do mais recente ao mais antigo. A lista zera a cada pergunta.

## 8. Cenas no aparelho

- **Abertura:** componente que roda a animação por cerca de 5 s e pode ser pulado com um toque. Pular
  só esconde a cena no próprio aparelho; a tela mostra "Prepare-se..." até a etapa virar `pergunta`
  para todos ao mesmo tempo.
- **Explosão:** componente sem botão de pular, mostrado enquanto a etapa é `explosao` (3 s no
  servidor). Usa só CSS (sem imagens novas), seguindo o protótipo: clarão, tremor, onda de choque,
  estilhaços, "BUM!" e o boneco de quem perdeu chamuscado.
- **Movimento reduzido:** com `prefers-reduced-motion`, as cenas trocam tremor e arremesso por um
  aparecer simples.
- **Descartado:** biblioteca de animação (o CSS basta) e canvas (difícil de testar e de deixar
  acessível).
