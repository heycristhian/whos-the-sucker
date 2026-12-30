# Feature Specification: Voltar depois de minimizar

**Feature Branch**: `008-voltar-depois-de-minimizar`

**Created**: 2026-12-29

**Status**: Draft

**Input**: User description: "Parte 8: Voltar depois de minimizar. Três problemas de quem minimiza o
navegador ou troca de app no celular (principalmente no Safari do iPhone) e depois volta ao jogo.
1) Lobby: hoje, quem fica 15 segundos sem conexão no lobby sai da lista e, se era o anfitrião, perde
o comando para outro jogador; isso acontece só por minimizar. Passa a ser assim: no lobby, quem perde
a conexão continua na lista, com o boneco apagado, e mantém o lugar e o comando de anfitrião até
voltar; ao voltar (mesmo se o navegador recarregar a página), entra direto no lobby, sem digitar
nada. O anfitrião pode remover essa pessoa na mão, como já pode hoje. Se a partida começar com
alguém ainda fora, vale a regra de queda da partida que já existe (o jogo pausa e o anfitrião decide
se espera ou segue sem); a regra de no mínimo 4 jogadores para começar conta só quem está conectado.
Quem clica em "Sair" continua saindo na hora. Durante a partida nada muda (já funciona: pausa e volta
ao lugar). 2) Voltar com o mesmo nome: se mesmo assim a pessoa perder o lugar (por exemplo, foi
removida pelo anfitrião ou o lugar deixou de valer), enquanto a sala existir a tela inicial mostra
"Voltar para a sala (código) como (apelido)", que com um toque entra de novo com o mesmo apelido e
personagem (respeitando as regras de entrada de hoje, como apelido repetido e sala cheia). Hoje esse
botão só aparece para quem clicou em "Sair". 3) Som: depois de minimizar e voltar, o som às vezes
não volta até a pessoa desligar e religar o som no botão. Passa a ser assim: o primeiro toque na
tela depois de voltar religa o som de vez, sem mexer no botão; enquanto o som estiver travado
esperando esse toque, aparece um aviso discreto "Toque na tela para ligar o som". Os efeitos e
músicas dos momentos que passaram enquanto a pessoa estava fora não tocam atrasados."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Minimizar no lobby não tira ninguém da sala (Priority: P1)

O dono joga no Safari do iPhone. Enquanto espera a turma no lobby, ele troca de app ou bloqueia a
tela por um tempo. Hoje, depois de 15 segundos fora, o jogo tira ele da lista; se ele era o
anfitrião, o comando passa para outro (às vezes um robô de teste, que nunca começa a partida). Ao
voltar, ele cai na tela inicial. Passa a ser assim: no lobby, quem some continua na lista com o
boneco apagado e, se era o anfitrião, continua com o comando. Ao voltar, mesmo que o navegador
recarregue a página, ele está de novo no lobby, no mesmo lugar, sem digitar nada.

**Why this priority**: é o problema que mais atrapalha: tira o anfitrião do jogo e impede a partida
de começar. Sozinha, essa história já resolve o caso do dono.

**Independent Test**: sala com 4 aparelhos no lobby. Minimizar um jogador e o anfitrião por 1 minuto
cada. Os outros veem o boneco deles apagado, sem sair da lista. Ao voltar, cada um está no lobby, no
mesmo lugar, e o anfitrião continua com o comando.

**Acceptance Scenarios**:

1. **Given** um jogador no lobby (sem partida parada), **When** ele perde a conexão por qualquer
   tempo, **Then** ele continua na lista, com o boneco apagado, enquanto a sala existir.
2. **Given** o anfitrião no lobby, **When** ele perde a conexão, **Then** ele continua anfitrião;
   ninguém recebe o comando no lugar dele.
3. **Given** quem perdeu a conexão no lobby, **When** volta ao jogo (com ou sem a página
   recarregada), **Then** está no lobby, no mesmo lugar, com o mesmo apelido, personagem e foto,
   sem digitar nada.
4. **Given** um jogador com o boneco apagado no lobby, **When** o anfitrião o remove, **Then** ele
   sai da lista, como hoje.
5. **Given** um jogador clica em "Sair" no lobby, **Then** ele sai da lista na hora, como hoje.
6. **Given** 5 jogadores na lista e 1 deles sem conexão, **When** o anfitrião quer começar, **Then**
   a regra de no mínimo 4 conta só os 4 conectados e a partida pode começar.
7. **Given** 4 jogadores na lista e 1 deles sem conexão, **Then** a partida não pode começar (só 3
   conectados).
8. **Given** a partida começa com alguém ainda sem conexão, **Then** vale a regra de queda da
   partida que já existe: depois de 15 s sem voltar, o jogo pausa e o anfitrião decide se espera ou
   segue sem ele.
9. **Given** a partida em andamento, **When** alguém minimiza e volta, **Then** tudo funciona como
   hoje (pausa, se for o caso, e volta ao lugar).

---

### User Story 2 - Voltar com o mesmo nome quando o lugar se perdeu (Priority: P2)

