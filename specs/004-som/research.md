# Research: Som

## §1 Como gerar o som

- **Decision**: Web Audio API direto (`AudioContext`, osciladores e ganhos), num motor pequeno em
  `cliente/src/som.svelte.ts`. Cada nota é um oscilador curto com envelope (ataque e queda), como no
  protótipo. Efeitos são sequências curtas de notas e ruído (o "BUM" usa ruído filtrado gerado em
  memória, mais grave e longo).
- **Rationale**: decisão do usuário (sem arquivos), carrega na hora, sem licença, combina com o visual
  de desenho animado. O protótipo já provou o som no Safari e no Chrome.
- **Alternatives considered**: arquivos gratuitos (recusado pelo usuário: peso e licença); biblioteca
  de síntese (Tone.js etc.): dependência grande para poucas notas (Princípio VII).

## §2 Destravar o som no primeiro toque

- **Decision**: o `AudioContext` é criado e retomado (`resume`) dentro de ouvintes de `pointerup`,
  `touchend`, `click` e `keydown` registrados na fase de captura no `document`, que ficam sempre
  ativos (o iPhone pode suspender o áudio ao trocar de app). Enquanto o contexto não está rodando,
  efeitos pedidos são descartados (não tocam atrasados, spec: edge cases) e a música só começa quando
  ele roda, já na situação atual.
- **Rationale**: regra dos navegadores (autoplay); no iPhone o toque só vale quando termina.
- **Alternatives considered**: tela "toque para ligar o som" (atrito a mais, Princípio II); tocar
  efeitos atrasados (confunde, entrega cena antiga).

## §3 Som com o iPhone no modo silencioso

- **Decision**: ao destravar, (a) se existir `navigator.audioSession`, usar `type = "playback"`;
  (b) também tocar em laço um elemento `<audio>` com um WAV de silêncio gerado em memória (data URI,
  alguns bytes, não é arquivo baixado), o que faz o Safari tratar a página como reprodução de mídia e
  ignorar a chave do silencioso também em versões sem `audioSession`. O `<audio>` para quando o som é
  desligado.
- **Rationale**: a constituição exige som no modo silencioso; o Web Audio sozinho segue a chave do
  silencioso no iPhone.
- **Alternatives considered**: só `audioSession` (não existe em todas as versões em uso); avisar para
  tirar do silencioso (não atende à constituição).
- **Verificação**: só no playtest com iPhone real (SC-005); o Chrome headless não reproduz a chave.

## §4 Agendamento da música sem acumular atraso

- **Decision**: a música é agendada pelo relógio do áudio (`currentTime`), com uma janela curta à
  frente (~150 ms), verificada por um temporizador a cada ~50 ms. Se a página volta de segundo plano
  com o relógio muito à frente da próxima batida, a próxima batida recomeça de "agora" (nada é tocado
  para recuperar). Ao ficar oculta (`visibilitychange`), o contexto é suspenso; ao voltar, é retomado.
- **Rationale**: FR-009 (sem sons atrasados empilhados) e ritmo estável mesmo com a tela ocupada.
- **Alternatives considered**: `setTimeout` por batida como no protótipo (deriva e, em segundo plano,
  dispara tudo de uma vez ao voltar).

## §5 Curva de tensão do chute

- **Decision**: `tensaoDoChute(restanteMs)` em `trilha.ts`, pura. Tensão t = 1 − restante/30 s (0 a
  1). Intervalo entre batidas de ~520 ms (t = 0) a ~180 ms (t = 1); tom sobe em degraus de semitom
  até +8 semitons; volume sobe um pouco; tique-taque com ≤ 10 s; alarme curto com ≤ 5 s (como no
  protótipo). O tempo restante é o mesmo que o cronômetro mostra: `restanteMs` da foto menos o tempo
  desde que a foto chegou, congelado quando há `encerramento` ou pausa (igual a `Chute.svelte`).
- **Rationale**: FR-011/FR-012; reaproveita o que o aparelho já sabe; testável.
- **Alternatives considered**: tensão por número de chutes enviados (não existe no aparelho de todos e
  não acompanha o cronômetro).

## §6 Música do duelo sem entregar a explosão

- **Decision**: a trilha do duelo é `{ musica: "duelo" }`, sem campo de tempo. O motor toca um laço
  fixo (andamento, tom e volume constantes) com tique-taque. Ela toca se, e só se, fase `duelo`,
  etapa `pergunta`, `bombaParada` falso, sem pausa e aparelho conectado.
- **Rationale**: FR-015, FR-016, FR-019, SC-003: sem entrada de tempo, a música não tem como mudar
  perto da explosão; o "BUM" chega com a foto da etapa `explosao`, que é o primeiro sinal.
- **Alternatives considered**: tensão aleatória (recusada pelo usuário); música crescendo com o tempo
  aceso (entregaria a faixa de 40 a 75 s).

## §7 Onde disparar cada efeito

- **Decision**: abertura e cena do trouxa tocam no `onMount` do componente da cena e cortam no
  `onDestroy` (pular desmonta a cena: FR-014, FR-020). O "BUM" toca no `onMount` da explosão e não é
  cortado ao desmontar (a cena não é pulável e o som já terminou). O acerto toca em `Duelo.svelte`
  quando chega uma foto com etapa `acerto` para uma pergunta nova (chave pelo texto da pergunta), para
  não repetir a cada foto. Quem recarrega com a cena já vista não monta a cena, logo não ouve.
- **Rationale**: o tempo de vida do efeito é o da cena; nenhuma lógica nova de "já tocou".
- **Alternatives considered**: disparar efeitos pela trilha central (teria que reproduzir as regras de
  "pulou" de cada cena).

## §8 Preferência de som

- **Decision**: `localStorage["quem-e-o-trouxa:som"] = "desligado"` quando desligado; ausente = ligado.
  Lida uma vez ao abrir; o botão grava. Leitura protegida (navegação privada sem storage = ligado,
  sem erro).
- **Rationale**: FR-002, FR-006; não é dado pessoal (Princípio II).
- **Alternatives considered**: guardar no servidor (desnecessário e cruzaria aparelhos).

## §9 Volume e mistura

- **Decision**: um ganho mestre com volume moderado; música com ganho menor que os efeitos; quando um
  efeito toca, a música abaixa ~50% durante o efeito. Nunca duas músicas: trocar de trilha para a
  anterior antes de começar a nova.
- **Rationale**: FR-008, SC-007; sem controle de volume (premissa da spec).

## §10 Como testar no navegador

- **Decision**: os scripts de navegador (puppeteer-core com o Chrome instalado, no scratchpad) injetam
  antes da página um envoltório do `AudioContext` que registra cada nota e efeito (tipo, frequência,
  instante). Assim dá para conferir: música começa no chute e para no fim; tensão sobe; duelo com
  andamento constante; efeitos nas cenas; botão desliga tudo e a preferência sobrevive ao recarregar.
- **Rationale**: valida sem mexer no código de produção (nada de ganchos de teste no app).
