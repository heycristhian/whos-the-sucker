# Research: Som mais cheio

Base: o motor de som da parte 4 (`cliente/src/som.svelte.ts`, `cliente/src/trilha.ts`,
specs/004-som/research.md). Nada aqui muda o servidor nem as mensagens.

## §1 Mistura: efeitos no dobro, músicas iguais

- **Decision**: separar os efeitos num barramento próprio. Hoje o caminho é
  `efeito → mestre (0,5)` e `música → barramento da música (0,6) → mestre (0,5)`, ou seja, efeitos
  em 0,5 e música em 0,30. Passa a ser `mestre = 1,0`, `efeitos = 1,0` (o dobro de 0,5) e
  `música = 0,3` (o mesmo 0,30 de hoje). Os números ficam num módulo puro (`cliente/src/mistura.ts`)
  para o teste conferir as contas: efeito = 2 × antes, música = antes, fundo ≤ metade da música.
- **Rationale**: FR-008 e FR-010 dizem exatamente isso; mexer só nos ganhos dos barramentos não
  muda o desenho de nenhum efeito nem das músicas do chute e do duelo.
- **Alternatives considered**: multiplicar o volume dentro de cada efeito (mais lugares para errar,
  e o teste não teria uma conta só); subir o mestre e baixar todas as notas das músicas (mexe em
  código que já foi aprovado no playtest).

## §2 Sem distorção: limitador por curva no fim da cadeia

- **Decision**: um `WaveShaperNode` com uma curva fixa (`curvaLimitador` em `mistura.ts`): até 0,8
  o som passa idêntico; acima, arredonda com `tanh` e nunca chega a 1,0. Como o navegador só aceita
  entrada de −1 a 1 na curva (e corta em seco o que passar), o mestre divide a entrada por
  `ALCANCE` = 2 e a curva desfaz a divisão: de −2 a 2 nada é cortado. `oversample = "4x"` para o
  arredondamento não gerar chiado.
- **Rationale**: FR-009. Dobrar os efeitos leva a soma do BUM a ~1,2 antes do limitador.
- **Mudança durante a implementação**: o plano previa um `DynamicsCompressorNode`. Medido no
  Chrome, ele (a) aplica um ganho de compensação automático que deixou as músicas 14% mais altas
  (contra FR-010) e (b) deixou passar pico de 1,003. A curva não tem ganho escondido, é pura e
  testável no Vitest, e medida deu músicas com razão 1,00 e 0,99 e nenhum pico acima de 0,993.
- **Medida (T006)**: média do volume (RMS) depois ÷ antes: abertura 2,00; acerto 1,98; BUM 2,00;
  trouxa 2,01; chute 1,00; duelo 0,99. O BUM tinha pico 0,60 antes (não 0,95, como estimado aqui
  antes de medir), então também dobrou.
- **Alternatives considered**: compressor (acima); abaixar o BUM e subir os outros (muda o efeito
  mais marcante); deixar estourar (FR-009 proíbe).

## §3 Onde toca o fundo

- **Decision**: `trilhaDaFoto` ganha a trilha `fundo`. Regras em ordem: sem foto ou sem conexão,
  nada (como hoje); sala pausada, `fundo`; chute com o tempo correndo, `chute`; chute encerrado,
  nada (os poucos segundos até a votação); duelo com a bomba acesa, `duelo`; resto do duelo
  (abertura, bomba parada, acerto, explosão, vencedor), nada; lobby, votação, revelação, cena do
  trouxa (fase `trouxa`), placar e fim, `fundo`.
- **Rationale**: FR-001 e FR-002. A tela inicial e a de sala encerrada não têm foto, então ficam em
  silêncio sem regra nova. A pausa vem antes das fases porque a pausa pode cair no chute e no duelo
  (spec: edge cases). Sem conexão continua sem nada: é a regra de hoje e a spec permite.
- **Alternatives considered**: fundo no chute encerrado (emenda com o fim da música do chute e soa
  como corte); fundo também no vencedor do duelo (spec diz "não no duelo").

## §4 Troca suave entre o fundo e as músicas de tensão

