# Feature Specification: Partida básica

**Feature Branch**: `001-partida-basica`

**Created**: 2026-11-30

**Status**: Draft

**Input**: User description: "Partida básica do 'Quem é o trouxa?': do início ao fim de uma partida,
sem o Duelo da bomba, sem som e sem os casos de queda de sinal, saída, remoção e entrada tardia.
Regras completas no REGRAS.md; protótipo em /prototipo como referência de telas e comportamento."

## Clarifications

### Session 2026-11-30

- Q: Quantas salas jogando ao mesmo tempo o jogo deve aguentar nesta primeira versão? → A: Uso
  entre amigos: até cerca de 10 salas ao mesmo tempo (até ~160 pessoas).
- Q: Por quanto tempo uma sala continua existindo? → A: A sala some depois de 1 hora sem
  atividade; o código pode ser reutilizado depois.
- Q: No "jogar de novo", podem aparecer perguntas da partida anterior? → A: Na mesma sala, evita
  perguntas já usadas; quando as do banco acabam, recomeça o baralho.
- Q: Depois de confirmar o chute ou o voto, o jogador pode trocar? → A: Não: confirmou, está
  valendo (chute e voto).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Jogar uma rodada completa (Priority: P1)

Um grupo de 4 a 16 amigos, cada um com seu celular, entra numa sala criada pelo anfitrião. Todos
recebem a mesma pergunta numérica, chutam em segredo dentro de 30 segundos, votam em quem acham
que deu o pior chute, veem a revelação com a resposta certa e o trouxa, e conferem os pontos.

**Why this priority**: é o coração do jogo. Sem uma rodada completa funcionando não há jogo, e é
ela que mostra se a experiência é divertida.

**Independent Test**: com 4 aparelhos numa sala, jogar uma partida de 3 rodadas e conferir, em cada
rodada, que pergunta, chutes, votação, revelação, cena do trouxa e placar seguem as regras e
aparecem para todos.

**Acceptance Scenarios**:

1. **Given** uma sala criada com 4 jogadores no lobby, **When** o anfitrião começa a partida,
   **Then** todos recebem a mesma pergunta, com unidade, e o cronômetro de 30 segundos começa.
2. **Given** a fase de chute em andamento, **When** um jogador envia o chute, **Then** o boneco dele
   fica verde na mesa de todos, sem revelar o valor.
3. **Given** a fase de chute, **When** faltam 10 segundos e um jogador ainda não chutou, **Then** o
   boneco dele aparece suando; **When** o tempo acaba, **Then** fica vermelho.
4. **Given** a fase de chute, **When** todos chutam antes do tempo, **Then** a contagem para na hora,
   aparece o aviso "Hora de votar" por cerca de 2,5 s e a votação começa.
5. **Given** a fase de chute, **When** o anfitrião tenta encerrá-la antes, **Then** não há opção para
   isso.
6. **Given** a votação aberta, **When** um jogador vê a tela, **Then** vê "Quem é o trouxa?" no topo,
   os chutes sem nomes do menor para o maior, o aviso de que a ordem não tem relação com a dos
   jogadores, e a lista dos outros jogadores sob "De quem é o pior chute?", sem a opção de votar em
   si mesmo.
7. **Given** a votação aberta, **When** um jogador vota, **Then** todos veem que ele já votou, mas
   ninguém vê em quem.
8. **Given** a votação aberta, **When** todos votam ou o anfitrião encerra, **Then** começa a
   revelação.
9. **Given** a revelação, **When** ela começa, **Then** aparecem primeiro os votos e depois a resposta
   certa; o trouxa só aparece quando o anfitrião toca no botão.
10. **Given** o anfitrião revelou o trouxa, **When** a cena começa, **Then** todos os aparelhos mostram
    a cena (cerca de 4,5 s, pulável com um toque) e depois os bonecos de quem votou no trouxa.
11. **Given** a cena terminou numa rodada que não é a última, **When** o anfitrião avança, **Then** o
    placar mostra os pontos de cada um com o motivo, e o anfitrião passa para a próxima rodada.

---

### User Story 2 - Criar a sala e reunir a galera (Priority: P1)

O anfitrião cria a sala, escolhe categoria, número de rodadas e critério de distância, decide se
joga ou só assiste e compartilha o código ou o link. Cada amigo entra só com apelido e boneco.