Se mesmo assim a pessoa perder o lugar (o anfitrião a removeu, ou o lugar deixou de valer), ela não
deve ter de digitar tudo de novo. Enquanto a sala existir, a tela inicial mostra "Voltar para a sala
ABCD como Cris". Um toque e ela entra de novo, com o mesmo apelido e personagem.

**Why this priority**: é a rede de proteção quando a história 1 não basta. O jogo funciona sem ela,
mas a volta fica bem mais fácil.

**Independent Test**: no lobby, o anfitrião remove um jogador. No aparelho removido, a tela inicial
mostra "Voltar para a sala (código) como (apelido)". Um toque e ele está no lobby de novo, com o
mesmo apelido e personagem.

**Acceptance Scenarios**:

1. **Given** um aparelho que perdeu o lugar numa sala que ainda existe, **When** a tela inicial
   aparece, **Then** ela mostra "Voltar para a sala (código) como (apelido)".
2. **Given** esse botão, **When** a pessoa toca nele e a sala está no lobby, **Then** ela entra de
   novo com o mesmo apelido e personagem, sem digitar nada.
3. **Given** esse botão, **When** a pessoa toca nele e a partida está em andamento, **Then** ela
   volta como hoje: ao lugar dela, se ainda tiver um, ou como espectador atrasado.
4. **Given** o apelido já foi pego por outro ou a sala está cheia, **When** a pessoa toca no botão,
   **Then** aparece o aviso de hoje, e ela pode escolher outro apelido no formulário de entrar, já
   com o código da sala preenchido.
5. **Given** a sala não existe mais, **Then** o botão não aparece.
6. **Given** quem clicou em "Sair", **Then** o botão aparece como hoje.

---

### User Story 3 - O som volta sozinho depois de minimizar (Priority: P3)

Depois de minimizar e voltar, o som às vezes não volta, e o dono só consegue ouvir de novo
desligando e religando o som no botão. Passa a ser assim: o primeiro toque na tela, em qualquer
lugar, religa o som de vez. Enquanto o som estiver travado esperando esse toque, um aviso discreto
"Toque na tela para ligar o som" aparece, para ninguém jogar sem som sem perceber.

**Why this priority**: incomoda, mas o jogo funciona sem som. Fica por último.

**Independent Test**: com o som ligado, minimizar o navegador por 30 s e voltar. Se o som estiver
travado, o aviso aparece; um toque na tela some com o aviso, e o próximo efeito toca.

**Acceptance Scenarios**:

1. **Given** o som ligado, **When** a pessoa volta de minimizar e o som está travado, **Then**
   aparece o aviso "Toque na tela para ligar o som".
2. **Given** o aviso na tela, **When** a pessoa toca em qualquer lugar, **Then** o som volta e o
   aviso some, sem mexer no botão de som.
3. **Given** a pessoa voltou e o som já funciona sem toque, **Then** o aviso não aparece.
4. **Given** o som desligado pelo botão, **Then** o aviso nunca aparece.
5. **Given** momentos que passaram enquanto a pessoa estava fora, **When** o som volta, **Then**
   os efeitos e a música desses momentos não tocam atrasados; a música do chute ou do duelo, se a
   tela ainda estiver nela, continua de "agora".

---

### Edge Cases

- O anfitrião some no lobby e não volta mais: a sala fica esperando por ele; os outros podem sair.
  A sala é apagada depois de 1 hora parada, como hoje.
- Todo mundo some no lobby: a sala continua existindo até ser apagada por 1 hora parada.
- Alguém some no lobby e, enquanto está fora, outra pessoa tenta entrar com o mesmo apelido: o
  apelido continua dele, como hoje para quem está na lista.
- Lobby da partida parada pelo anfitrião e tela do pódio: continuam como hoje (quem some fica fora,
  com os pontos, e pode voltar).
- O mesmo jogador abre o jogo em duas abas: continua sendo o mesmo jogador, como hoje.
- A pessoa volta pelo link da sala num aparelho que já tinha lugar: volta ao lugar, como hoje.
- O lugar foi assumido por outro aparelho (pedido de volta aprovado): o aviso de hoje continua, e o
  botão de voltar não oferece um lugar que já tem dono.
- O som fica travado sem a pessoa ter minimizado (o navegador suspendeu sozinho): o mesmo aviso e o
  mesmo toque resolvem.

## Requirements *(mandatory)*

### Functional Requirements

**Lobby (história 1)**

- **FR-001**: No lobby sem partida parada, quem perde a conexão NÃO DEVE sair da lista por tempo.
  Ele continua na lista, com o boneco apagado, enquanto a sala existir, até voltar, clicar em
  "Sair" ou ser removido pelo anfitrião.
- **FR-002**: O anfitrião que perde a conexão no lobby DEVE continuar anfitrião, seja jogador ou só
  assistindo. O comando só passa para outro quando ele sai de vez (clicando em "Sair").
- **FR-003**: Ao voltar, mesmo com a página recarregada, quem perdeu a conexão no lobby DEVE estar
  no mesmo lugar, com o mesmo apelido, personagem e foto, sem digitar nada.
