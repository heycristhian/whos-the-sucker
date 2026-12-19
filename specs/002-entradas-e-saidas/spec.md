# Feature Specification: Entradas e saídas

**Feature Branch**: `002-entradas-e-saidas`

**Created**: 2026-12-01

**Status**: Draft

**Input**: User description: "Entradas e saídas do 'Quem é o trouxa?': o jogo nunca trava por causa de
uma pessoa (constituição, Princípio III). Continua a partida básica (specs/001-partida-basica).
Queda de sinal e aba fechada, sair e remover, voltar por outro aparelho, entrada tardia e menos de 4
jogadores. Regras completas no REGRAS.md. Fora desta parte: Duelo da bomba e som."

## Clarifications

### Session 2026-12-19

- Q: A rodada interrompida pela regra dos 4 conta? → A: Antes da revelação é descartada (sem pontos,
  não conta, pergunta não volta); depois da revelação vale normalmente.
- Q: O anfitrião pode encerrar a partida parada no lobby? → A: Sim, com confirmação, indo ao pódio
  com os pontos até ali.
- Q: Quando alguém cai e não volta em ~15 s, o jogo pausa enquanto o anfitrião decide? → A: Sim,
  como na saída de propósito: pausa enquanto ele decide e enquanto espera.
- Q: Quando a partida para no lobby, os espectadores atrasados viram jogadores? → A: Sim, na hora,
  com zero pontos.
- Q: Quem saiu ou foi dispensado ocupa uma das 16 vagas? → A: Não; só os presentes contam. Se a sala
  estiver cheia quando a pessoa voltar, ela assiste até abrir uma vaga, mantendo os pontos.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Cair e voltar sem perder o lugar (Priority: P1)

No meio da partida, o celular de um jogador perde o sinal, ou ele fecha a aba sem querer. O jogo
segue para os outros, e o boneco dele fica apagado na mesa. Quando o sinal volta, ou quando ele
abre o link de novo no mesmo aparelho, ele entra direto no mesmo lugar, com os mesmos pontos.

**Why this priority**: é o caso mais comum numa noite entre amigos (celular bloqueia, Wi-Fi oscila,
alguém fecha a aba). Sem isso, uma pessoa perde a partida inteira por um toque errado.

**Independent Test**: com 4 aparelhos, desligar o Wi-Fi de um por 10 segundos durante o chute e
religar; depois fechar a aba de outro e abrir o link de novo. Nos dois casos, a pessoa volta ao
mesmo lugar, com os pontos, e a partida não parou.

**Acceptance Scenarios**:

1. **Given** uma partida em andamento, **When** um jogador perde o sinal, **Then** o boneco dele
   fica apagado na mesa de todos e o jogo continua normalmente.
2. **Given** um jogador sem sinal há menos de cerca de 15 segundos, **When** o sinal volta, **Then**
   ele volta à fase atual no mesmo lugar e com os mesmos pontos, sem precisar fazer nada, e o boneco
   dele volta ao normal.
3. **Given** um jogador fechou a aba, **When** ele abre o link da sala de novo no mesmo aparelho,
   **Then** entra direto no mesmo lugar, sem digitar apelido.
4. **Given** a fase de chute com um jogador sem sinal, **When** todos os outros chutam, **Then** a
   fase termina na hora, sem esperar por ele.
5. **Given** a votação com um jogador sem sinal, **When** todos os outros votam, **Then** a votação
   avança sem esperar por ele.
6. **Given** um jogador sem sinal há mais de cerca de 15 segundos, **Then** o anfitrião é
   perguntado: esperar ou continuar sem ele, e o jogo fica pausado enquanto ele decide e enquanto
   espera.
7. **Given** um jogador voltou durante a fase de chute, ainda com tempo, **Then** ele ainda pode
   chutar; se voltou durante a votação, ainda pode votar.

---

### User Story 2 - Sair, remover e decidir se espera (Priority: P1)