**Why this priority**: sem sala não há partida. Divide a prioridade P1 com a rodada porque as duas
são necessárias para o mínimo jogável.

**Independent Test**: criar uma sala, entrar com 4 aparelhos (2 pelo código, 2 pelo link) e conferir
que o lobby de todos mostra os 4 e que a partida só pode começar a partir de 4 jogadores.

**Acceptance Scenarios**:

1. **Given** a tela de criação, **When** o anfitrião abre as opções, **Then** vê a categoria
   "Conhecimentos gerais", rodadas 3, 5 (marcada), 10 ou 15, critério diferença (marcado) ou
   proporção, com explicação e exemplos de cada um, e a escolha entre jogar e "Só assistir", com o
   aviso de que quem for espelhar na TV deve escolher "Só assistir".
2. **Given** a sala criada, **When** o anfitrião compartilha, **Then** há um código de 4 letras e um
   link que já leva o código.
3. **Given** um convidado que abre o link, **When** a tela carrega, **Then** ele só escolhe apelido e
   boneco, sem digitar o código.
4. **Given** um convidado entrando, **When** digita um apelido com mais de 8 letras ou já usado na
   sala, **Then** recebe uma mensagem clara e não entra até corrigir.
5. **Given** o lobby, **When** alguém entra, **Then** todos os aparelhos passam a mostrá-lo.
6. **Given** o lobby com menos de 4 jogadores, **Then** o anfitrião não consegue começar; com 16
   jogadores, ninguém mais entra.
7. **Given** o anfitrião escolheu "Só assistir", **Then** ele não conta no limite de 4 a 16.

---

### User Story 3 - Pontuação justa (Priority: P1)

Ao fim de cada rodada, os pontos seguem as regras: proximidade, acerto exato, voto certo e empates.

**Why this priority**: pontuação errada gera briga na mesa e tira a graça. É também onde a
constituição exige testes automatizados.

**Independent Test**: dados conjuntos de chutes, votos, resposta certa e critério, conferir o trouxa
e os pontos de cada jogador, sem precisar das telas.

**Acceptance Scenarios**:

1. **Given** resposta 120, critério diferença e chutes 100, 150 e 900, **Then** o trouxa é quem chutou
   900, quem chutou 100 ganha 3 pontos, quem chutou 150 ganha 2 e quem chutou 900 ganha 1.
2. **Given** resposta 100, critério proporção e chutes 50 e 180, **Then** o trouxa é quem chutou 50
   (está 2 vezes longe, contra 1,8 vezes).
3. **Given** uma pergunta de ano e o critério proporção, **Then** a distância é calculada por
   diferença.
4. **Given** dois jogadores empatados como mais próximos, **Then** cada um ganha 3 pontos e o
   seguinte ganha 1 (posição de 3º).
5. **Given** um chute igual à resposta certa, **Then** o jogador ganha +1 além dos pontos de
   proximidade.
6. **Given** dois jogadores empatados como mais distantes, **Then** os dois são trouxas e quem votou
   em qualquer um deles ganha +1.
7. **Given** um jogador que não chutou, **Then** ele não ganha pontos pela resposta, não pode ser o
   trouxa e ainda pode votar e ganhar +1 por voto certo.
8. **Given** o trouxa entre os três mais próximos (ex.: só 3 jogadores chutaram), **Then** ele recebe
   os pontos de proximidade normalmente e nunca perde pontos.

---

### User Story 4 - Fim da partida com pódio e prêmios (Priority: P2)

Depois da última rodada, sem mostrar o placar, o jogo vai direto para o pódio, revelado do 3º ao 1º,
seguido dos prêmios da noite e da opção de jogar de novo.

**Why this priority**: fecha a partida com clima de festa, mas o jogo já é jogável sem ele.

**Independent Test**: jogar uma partida de 3 rodadas até o fim e conferir a ordem de revelação, as
posições, os empates, os prêmios e o botão de jogar de novo.

**Acceptance Scenarios**:

1. **Given** a última rodada terminou a cena do trouxa, **When** o anfitrião avança, **Then** o placar
   não aparece e o pódio começa.
2. **Given** o pódio, **Then** aparecem o 3º, o 2º e o 1º, nessa ordem, com medalhas de bronze, prata
   e ouro e coroa no campeão; os demais ficam em lista abaixo.
