# Feature Specification: Duelo da bomba

**Feature Branch**: `003-duelo-da-bomba`

**Created**: 2026-12-28

**Status**: Draft

**Input**: User description: "Parte 3: Duelo da bomba. Quando a partida termina com empate em 1º, 2º
ou 3º lugar, o jogo resolve cada empate com um duelo entre os empatados, antes do pódio. Do 4º lugar
em diante, o empate continua como está. Ordem: 3º, 2º, 1º. Quem começa com a bomba é sorteado; quem
está com ela chuta até acertar (com 'é mais' / 'é menos'), com 10% de margem; ao acertar, a bomba
passa e vem pergunta nova. A bomba explode num momento secreto entre 40 e 75 segundos; quem estiver
com ela perde. Perguntas do banco normal, só de resposta inteira e sem ano, sem repetir. Os outros
assistem. Saídas e quedas como na parte 2. Telas: abertura, chutes, explosão e fim. Som fica para a
parte 4. Marcar no REGRAS.md que o duelo usa o banco normal, filtrado."

## Clarifications

### Session 2026-12-28

- Q: A bomba continua contando enquanto a resposta certa aparece depois de um acerto? → A: Não. A
  bomba para enquanto a resposta aparece e volta a contar quando a pergunta nova chega.
- Q: Se o duelista que está com a bomba perde o sinal, a bomba continua? → A: Não. A bomba para na
  hora e volta a contar quando ele volta; depois de cerca de 15 segundos fora, o anfitrião decide se
  espera ou continua, como na parte 2.
- Q: Empate com muita gente (ex.: 6 no 1º) pode render um duelo longo? → A: Pode. Fica a regra
  normal, sem bomba mais curta.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Desempatar o 1º lugar com a bomba (Priority: P1)

A partida acaba com dois jogadores empatados em 1º. Em vez do pódio, todos os celulares mostram a
abertura do duelo: "EMPATE!", o lugar em disputa e os dois duelistas frente a frente. Um deles é
sorteado para começar com a bomba. Ele vê uma pergunta e chuta; a cada erro aparece "é mais" ou "é
menos", até acertar. Quando acerta, a bomba passa para o outro, com uma pergunta nova. Num momento
que ninguém sabe, a bomba explode na mão de alguém. Quem estava com ela fica em 2º, e o outro é o
campeão.

**Why this priority**: é o coração da feature. Sem o duelo, um empate no topo termina sem campeão,
como aconteceu no teste.

**Independent Test**: partida de 1 rodada com 4 jogadores, combinando chutes para dois empatarem em
1º. Conferir que o duelo começa sozinho, que só quem tem a bomba pode chutar, que "é mais"/"é menos"
aparece para todos, que a bomba passa no acerto, que ela explode entre 40 e 75 segundos e que o
pódio mostra o vencedor em 1º e o outro em 2º.

**Acceptance Scenarios**:

1. **Given** a última rodada termina com 2 jogadores empatados em pontos no 1º lugar, **When** a
   rodada acaba, **Then** o placar não aparece e todos os aparelhos vão para a abertura do duelo do
   1º lugar.
2. **Given** a abertura terminou, **Then** um dos duelistas, sorteado, está com a bomba e vê a
   pergunta com o campo de chute. O outro duelista e os demais veem a mesma pergunta, sem campo.
3. **Given** o duelista com a bomba chuta um valor fora da margem, **Then** todos veem o chute na
   lista com "é mais" ou "é menos", e ele pode chutar de novo.
4. **Given** o duelista com a bomba chuta um valor a até 10% da resposta certa, **Then** todos veem a
   resposta certa, a bomba passa para o outro duelista e aparece uma pergunta nova.
5. **Given** a bomba está acesa, **When** chega o momento secreto (entre 40 e 75 segundos depois de
   acesa), **Then** ela explode na mão de quem estiver com ela, em todos os aparelhos ao mesmo tempo.
6. **Given** a bomba explodiu, **Then** quem estava com ela fica com o 2º lugar e o outro com o 1º, e
   aparece a tela de fim do duelo com o vencedor e o lugar conquistado.
7. **Given** a tela de fim do duelo, **When** o anfitrião toca no botão, **Then** todos vão ao pódio,
   que mostra a ordem decidida no duelo.