Um jogador precisa ir embora e sai da sala, confirmando antes. O anfitrião é perguntado na hora se
espera por ele ou continua; enquanto decide, e enquanto espera, o jogo fica pausado. O anfitrião
também pode remover alguém tocando no boneco. Se o próprio anfitrião sair, o comando passa para um
jogador aleatório.

**Why this priority**: sem isso, uma saída deixa a mesa esperando alguém que não volta, ou deixa a
sala sem ninguém para avançar as fases. É o Princípio III da constituição.

**Independent Test**: com 5 aparelhos, um jogador sai no meio do chute (anfitrião escolhe
"continuar"); outro sai na votação (anfitrião escolhe "esperar" e depois desiste); o anfitrião
remove um terceiro; por fim, o anfitrião sai. A partida segue até o fim com quem ficou.

**Acceptance Scenarios**:

1. **Given** um jogador na sala, **When** ele toca em sair, **Then** o jogo pede confirmação antes
   de tirá-lo da sala.
2. **Given** uma partida em andamento, **When** um jogador sai de propósito, **Then** o anfitrião é
   perguntado na hora: esperar ou continuar, e o jogo fica pausado para todos, com o cronômetro
   parado.
3. **Given** o jogo pausado esperando alguém, **Then** todos veem quem está sendo esperado, e o
   anfitrião pode desistir de esperar a qualquer momento.
4. **Given** o anfitrião escolheu esperar, **When** a pessoa volta, **Then** o jogo continua de onde
   parou, com o tempo que faltava no cronômetro.
5. **Given** o anfitrião escolheu continuar (ou desistiu de esperar), **Then** o jogo segue sem a
   pessoa, cujo boneco fica apagado.
6. **Given** o anfitrião toca no boneco de um jogador, **When** confirma a remoção, **Then** a pessoa
   sai da sala, vê que foi removida e o jogo segue sem perguntar se espera.
7. **Given** um jogador removido ou que saiu, **When** ele abre o link de novo no mesmo aparelho,
   **Then** pode voltar ao seu lugar com os pontos que tinha.
8. **Given** o anfitrião sai da sala, **Then** o comando passa para um jogador presente escolhido ao
   acaso, e todos veem quem é o novo anfitrião.
9. **Given** o anfitrião que só assistia perde o sinal e não volta em cerca de 15 segundos, **Then**
   o comando passa para um jogador presente.
10. **Given** o lobby, **When** alguém sai ou perde o sinal e não volta em cerca de 15 segundos,
    **Then** ele sai da lista e não conta mais para começar a partida.

---

### User Story 3 - Menos de 4 jogadores (Priority: P1)

Com as saídas, a mesa fica com menos de 4 jogadores. A rodada atual termina e todos voltam ao
lobby, esperando mais gente. Quando a sala completa de novo, a partida continua de onde parou, com
os pontos e as rodadas já jogadas. Se isso acontecer na última rodada, a partida termina com o
pódio.

**Why this priority**: o jogo não funciona com menos de 4, e sem essa regra a partida fica presa
numa rodada que ninguém consegue terminar.

**Independent Test**: partida de 5 rodadas com 4 jogadores; na 2ª rodada um sai e o anfitrião
continua. Todos vão ao lobby; um amigo novo entra; o anfitrião retoma e a partida segue na
rodada seguinte, com os pontos de antes. Repetir na última rodada e conferir que vai ao pódio.

**Acceptance Scenarios**:

1. **Given** uma partida com 4 jogadores, **When** um sai e o anfitrião escolhe continuar, **Then** a
   rodada atual termina e todos voltam ao lobby, que mostra que a partida está parada esperando mais
   gente e quantas rodadas já foram jogadas.
2. **Given** o lobby da partida parada, **When** alguém novo entra, **Then** entra como jogador, com
   zero pontos.
3. **Given** o lobby da partida parada com 4 ou mais jogadores, **When** o anfitrião retoma, **Then**
   a partida continua com uma pergunta nova, mantendo os pontos e contando as rodadas já jogadas.