3. **Given** dois jogadores empatados em pontos dentro do pódio, **Then** os dois dividem a mesma
   posição.
4. **Given** o pódio exibido, **Then** aparecem os prêmios "Maior trouxa da noite" (quem foi trouxa
   mais vezes) e "Detector de trouxas" (quem mais acertou votos).
5. **Given** o fim da partida, **When** o anfitrião escolhe jogar de novo, **Then** todos voltam ao
   lobby da mesma sala, com os pontos zerados.

---

### User Story 5 - Assistir e comandar pela TV (Priority: P3)

O anfitrião que escolheu "Só assistir" espelha o celular numa TV. A tela dele mostra a mesa e os
botões de controle, com letras grandes, sem entregar segredos.

**Why this priority**: melhora muito a experiência presencial, mas a partida funciona sem
espectador.

**Independent Test**: criar a sala como "Só assistir", jogar uma rodada com 4 jogadores e conferir a
tela do espectador em pé e deitada, em cada fase.

**Acceptance Scenarios**:

1. **Given** o anfitrião espectador, **Then** sua tela tem letras grandes, funciona em pé e deitada,
   mostra a mesa e os botões de controle do anfitrião, e não tem campo de chute nem de voto.
2. **Given** a fase de chute, **Then** a tela do espectador não mostra nenhum chute.
3. **Given** a votação, **Then** mostra os chutes sem nomes e quem falta votar.
4. **Given** qualquer fase antes da revelação, **Then** a resposta certa não aparece.

---

### Edge Cases

- **Ninguém chutou a tempo:** não há trouxa na rodada. A votação acontece normalmente, ninguém ganha
  ponto por voto, a revelação mostra a resposta certa e avisa que ninguém chutou. Não há botão de
  revelar o trouxa nem cena: o anfitrião avança direto para o placar (na última rodada, para o
  pódio).
- **Só um jogador chutou:** ele é ao mesmo tempo o mais próximo (3 pontos) e o trouxa.
- **Todos chutaram o mesmo valor:** todos empatam como mais próximos e como mais distantes: cada um
  ganha 3 pontos e todos são trouxas.
- **Anfitrião encerra a votação com votos faltando:** quem não votou não ganha ponto por voto.
- **Voto em quem não chutou:** é permitido, mas nunca acerta, porque essa pessoa não pode ser trouxa.
- **Chute inválido:** texto não numérico é recusado com uma mensagem que explica o formato; vírgula é
  aceita como separador decimal; ponto de milhar não é aceito. Ponto seguido de exatamente 3 dígitos
  é tratado como milhar e recusado ("1.500" e "2.725"); para 3 casas decimais usa-se vírgula.
- **Chute zero ou negativo no critério proporção:** conta como o mais distante possível.
- **Código de sala inexistente:** a pessoa vê uma mensagem clara e pode tentar outro código.
- **Sala cheia (16 jogadores):** quem tenta entrar vê que a sala está cheia.
- **Prêmios empatados:** todos os empatados recebem o prêmio. Se ninguém acertou nenhum voto, o
  prêmio "Detector de trouxas" não aparece. Se não houve nenhum trouxa na partida, "Maior trouxa da
  noite" não aparece.
- **Mais de 3 jogadores empatados no pódio:** todos aparecem na mesma posição.

## Requirements *(mandatory)*

### Functional Requirements

**Sala e lobby**

- **FR-001**: O sistema DEVE permitir criar uma sala escolhendo categoria (só "Conhecimentos gerais"
  nesta versão), número de rodadas (3, 5, 10 ou 15; padrão 5) e critério de distância (diferença ou
  proporção; padrão diferença).
- **FR-002**: A tela de criação DEVE explicar cada critério de distância com exemplos.
- **FR-003**: O anfitrião DEVE escolher entre jogar e "Só assistir", e a tela DEVE avisar que quem for
  espelhar na TV deve escolher "Só assistir".
- **FR-004**: Cada sala DEVE ter um código único de 4 letras e um link que já leva o código.
- **FR-005**: Para entrar, a pessoa DEVE informar só um apelido (1 a 8 letras, único na sala) e um
  boneco (menino ou menina). Nenhum cadastro nem dado pessoal é pedido.