---

### User Story 2 - Vários empates e mais de dois duelistas (Priority: P1)

A partida acaba com um empate triplo em 1º, ou com empates em mais de um lugar do pódio. O jogo faz
um duelo por empate, começando pelo de pior lugar. No duelo com três ou mais, cada explosão tira um
duelista, que fica com a pior posição em disputa, e o duelo continua com os outros até sobrar um.

**Why this priority**: empate triplo e empates em dois lugares acontecem em partidas curtas e com
muita gente. Sem esta regra, o pódio continua confuso.

**Independent Test**: partida combinada em que três jogadores empatam em 1º e mais dois empatam no
lugar seguinte. Conferir que o jogo faz primeiro o duelo do lugar de baixo, depois o de cima, que cada
explosão tira uma pessoa e que o pódio final tem 1º, 2º e 3º sem empate.

**Acceptance Scenarios**:

1. **Given** jogadores empatados em mais de um grupo dentro do pódio (1º a 3º), **Then** o jogo faz
   um duelo para cada grupo, primeiro o do pior lugar e por último o do melhor.
2. **Given** um grupo de empatados que começa no 4º lugar ou abaixo, **Then** ele não tem duelo e o
   empate continua no pódio.
3. **Given** um grupo de empatados que começa dentro do pódio e passa dele (ex.: 3 empatados no 3º
   lugar), **Then** ele tem duelo, e as posições decididas valem também para os lugares de baixo.
4. **Given** um duelo com três ou mais duelistas, **When** a bomba explode, **Then** quem estava com
   ela fica com a pior posição ainda em disputa, sai do duelo e passa a assistir, e uma bomba nova é
   acesa para os que sobraram.
5. **Given** um duelo com três ou mais duelistas, **When** alguém acerta, **Then** a bomba passa para
   o próximo duelista numa ordem fixa, sorteada no começo do duelo.
6. **Given** a tela de fim de um duelo e ainda há outro empate a resolver, **Then** o botão do
   anfitrião leva ao próximo duelo; depois do último, leva ao pódio.

---

### User Story 3 - Assistir ao duelo (Priority: P2)

Quem não está no duelo, inclusive o anfitrião que só assiste e os espectadores atrasados, acompanha
tudo no próprio celular ou na TV: a pergunta, quem está com a bomba, os últimos chutes com "é mais" e
"é menos", a explosão e o vencedor. Ninguém além de quem está com a bomba pode chutar.

**Why this priority**: o duelo é um espetáculo para a sala inteira. Mas o duelo funciona mesmo que a
tela de quem assiste seja simples, por isso vem depois.

**Independent Test**: num duelo com 2 duelistas e 3 outros aparelhos (um deles na tela do
espectador), conferir que todos veem a mesma pergunta, a mesma lista e a explosão ao mesmo tempo, e
que nenhum deles tem campo de chute.

**Acceptance Scenarios**:

1. **Given** um duelo em andamento, **Then** todos os aparelhos da sala veem a pergunta atual, quem
   está com a bomba e a lista de chutes da pergunta atual.
2. **Given** a lista de chutes, **Then** o mais recente aparece em cima, só os 4 últimos ficam
   visíveis, os mais antigos vão esmaecendo e não há barra de rolagem.
3. **Given** quem não está com a bomba, **Then** não tem campo de chute, e um chute enviado por ele
   não é aceito.
4. **Given** a tela do espectador (TV), **Then** o duelo aparece com letras grandes, legível de
   longe.

---

### User Story 4 - Saídas e quedas no duelo (Priority: P2)

Um duelista perde o sinal no meio do duelo, ou sai. Se ele está com a bomba, ela para na hora, para
ninguém perder por causa do sinal. Valem as regras da parte 2: se ele não voltar em cerca de 15
segundos (ou se saiu de propósito), o jogo pausa e o anfitrião decide se espera ou continua sem ele. Se continuar, ele fica com a pior posição em disputa. Se sobrar só um duelista, ele
vence.

**Why this priority**: o jogo nunca trava por causa de uma pessoa (Princípio III). É menos comum,
mas sem isso o duelo pode ficar parado para sempre.