4. **Given** a última rodada, **When** sobram menos de 4 jogadores, **Then** a partida termina com o
   pódio, sem voltar ao lobby.
5. **Given** um jogador sem sinal há menos de cerca de 15 segundos, **Then** ele ainda conta como
   jogador para a regra dos 4.

---

### User Story 4 - Chegar atrasado (Priority: P2)

Um amigo chega com a partida em andamento. Ele abre o link, escolhe apelido e boneco e fica
assistindo até a partida acabar. Quando o anfitrião escolhe jogar de novo, ele entra no lobby como
jogador.

**Why this priority**: acontece sempre, mas hoje ele só é recusado; assistir é melhor que esperar
de fora. Vem depois porque não trava ninguém.

**Independent Test**: com uma partida em andamento, entrar com um 5º aparelho; conferir que ele vê a
mesa sem campo de chute nem de voto e sem segredos; no fim, jogar de novo e conferir que ele está
no lobby.

**Acceptance Scenarios**:

1. **Given** uma partida em andamento, **When** alguém novo entra pelo link ou código, **Then** escolhe
   apelido e boneco e fica como espectador, com o aviso de que joga a partir da próxima partida.
2. **Given** um espectador atrasado, **Then** a tela dele mostra a mesa e as fases, sem campo de chute
   nem de voto, e sem nenhum segredo antes da hora (mesmas regras da tela do espectador).
3. **Given** a partida terminou, **When** o anfitrião escolhe jogar de novo, **Then** o espectador
   atrasado entra no lobby como jogador.
4. **Given** a sala com 16 pessoas entre jogadores e espectadores atrasados, **When** mais alguém tenta
   entrar, **Then** vê que a sala está cheia.
5. **Given** a partida parada no lobby por falta de gente, **When** alguém novo entra, **Then** entra
   como jogador (não como espectador).
6. **Given** espectadores atrasados assistindo, **When** a partida para no lobby por falta de gente,
   **Then** eles viram jogadores na hora, com zero pontos.

---

### User Story 5 - Voltar por outro aparelho (Priority: P3)

A bateria de um jogador acaba. Ele pega o celular de um amigo (ou outro aparelho), abre o link,
toca no seu boneco entre os de quem está fora e o anfitrião aprova. Ele volta com os pontos.

**Why this priority**: é mais raro, e a pessoa ainda pode entrar como novo jogador ou assistir.

**Independent Test**: com 4 aparelhos numa partida, desligar um; em outro navegador, abrir o link,
tocar no boneco do ausente e aprovar no anfitrião. A pessoa continua com os pontos dela.

**Acceptance Scenarios**:

1. **Given** uma sala com jogadores ausentes, **When** alguém abre o link num aparelho que não é
   reconhecido, **Then** vê, além de entrar como novo, os bonecos e apelidos de quem está fora, com
   a pergunta "Já estava jogando?".
2. **Given** a pessoa tocou no boneco de um ausente, **Then** o anfitrião recebe o pedido, com o
   apelido, e pode aprovar ou recusar.
3. **Given** o anfitrião aprovou, **Then** a pessoa volta ao lugar com os pontos, e o aparelho antigo,
   se reaparecer, não controla mais esse jogador.
4. **Given** o anfitrião recusou, **Then** a pessoa vê a recusa e pode entrar como jogador novo (ou
   espectador, se a partida estiver em andamento).

---

### Edge Cases

- **Várias pessoas saem ao mesmo tempo:** o anfitrião vê uma única pergunta com todos os nomes, e a
  escolha vale para todos.
- **Quem está sendo esperado volta no meio da pergunta:** a pergunta some e o jogo continua.
- **O anfitrião perde o sinal:** se não voltar em cerca de 15 segundos, o comando passa para um
  jogador presente escolhido ao acaso. Ao voltar, ele é um jogador comum (ou espectador sem comando,
  se só assistia).