- **FR-006**: O lobby DEVE mostrar a todos, atualizado, quem já entrou.
- **FR-006a**: Uma sala sem nenhuma atividade por 1 hora DEVE ser apagada com todos os seus dados.
  Depois disso, o código e o link levam à mensagem de sala inexistente, e o código pode ser
  reutilizado por uma sala nova.
- **FR-007**: A partida só PODE começar com 4 a 16 jogadores; o espectador não conta. Com 16, a sala
  DEVE recusar novas entradas.

**Rodada**

- **FR-008**: Em cada rodada, todos os jogadores DEVEM receber a mesma pergunta, com unidade.
- **FR-008a**: Números na tela DEVEM usar o formato brasileiro (ponto de milhar e vírgula decimal),
  exceto anos, que aparecem sem ponto (ex.: 1969).
- **FR-009**: Nenhuma pergunta PODE se repetir na mesma partida.
- **FR-009a**: Na mesma sala, o sorteio DEVE evitar perguntas já usadas em partidas anteriores.
  Quando não restarem perguntas inéditas suficientes, o baralho DEVE recomeçar com todo o banco,
  ainda sem repetir perguntas dentro da partida atual.
- **FR-010**: A fase de chute DEVE durar no máximo 30 segundos, com cronômetro em forma de bomba, e
  terminar na hora quando todos chutarem. O anfitrião NÃO PODE encerrá-la antes.
- **FR-010a**: Ao terminar a fase de chute (todos chutaram ou tempo esgotado), a mesa DEVE continuar
  visível por cerca de 2,5 segundos, com o motivo e o aviso "Hora de votar", antes da votação. Nesse
  intervalo nenhum chute é aceito.
- **FR-011**: Cada jogador DEVE poder enviar um chute numérico, que fica em segredo. Depois de
  enviado, o chute NÃO PODE ser trocado.
- **FR-012**: A mesa DEVE mostrar um boneco por jogador: cinza sem chute, verde com chute, suando nos
  últimos 10 segundos sem chute, vermelho quando o tempo acaba sem chute.
- **FR-012a**: Depois de enviar o chute, a pergunta DEVE encolher e a mesa ocupar a tela do jogador.
- **FR-013**: A votação DEVE mostrar "Quem é o trouxa?" em destaque, os chutes sem nomes do menor
  para o maior, o aviso de que a ordem não tem relação com a dos jogadores e a lista dos outros
  jogadores sob "De quem é o pior chute?".
- **FR-014**: Cada jogador DEVE votar em exatamente um outro jogador e NÃO PODE votar em si mesmo.
  Quem não chutou também vota. O jogador escolhe e depois confirma; depois de confirmado, o voto
  NÃO PODE ser trocado.
- **FR-015**: Todos DEVEM ver quem ainda falta votar; ninguém PODE ver em quem cada um votou antes
  da revelação.
- **FR-016**: A votação DEVE avançar quando todos votarem ou quando o anfitrião encerrar.
- **FR-017**: A revelação DEVE mostrar primeiro os votos, depois a resposta certa, e só mostrar o
  trouxa quando o anfitrião tocar no botão.
- **FR-018**: A cena do trouxa DEVE durar cerca de 4,5 segundos, ser pulável com um toque, aparecer
  em todos os aparelhos e terminar mostrando os bonecos de quem votou no trouxa.
- **FR-019**: Fora da última rodada, o placar DEVE mostrar os pontos de cada jogador com o motivo, e
  o anfitrião DEVE avançar para a próxima rodada.

**Trouxa, distância e pontos**

- **FR-020**: Trouxa DEVE ser quem chutou mais longe da resposta certa, entre quem chutou. Empatados
  no mais longe são todos trouxas.
- **FR-021**: No critério diferença, a distância DEVE ser o valor absoluto de (chute − resposta). No
  critério proporção, DEVE ser o maior entre chute/resposta e resposta/chute. Perguntas de ano DEVEM
  usar sempre a diferença.
- **FR-022**: O mesmo critério DEVE definir o trouxa e os mais próximos.
- **FR-023**: Pontos por rodada: 1º mais próximo 3, 2º 2, 3º 1; acerto exato +1; voto em um trouxa +1.
  Ninguém perde pontos.
- **FR-024**: Empatados entre os mais próximos DEVEM receber os pontos cheios da posição, e as
  posições seguintes DEVEM ser puladas.