- **FR-004**: A regra de no mínimo 4 jogadores para começar DEVE contar só os jogadores conectados.
- **FR-005**: Se a partida começar com alguém sem conexão, DEVE valer a regra de queda da partida
  que já existe: 15 s de tolerância, depois pausa e o anfitrião decide.
- **FR-006**: Sair pelo botão "Sair", ser removido pelo anfitrião, o lobby da partida parada, o
  pódio e tudo da partida em andamento DEVEM continuar como hoje.

**Voltar com o mesmo nome (história 2)**

- **FR-007**: O aparelho DEVE lembrar a sala, o apelido e o personagem de quem entrou, também quando
  o lugar se perde sem a pessoa clicar em "Sair" (removido, lugar que deixou de valer).
- **FR-008**: Enquanto essa sala existir, a tela inicial DEVE mostrar "Voltar para a sala (código)
  como (apelido)". Se a sala não existir mais, o botão NÃO DEVE aparecer e a lembrança é esquecida.
- **FR-009**: Tocar no botão DEVE devolver o lugar, se ainda houver; senão, DEVE entrar de novo na
  sala com o mesmo apelido e personagem, seguindo as regras de entrada de hoje (lobby, espectador
  atrasado, sala cheia, apelido repetido).
- **FR-010**: Se a entrada for recusada (ex.: apelido pego, sala cheia), DEVE aparecer o aviso de
  hoje e o formulário de entrar, com o código da sala preenchido.
- **FR-011**: O botão NÃO DEVE oferecer um lugar que foi assumido por outro aparelho.

**Som (história 3)**

- **FR-012**: Com o som ligado, se o som estiver travado (o navegador não deixou voltar sozinho),
  DEVE aparecer um aviso discreto "Toque na tela para ligar o som", que não tapa o jogo.
- **FR-013**: O primeiro toque em qualquer lugar da tela DEVE religar o som de vez e tirar o aviso,
  sem precisar mexer no botão de som.
- **FR-014**: Efeitos e música dos momentos que passaram enquanto o som estava travado NÃO DEVEM
  tocar atrasados.
- **FR-015**: Com o som desligado pelo botão, o aviso NÃO DEVE aparecer.

**Geral**

- **FR-016**: Nada disso pode adiantar segredo do jogo (Princípio IV) nem guardar dado pessoal novo
  além do que o aparelho já guarda hoje para voltar à sala (Princípio II); o personagem escolhido
  passa a ser lembrado junto do apelido.
- **FR-017**: O REGRAS.md DEVE descrever as regras novas do lobby, do botão de voltar e do aviso do
  som.

### Key Entities

- **Jogador ausente no lobby**: jogador da lista sem conexão. Continua na lista, apagado, com o
  apelido, personagem, foto e, se for o caso, o comando de anfitrião.
- **Lembrança da sala no aparelho**: sala, lugar, apelido e personagem de quem entrou. Serve para
  voltar ao lugar sozinho e para o botão "Voltar para a sala como (apelido)".
- **Som travado**: estado em que o som está ligado, mas o navegador só deixa tocar depois de um
  toque na tela.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Minimizar por 1 minuto no lobby (jogador ou anfitrião) e voltar: em 100% das vezes a
  pessoa está no mesmo lugar, sem digitar nada, e o anfitrião continua com o comando.
- **SC-002**: Ao voltar de minimizar no lobby, a pessoa está de volta na sala em até 5 segundos.
- **SC-003**: Removido no lobby, a pessoa volta para a sala com 1 toque, com o mesmo apelido e
  personagem.
- **SC-004**: Depois de voltar de minimizar, 1 toque na tela basta para o som voltar, em 100% das
  vezes, sem usar o botão de som.
- **SC-005**: 0 efeitos tocam atrasados por momentos que passaram enquanto a pessoa estava fora.
- **SC-006**: No playtest no Safari do iPhone, o dono minimiza no lobby e na partida, volta ao
  jogo sem perder o lugar e diz que o som volta sem precisar do botão.

## Assumptions

- O problema aparece principalmente no Safari do iPhone, que congela ou recarrega a página quando
  ela sai da tela. Os testes automáticos simulam isso no navegador do computador; a confirmação
  final é o playtest do dono no iPhone.
- No lobby, não há limite de tempo para o ausente; o limite natural é a sala ser apagada depois de
  1 hora parada, como hoje.
- Quem é removido pelo anfitrião pode voltar pelo botão, como hoje pode voltar quem foi removido e
  usa "Voltar para a sala" (o anfitrião pode remover de novo).
- A foto do jogador (parte 5) fica só na memória da sala: quem volta ao próprio lugar continua com
  ela; quem entra de novo pelo botão entra sem foto e pode escolher outra.
- O aviso do som segue o visual do jogo, pequeno, no alto ou no rodapé, sem tapar botões.
- Esta parte não muda as mensagens trocadas com o servidor além do necessário para o lobby manter o
  ausente na lista.