- **Alguém sai enquanto o anfitrião decide sobre outra pessoa:** entra na mesma pergunta.
- **Pausa durante o aviso "Hora de votar":** a contagem também para e continua de onde parou.
- **Pausa durante a cena do trouxa:** a cena é só visual em cada aparelho e segue normalmente; o
  aviso de pausa fica por cima e o anfitrião só consegue avançar quando a pausa acabar.
- **Jogador ausente que já chutou:** o chute vale, ele pode ser o trouxa e recebe os pontos da
  rodada. Também pode receber votos.
- **Jogador ausente que não chutou:** não pontua pela resposta e não pode ser o trouxa (como na
  parte 1).
- **Apelido de quem saiu:** continua reservado durante a partida; ninguém novo pode usá-lo, para a
  pessoa poder voltar.
- **Removido tenta voltar várias vezes:** cada volta é aceita; o anfitrião pode remover de novo.
- **Pedido de volta por outro aparelho para alguém que já voltou sozinho:** o pedido é cancelado e a
  pessoa vê que o lugar já está ocupado.
- **Quem estava fora volta com a sala cheia:** fica assistindo, com os pontos guardados, e volta ao
  lugar assim que abrir uma vaga (FR-022a).
- **Todos menos o anfitrião saem:** a partida para no lobby (regra dos 4).
- **Ninguém mais conectado na sala:** vale a regra da parte 1 (a sala é apagada depois de 1 hora
  sem atividade).
- **Rodada interrompida pela regra dos 4:** se ainda não chegou à revelação, a rodada é descartada:
  ninguém ganha ponto, ela não conta como jogada e a pergunta não volta. Se já chegou à revelação,
  vale normalmente (FR-016a).
- **Partida parada no lobby e a galera desiste:** o anfitrião pode encerrar a partida, com
  confirmação, e ir direto ao pódio com os pontos até ali (FR-018a).
- **Jogar de novo:** quem estava fora (saiu e não voltou) não entra no lobby da próxima partida; os
  espectadores atrasados entram.

## Requirements *(mandatory)*

### Functional Requirements

**Queda de sinal e aba fechada**

- **FR-001**: Perder o sinal ou fechar a aba NÃO PODE ser tratado como sair. O jogo DEVE seguir, e o
  boneco da pessoa DEVE aparecer apagado na mesa de todos enquanto ela estiver fora.
- **FR-002**: O aparelho DEVE ser lembrado pela sala mesmo depois de fechar a aba ou o navegador.
  Quem volta no mesmo aparelho (sinal de volta, página recarregada ou link aberto de novo) DEVE
  entrar direto no mesmo lugar, com os mesmos pontos, sem digitar apelido. No mesmo navegador, várias
  abas são o mesmo jogador.
- **FR-003**: Se um jogador ficar fora por mais de cerca de 15 segundos durante a partida, o
  anfitrião DEVE ser perguntado: esperar ou continuar sem ele. A partir desse momento, o jogo DEVE
  ficar pausado como na saída de propósito (FR-008 a FR-010). Antes dos 15 segundos, o jogo segue
  normalmente.
- **FR-004**: "Todos chutaram" e "todos votaram" DEVEM contar só os jogadores **conectados** no
  momento. Um ausente nunca segura uma fase.
- **FR-005**: Quem volta durante uma fase DEVE poder fazer o que ainda falta nela (chutar, se a fase
  de chute ainda estiver aberta; votar, se a votação estiver aberta).
- **FR-006**: No lobby (inclusive o da partida parada), quem sai DEVE sumir da lista na hora; quem perde o sinal DEVE sumir depois de
  cerca de 15 segundos sem voltar. Quem sumiu da lista não conta para começar a partida.

**Sair, remover e pausar**

- **FR-007**: Qualquer jogador (e o espectador) DEVE poder sair da sala, com confirmação.
- **FR-008**: Quando alguém sai de propósito durante a partida, o anfitrião DEVE ser perguntado na
  hora: esperar ou continuar. O jogo DEVE ficar pausado enquanto ele decide e enquanto espera.