**Independent Test**: num duelo de 2, desligar o Wi-Fi de quem está com a bomba por 20 segundos.
Conferir que o jogo pausa, que a bomba para, que ao escolher "esperar" e religar o Wi-Fi o duelo
continua com o tempo que faltava, e que ao escolher "continuar" o outro vence.

**Acceptance Scenarios**:

1. **Given** o duelista com a bomba perde o sinal, **Then** a bomba para na hora, todos veem que o
   duelo espera por ele, e ela volta a contar, com o tempo que faltava, quando ele volta.
2. **Given** um duelista sem a bomba perde o sinal há menos de cerca de 15 segundos, **Then** o
   duelo segue normalmente. Se a bomba passar para ele enquanto estiver sem sinal, ela para na hora.
3. **Given** um duelista sem sinal há mais de cerca de 15 segundos, ou que saiu de propósito,
   **Then** o jogo pausa para todos, a bomba para de contar e o anfitrião é perguntado: esperar ou
   continuar sem ele.
4. **Given** o anfitrião escolheu esperar, **When** o duelista volta, **Then** o duelo continua de
   onde parou, com o tempo que faltava na bomba.
5. **Given** o anfitrião escolheu continuar sem o duelista, **Then** ele fica com a pior posição em
   disputa. Se estava com a bomba, ela passa para o próximo, com uma pergunta nova.
6. **Given** só sobra um duelista, **Then** ele vence o duelo e aparece a tela de fim.
7. **Given** um jogador que não está no duelo sai ou cai, **Then** o duelo não pausa nem pergunta
   nada ao anfitrião.

---

### Edge Cases

- **Duelista sem sinal com a bomba, antes dos 15 segundos:** a bomba para na hora e volta a contar
  quando ele volta. Ninguém perde por causa do sinal.
- **Sinal piscando:** cada queda do duelista com a bomba para a bomba; o tempo parado nunca conta.
- **Chute chega depois da explosão:** não vale. Vale a ordem em que o servidor recebe.
- **Chute igual a um anterior, vazio ou que não é número:** não é aceito e não entra na lista.
- **Resposta pequena (ex.: 2):** a margem de 10% só aceita o valor exato quando o número é pequeno.
  Não há arredondamento da margem.
- **Acaba o banco filtrado:** se todas as perguntas que servem para o duelo já tiverem saído na
  partida, o duelo volta a usar as da partida, nunca repetindo dentro do mesmo duelo enquanto houver
  outra. Com 209 perguntas que servem e no máximo 15 rodadas, isso quase nunca acontece.
- **Pausa durante a abertura ou a explosão:** as cenas são só visuais em cada aparelho e seguem; o
  aviso de pausa fica por cima, e a bomba só acende (ou volta a contar) quando a pausa acabar.
- **Anfitrião sai ou cai durante o duelo:** o comando passa para um jogador conectado, como na
  parte 2. Se o anfitrião era duelista, ele também segue as regras de saída do duelista.
- **Todos os duelistas saem e não são esperados:** o duelo termina; quem saiu por último fica com o
  melhor lugar em disputa, e os demais seguem a ordem de saída.
- **Menos de 4 jogadores durante o duelo:** a regra dos 4 da parte 2 não vale no duelo. A partida
  já terminou, só falta definir o pódio.
- **Pular a abertura:** o toque pula a animação só no próprio aparelho. A bomba e a pergunta começam
  ao mesmo tempo para todos, quando a abertura termina (cerca de 5 segundos).
- **Grupo grande empatado (ex.: 6 empatados no 1º):** o duelo segue a regra normal, com uma explosão
  por duelista a menos, até sobrar um. Pode levar vários minutos.
- **Jogar de novo:** o duelo não muda os pontos. No placar final, os empatados continuam com os mesmos
  pontos; só a ordem do pódio vem do duelo.

## Requirements *(mandatory)*

### Functional Requirements

**Quando há duelo**

- **FR-001**: Ao fim da última rodada (ou ao encerrar a partida parada, parte 2), o jogo DEVE
  procurar grupos de jogadores empatados em pontos cujo lugar comece no 1º, 2º ou 3º. Cada grupo
  assim DEVE ter um duelo antes do pódio.
- **FR-002**: Grupos empatados que começam no 4º lugar ou abaixo NÃO PODEM ter duelo; o empate
  continua no pódio, como na parte 1.