- **Decision**: o fundo tem barramento e agendador próprios, separados da música de tensão. Quando a
  trilha vira `fundo`, o ganho do barramento do fundo sobe de 0 ao volume dele com
  `setTargetAtTime` (constante de 0,25 s, cerca de 1 s até o volume cheio). Quando a trilha deixa de
  ser `fundo`, o ganho desce a 0 do mesmo jeito, e o agendador do fundo continua agendando notas por
  mais 1 s (para a descida ser ouvida) e então para. A música de tensão começa na hora, como hoje;
  ela começa calma (volume baixo no início do chute), então a sobreposição de 1 s não soa como duas
  músicas cheias.
- **Rationale**: FR-004 e SC-002 ("sem corte seco", "em até 1 s", "nunca duas cheias").
- **Alternatives considered**: um barramento só com a troca de música dentro dele (não dá para a
  música velha descer enquanto a nova sobe); esperar o fundo sumir para começar o chute (atrasa a
  tensão, que é o principal da rodada).

## §5 Abaixar o fundo durante um efeito

- **Decision**: reaproveitar o `abaixadaAte` de hoje: enquanto um efeito toca, o alvo do barramento
  do fundo (e o da música de tensão, como já é) fica na metade.
- **Rationale**: FR-005; mesma regra que já existe para a música (specs/004-som/research.md §9).

## §6 A música de fundo

- **Decision**: uma composição gerada por regra, num módulo puro (`cliente/src/fundo.ts`), no clima
  de programa de auditório: tom maior (fá maior), andamento animado (~126 batidas por minuto, passos
  de colcheia de ~0,24 s), baixo "pum-pá" (tônica no tempo 1, quinta no 3), acordes curtos no
  contratempo (onda quadrada bem baixa, lembrando metais) e uma melodia em onda triangular. O ciclo
  tem 16 compassos (128 passos, cerca de 30 s) em quatro frases (A, A', B, A''), com melodias
  diferentes, antes de repetir. Sem bateria de ruído (criar ruído a cada batida custaria mais e não é
  preciso para o clima).
- **Rationale**: FR-006 ("variação suficiente para não repetir um trecho curto o tempo todo").
  Ciclo de 30 s com quatro frases evita o "loop de 2 compassos" cansativo, sem virar uma composição
  longa. Função pura: o teste confere o ciclo, a faixa de notas, o volume máximo e quantas notas por
  passo (custo no celular).
- **Alternatives considered**: vários temas por tela (o dono escolheu um clima só); arquivo de áudio
  (FR-012 proíbe); notas aleatórias (soaria sem rumo e é difícil de testar).

## §7 Volume do fundo

- **Decision**: o volume das notas do fundo e o ganho do barramento dele são escolhidos para que a
  média do volume (RMS) do fundo fique no máximo na metade da média da música do chute no começo da
  rodada (o trecho mais calmo do chute). O valor final é medido no navegador (§8) e ajustado de
  ouvido no playtest.
- **Rationale**: SC-004 e FR-003 ("mais baixo que as outras").
- **Medida (T014)**: com `FUNDO` = 0,12 deu 0,46 do chute (perto do limite, e as medidas variam
  alguns por cento); ficou `FUNDO` = 0,10, que deu 0,39 em duas medidas seguidas. Efeito por cima
  de música (trouxa com fundo, acerto e BUM com o duelo): maior pico 0,95. O teto da curva do
  limitador foi para 0,95 porque o arredondamento do navegador (oversample) passou um fio de 1,0
  (1,007) com o teto em 1.

## §8 Como validar no navegador

- **Decision**: o script de navegador da parte 4 (`navegador/som.mjs`, no scratchpad) ganha um
  medidor: o envoltório do `AudioContext` liga um `AnalyserNode` na saída e anota o pico e a média
  (RMS) em janelas de 100 ms. Com isso: (a) cada efeito é medido na versão de hoje (`main`) e na
  nova, e a razão é conferida (SC-003); (b) a razão fundo ÷ chute é conferida (SC-004); (c) nenhum
  pico passa de 1,0 (FR-009); (d) as trocas fundo ↔ chute mostram o fundo descendo em até 1 s
  (SC-002); (e) um lobby de 10 minutos não acumula atraso (SC-005).
- **Rationale**: mede sem mexer no código de produção, como na parte 4.
- **Verificação de ouvido e do iPhone**: só no playtest (SC-007; o modo silencioso não existe no
  Chrome headless).