- **FR-009**: Durante a pausa, o cronômetro e as contagens das telas automáticas DEVEM parar, nenhum
  chute nem voto é aceito, e todos DEVEM ver quem está sendo esperado. Ao fim da pausa, o jogo DEVE
  continuar de onde parou, com o tempo que faltava.
- **FR-010**: O anfitrião DEVE poder desistir de esperar a qualquer momento; o jogo então segue sem a
  pessoa. Se a pessoa voltar durante a espera, a pausa DEVE acabar sozinha.
- **FR-011**: Quando várias pessoas estão fora ao mesmo tempo, o anfitrião DEVE ver uma única
  pergunta com todos os nomes.
- **FR-012**: O anfitrião DEVE poder remover um jogador tocando no boneco dele, com confirmação. O
  removido DEVE ver que foi removido. A remoção não gera a pergunta de esperar.
- **FR-013**: Quem saiu ou foi removido DEVE poder voltar pelo mesmo link no mesmo aparelho, sem
  aprovação, e DEVE manter os pontos que tinha.
- **FR-014**: Se o anfitrião sair, ou ficar fora por mais de cerca de 15 segundos, o comando DEVE
  passar para um jogador conectado escolhido ao acaso, e todos DEVEM ver quem é o novo anfitrião. Se o
  anfitrião só assistia e voltar, ele vê a tela do espectador, sem os controles.
- **FR-015**: O apelido de quem saiu DEVE continuar reservado até o fim da partida.

**Menos de 4 jogadores**

- **FR-016**: Jogadores **na mesa** são os conectados mais os que caíram há menos de cerca de 15
  segundos. Quem saiu, foi removido, foi dispensado ou está sendo esperado não está na mesa. Se
  sobrarem menos de 4 jogadores na mesa quando alguém ficar fora durante a partida, a rodada atual DEVE terminar e todos DEVEM voltar ao lobby. A pergunta de
  esperar, se estiver aberta, deixa de valer.
- **FR-016a**: A rodada interrompida pela regra dos 4 antes da revelação DEVE ser descartada: ninguém
  ganha ponto, ela não conta como jogada e a pergunta não volta no resto da partida. Se já tiver
  chegado à revelação, DEVE valer normalmente.
- **FR-017**: O lobby da partida parada DEVE mostrar que a partida está parada esperando mais gente,
  com as rodadas já jogadas. Quem entrar nele DEVE entrar como jogador, com zero pontos. Os
  espectadores atrasados que estavam assistindo DEVEM virar jogadores na hora, também com zero
  pontos.
- **FR-018**: Com 4 ou mais jogadores no lobby da partida parada, o anfitrião DEVE poder retomar. A
  partida DEVE continuar com uma pergunta nova, mantendo os pontos e as rodadas já jogadas, até
  completar o número de rodadas escolhido.
- **FR-018a**: No lobby da partida parada, o anfitrião DEVE poder encerrar a partida, com
  confirmação, indo direto ao pódio com os pontos até ali.
- **FR-019**: Se sobrarem menos de 4 jogadores na última rodada, a partida DEVE terminar com o pódio,
  sem voltar ao lobby.

**Entrada tardia**

- **FR-020**: Quem entra pela primeira vez com a partida em andamento DEVE escolher apelido e boneco e
  ficar como espectador até o fim da partida (ou até a partida parar no lobby, FR-017), com um aviso
  disso. A tela dele segue as mesmas regras
  de segredo da tela do espectador (parte 1, FR-030 e FR-031), sem os controles do anfitrião.
- **FR-021**: Ao jogar de novo, os espectadores atrasados DEVEM entrar no lobby como jogadores.
- **FR-022**: O limite de 16 pessoas na sala DEVE contar os jogadores que não estão fora e os
  espectadores atrasados. Quem saiu, foi removido ou foi dispensado não ocupa vaga. O anfitrião que só assiste
  continua fora da conta.
- **FR-022a**: Se a sala estiver cheia quando alguém que estava fora voltar, a pessoa DEVE ficar
  assistindo, com os pontos guardados, e voltar ao lugar assim que abrir uma vaga (ou no lobby da
  próxima partida).