- **FR-003**: Os duelos DEVEM acontecer um de cada vez, do grupo de pior lugar para o de melhor.
- **FR-004**: Sem nenhum empate no pódio, o jogo DEVE ir direto ao pódio, como na parte 1.
- **FR-005**: Só os jogadores na mesa no fim da partida (parte 2, FR-016) DEVEM entrar no duelo. Quem
  estava fora DEVE ficar com a pior posição do seu grupo, sem duelar. Se sobrar um só, ele fica com o
  melhor lugar do grupo sem duelo.

**A bomba**

- **FR-006**: No começo de cada duelo, o jogo DEVE sortear a ordem dos duelistas. O primeiro da
  ordem começa com a bomba.
- **FR-007**: Só quem está com a bomba DEVE poder chutar. O jogo DEVE recusar chutes de qualquer
  outra pessoa.
- **FR-008**: Cada chute fora da margem DEVE aparecer para todos na lista, com "é mais" (a resposta é
  maior que o chute) ou "é menos" (a resposta é menor), e quem está com a bomba DEVE poder chutar de
  novo, quantas vezes quiser.
- **FR-009**: O chute DEVE valer como acerto quando a distância até a resposta certa for de até 10%
  da resposta certa.
- **FR-010**: No acerto, todos DEVEM ver a resposta certa por cerca de 2 segundos, com a bomba
  parada. Depois, a bomba DEVE passar para o próximo duelista na ordem (pulando quem saiu do duelo),
  DEVE aparecer uma pergunta nova e a bomba volta a contar.
- **FR-011**: Cada bomba DEVE explodir num momento sorteado entre 40 e 75 segundos de tempo aceso.
  Não contam: as pausas, o tempo em que a resposta certa aparece depois de um acerto (FR-010) e o
  tempo em que quem está com a bomba está sem sinal (FR-023).
- **FR-012**: Quem estiver com a bomba na explosão DEVE perder: fica com a pior posição ainda em
  disputa no grupo e sai do duelo.
- **FR-013**: Com dois ou mais duelistas restantes depois de uma explosão, o jogo DEVE acender uma
  bomba nova, com novo momento sorteado, começando pelo próximo da ordem depois de quem explodiu, com
  uma pergunta nova.
- **FR-014**: Quando sobrar um só duelista, ele DEVE vencer e ficar com o melhor lugar do grupo.

**Perguntas do duelo**

- **FR-015**: As perguntas do duelo DEVEM vir do banco normal da partida, só as de resposta inteira e
  que não são de ano.
- **FR-016**: As perguntas do duelo NÃO PODEM repetir as já usadas na partida nem as já usadas nos
  duelos dessa partida, enquanto houver outras. Se acabarem, DEVEM voltar as da partida, sem repetir
  as do mesmo duelo enquanto houver outra.

**Telas**

- **FR-017**: A abertura DEVE mostrar tarjas de cinema, "EMPATE!", o lugar em disputa, os duelistas
  entrando de lados opostos com "VS" e a bomba caindo. DEVE durar cerca de 5 segundos e ser pulável
  com um toque no próprio aparelho.
- **FR-018**: Durante o duelo, todos os aparelhos DEVEM ver a pergunta atual, quem está com a bomba,
  os duelistas que ainda estão no duelo e a lista de chutes da pergunta atual, com o mais recente em
  cima. Só os 4 últimos chutes ficam visíveis, os mais antigos esmaecendo, sem barra de rolagem.
- **FR-019**: A bomba DEVE aparecer acesa, mas nenhuma tela PODE mostrar quanto tempo falta.
- **FR-020**: A explosão DEVE mostrar clarão, tela tremendo, onda de choque, estilhaços, "BUM!" e o
  boneco de quem perdeu arremessado e chamuscado, em todos os aparelhos. Ela NÃO PODE ser pulada.
- **FR-021**: O fim do duelo DEVE mostrar só o vencedor e o lugar conquistado, sem repetir as regras.
  O anfitrião DEVE ter o botão para o próximo duelo ou, depois do último, para o pódio.
- **FR-022**: O pódio DEVE mostrar a ordem decidida nos duelos, sem empate nos lugares disputados,
  com os mesmos pontos de antes.

**Saídas, quedas e segredo**