- **FR-025**: Quem não chutou NÃO PODE pontuar pela resposta nem ser o trouxa.

**Fim da partida**

- **FR-026**: Depois da última rodada, o placar NÃO PODE aparecer; o jogo DEVE ir direto ao pódio.
- **FR-027**: O pódio DEVE revelar 3º, 2º e 1º, nessa ordem, com bronze, prata, ouro e coroa no
  campeão, e listar os demais abaixo. Empatados em pontos DEVEM dividir a posição. A animação de
  revelação do pódio DEVE ser pulável com um toque.
- **FR-028**: O fim DEVE mostrar os prêmios "Maior trouxa da noite" e "Detector de trouxas".
- **FR-029**: O anfitrião DEVE poder jogar de novo, levando todos ao lobby da mesma sala com os
  pontos zerados.

**Espectador e segredo**

- **FR-030**: A tela do espectador DEVE ter letras grandes, funcionar em pé e deitada, mostrar a mesa
  e os controles do anfitrião, e não ter campo de chute nem de voto.
- **FR-031**: Nenhum aparelho PODE receber, antes da hora, o dono de cada chute, em quem cada um
  votou ou a resposta certa. Não basta esconder na tela (constituição, Princípio IV).

**Perguntas**

- **FR-032**: As perguntas DEVEM vir só do banco do app, cada uma com resposta numérica, unidade,
  indicação se é pergunta de ano e fonte conferida. O anfitrião não cadastra perguntas.
- **FR-033**: O banco desta feature DEVE ter perguntas suficientes para a maior partida (15 rodadas)
  sem repetir.

### Key Entities

- **Sala**: código de 4 letras, link, anfitrião, configuração (categoria, rodadas, critério),
  jogadores, espectador opcional e estado atual (lobby, rodada, fim).
- **Jogador**: apelido, boneco, se é o anfitrião e pontos acumulados.
- **Pergunta**: texto, resposta numérica, unidade, se é de ano, categoria e fonte.
- **Rodada**: número, pergunta, chutes (jogador → valor), votos (jogador → jogador votado), trouxas
  e pontos ganhos por jogador com o motivo.
- **Resultado da partida**: classificação final com posições (empates divididos) e prêmios.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Um convidado que recebe o link entra na sala em menos de 20 segundos.
- **SC-002**: Um grupo de 4 pessoas que nunca jogou completa uma partida de 5 rodadas sem ajuda
  externa, em menos de 15 minutos.
- **SC-003**: Mudanças de fase (chute enviado, voto, revelação, troca de tela) aparecem em todos os
  aparelhos da sala em até 1 segundo.
- **SC-004**: Em 100% dos casos de teste das regras (trouxa, pontos, empates, critérios), o
  resultado bate com o REGRAS.md.
- **SC-005**: Em testes com 4 a 16 aparelhos, nenhum aparelho recebe o dono de um chute, um voto
  alheio ou a resposta certa antes da revelação.
- **SC-006**: Em playtest, ninguém confunde a ordem dos chutes na votação com a ordem dos jogadores.
- **SC-007**: A tela do espectador é lida sem esforço a 3 metros de uma TV de 40 polegadas.
- **SC-008**: O jogo aguenta até 10 salas jogando ao mesmo tempo (até ~160 pessoas) mantendo o
  SC-003. Escala maior fica fora desta versão.

## Assumptions

- Esta feature não trata queda de sinal, aba fechada, saída, remoção nem entrada tardia; isso vem na
  feature "Entradas e saídas". Até lá, considera-se que todos ficam conectados durante a partida.
- O Duelo da bomba e o som ficam para features seguintes. Empates no pódio dividem a posição.
- "Jogar de novo" mantém a sala e os jogadores, zera os pontos e volta ao lobby, onde o anfitrião
  pode mudar a configuração antes de começar.
- O banco de 200 perguntas é uma tarefa à parte; aqui bastam pelo menos 15 perguntas conferidas,
  incluindo algumas de ano.
- A entrada de chute aceita números inteiros e decimais (com vírgula ou ponto decimal), sem ponto de
  milhar, como no protótipo.
- A cena do trouxa nesta feature é só visual (sem rufar de tambores, que vem com o som).
- O protótipo em `/prototipo` é a referência de telas e comportamento; não é a base do código.