**Voltar por outro aparelho**

- **FR-023**: Quem abre o link num aparelho não reconhecido, numa sala com jogadores ausentes, DEVE
  poder escolher entre entrar como novo e tocar no boneco de um ausente ("Já estava jogando?").
- **FR-024**: Tocar no boneco de um ausente DEVE enviar um pedido ao anfitrião, que aprova ou recusa.
  Aprovado, a pessoa volta ao lugar com os pontos, e o aparelho antigo deixa de controlar esse
  jogador. Recusado, a pessoa vê a recusa e pode entrar como nova.

**Segredo e estabilidade**

- **FR-025**: Ninguém que volta (pelo mesmo aparelho ou por outro) e nenhum espectador atrasado PODE
  receber segredos antes da hora (dono dos chutes, votos alheios, resposta certa). Constituição,
  Princípio IV.
- **FR-026**: Nenhuma combinação de quedas, saídas, voltas e remoções PODE deixar a sala sem
  anfitrião presente enquanto houver jogador presente, nem deixar uma fase esperando para sempre.

### Key Entities

- **Jogador** (amplia a parte 1): passa a ter situação — presente, sem sinal (desde quando), fora
  (saiu, removido ou dispensado pelo anfitrião) — e o aparelho a que pertence. Mantém os pontos
  enquanto a partida durar, mesmo fora.
- **Espectador atrasado**: apelido e boneco, aguardando a próxima partida. Conta no limite da sala.
- **Pausa**: quem está sendo esperado, se o anfitrião já decidiu esperar, e o tempo que faltava na
  fase quando ela começou.
- **Pedido de volta**: quem pediu (aparelho novo), qual jogador ausente e a resposta do anfitrião.
- **Partida parada**: rodadas já jogadas e pontos, esperando 4 jogadores para retomar.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Em 100% dos testes, quem perde o sinal por até 15 segundos volta ao mesmo lugar, com os
  mesmos pontos, em até 3 segundos depois de o sinal voltar, sem tocar em nada.
- **SC-002**: Em 100% dos testes, fechar a aba e abrir o link de novo no mesmo aparelho devolve o
  lugar em até 5 segundos.
- **SC-003**: Nenhuma fase fica parada por causa de um ausente por mais de cerca de 15 segundos sem
  que o anfitrião seja perguntado.
- **SC-004**: Em testes com saídas e quedas em todas as fases, a sala sempre tem um anfitrião
  presente e a partida sempre chega ao pódio ou ao lobby.
- **SC-005**: Um jogador que pega outro aparelho volta à partida, com os pontos, em menos de 30
  segundos (contando a aprovação do anfitrião).
- **SC-006**: Em nenhum teste um aparelho que volta, ou um espectador atrasado, recebe segredos
  antes da revelação.
- **SC-007**: As mudanças de presença (boneco apagado, voltou, saiu, novo anfitrião, pausa) aparecem
  em todos os aparelhos em até 1 segundo.

## Assumptions

- Esta feature continua a parte 1 (specs/001-partida-basica). Tudo da parte 1 continua valendo,
  exceto o que está descrito aqui.
- O Duelo da bomba e o som ficam para features seguintes; a regra de queda no duelo entra junto com
  o duelo.
- "Cerca de 15 segundos" é uma tolerância única, usada para queda na partida, queda no lobby e queda
  do anfitrião.
- Quem perde o sinal e o anfitrião escolhe continuar fica fora como quem saiu: pode voltar a qualquer
  momento, com os pontos.
- Quem saiu e não voltou até o fim da partida aparece no pódio com os pontos que tinha.
- O antigo anfitrião que volta não recebe o comando de volta.
- O removido pode voltar sem aprovação (REGRAS.md); se for preciso impedir, fica para depois.
- Reconhecer o aparelho não exige cadastro: é uma marca guardada no navegador. Se a pessoa limpar os
  dados do navegador ou usar janela anônima, o aparelho não é reconhecido e ela pode voltar pelo
  caminho do outro aparelho.