- **FR-023**: Quando quem está com a bomba fica sem sinal, a bomba DEVE parar na hora, e todos DEVEM
  ver que o duelo espera por ele; ao voltar, ela volta a contar com o tempo que faltava. Para os
  duelistas, valem as regras de presença da parte 2: depois de cerca de 15 segundos sem sinal, ou com
  saída de propósito, o jogo pausa e o anfitrião decide se espera ou continua. Durante a pausa, a
  bomba fica parada e nenhum chute é aceito.
- **FR-024**: O duelista que sai e não é esperado DEVE ficar com a pior posição ainda em disputa. Se
  estava com a bomba, ela DEVE passar para o próximo da ordem, com pergunta nova e sem mudar o momento
  da explosão.
- **FR-025**: Saídas e quedas de quem não está no duelo NÃO PODEM pausar o duelo nem perguntar nada
  ao anfitrião. A regra dos 4 não vale no duelo.
- **FR-026**: Nenhum aparelho PODE receber, antes da hora, o momento da explosão nem a resposta certa
  da pergunta atual (constituição, Princípio IV). A explosão e a resposta certa só chegam quando
  acontecem.
- **FR-027**: Nenhuma combinação de saídas, quedas e voltas PODE deixar o duelo parado para sempre:
  ou o duelo continua, ou o anfitrião tem uma escolha.

**Regras do jogo**

- **FR-028**: O REGRAS.md DEVE marcar como decidido que o duelo usa o banco normal, filtrado (resposta
  inteira, sem ano).

### Key Entities

- **Duelo**: o lugar em disputa (o melhor lugar do grupo), os duelistas na ordem sorteada, quem já
  saiu e com qual posição, e quem está com a bomba.
- **Bomba**: o momento secreto da explosão (só no servidor) e quanto tempo já passou acesa, sem contar
  as pausas, a resposta depois do acerto e o tempo de quem a tem sem sinal.
- **Chute do duelo**: quem chutou, o valor e se foi "é mais", "é menos" ou acerto. A lista é só da
  pergunta atual.
- **Fila de duelos**: os grupos empatados que ainda faltam, do pior lugar para o melhor.
- **Resultado do duelo**: a posição final de cada duelista, usada no pódio.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Em 100% das partidas com empate no 1º, 2º ou 3º lugar, o pódio final não tem empate
  nesses lugares.
- **SC-002**: Em 100% dos testes, a bomba explode entre 40 e 75 segundos de tempo aceso (sem contar
  pausas, respostas depois do acerto e quedas de quem a tem).
- **SC-002a**: Em nenhum teste a bomba explode com um duelista que está sem sinal.
- **SC-003**: Em nenhum teste um aparelho recebe o momento da explosão ou a resposta certa antes da
  hora, nem olhando as ferramentas do navegador.
- **SC-004**: O chute, o "é mais"/"é menos", a passagem da bomba e a explosão aparecem em todos os
  aparelhos em até 1 segundo.
- **SC-005**: Um duelo de 2 duelistas sem quedas, da abertura à tela de fim, dura no máximo cerca de 1
  minuto e meio mais 2 segundos por acerto (abertura, até 75 segundos de bomba e a explosão).
- **SC-006**: Em testes com saídas e quedas de duelistas em todos os momentos, o duelo sempre chega à
  tela de fim e depois ao pódio.

## Assumptions

- Esta feature continua as partes 1 e 2 (specs/001-partida-basica e specs/002-entradas-e-saidas).
  Tudo delas continua valendo, exceto o que está descrito aqui.
- O som do duelo fica para a parte 4. A bomba e a explosão aqui são só visuais.
- Quem explode ou sai do duelo continua na sala e assiste o resto.
- O duelo não muda os pontos, nem os prêmios "Maior trouxa da noite" e "Detector de trouxas".
- Cada explosão acende uma bomba nova, com momento novo. Quem começa com ela é o próximo da ordem
  depois de quem explodiu.
- A abertura pulada no próprio aparelho não adianta o duelo: todos começam juntos.
- Duelos com muita gente empatada seguem a regra normal, mesmo que demorem vários minutos.
- O chute do duelo aceita números com vírgula, mas as respostas do duelo são sempre inteiras.
- O anfitrião não pode pular nem cancelar o duelo; ele só avança da tela de fim.
