# Feature Specification: Personagens e foto

**Feature Branch**: `005-personagens-e-foto`

**Created**: 2026-12-28

**Status**: Draft

**Input**: User description: "Parte 5: Personagens e foto. O jogo passa de 2 para até 16 personagens;
menino e menina continuam. Os novos são sátiras de personagens conhecidos de desenho e cultura pop,
com nome e desenho próprios, no estilo dos bonecos atuais, sem copiar nome, logo ou roupa idêntica.
Cada personagem tem as mesmas variações dos bonecos de hoje. Dois jogadores podem escolher o mesmo
personagem. Ao entrar, o jogador pode usar uma foto no lugar do personagem, tirada na hora ou
escolhida da galeria; o aparelho recorta em quadrado, deixa em pé e diminui antes de enviar. A foto
substitui o personagem em todos os lugares; nos momentos em que o boneco muda de cara, a foto fica
numa moldura redonda com enfeites (contorno da cor da situação, gotas de suor, chapéu de trouxa). O
jogador escolhe também um personagem, que volta se ele tirar a foto. No lobby, antes da partida, só
o próprio jogador troca ou remove a foto. A foto só é vista pela sala (inclusive a TV), fica só na
memória enquanto a sala existe e some quando ela acaba; quem volta depois de cair continua com a
mesma foto."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Escolher entre até 16 personagens (Priority: P1)

Ao entrar numa sala, em vez de escolher só entre menino e menina, o jogador vê uma grade com até 16
personagens: os dois de hoje e vários novos, que são sátiras engraçadas de personagens conhecidos de
desenho e cultura pop (uma esponja amarela com cara de bobo, um pica-pau maluco, e assim por diante),
cada um com nome próprio. Ele toca no que quiser e entra. O personagem dele aparece em todo lugar onde
hoje aparece o boneco, mudando de cor e de cara conforme a situação, como os bonecos de hoje. Dois
amigos podem escolher o mesmo personagem; o apelido embaixo diferencia.

**Why this priority**: é a parte que todo jogador vê ao entrar e em toda rodada. Sozinha, já deixa
a mesa mais variada e engraçada, sem depender da foto.

**Independent Test**: entrar numa sala com 4 aparelhos, cada um escolhendo um personagem diferente
(dois deles repetidos). Jogar uma rodada inteira e uma partida com duelo, conferindo que cada
personagem aparece no lobby, na mesa (cinza, verde, suando, vermelho), na votação, na revelação, na
cena do trouxa, no placar, no pódio, no duelo e na pausa, com as cores e caras certas.

**Acceptance Scenarios**:

1. **Given** a tela de entrada, **Then** o jogador vê todos os personagens disponíveis (no máximo
   16), cada um com seu nome, e um já vem marcado.
2. **Given** o jogador escolheu um personagem, **When** entra na sala, **Then** todos os aparelhos da
   sala (inclusive a TV) mostram esse personagem para ele.
3. **Given** dois jogadores escolhem o mesmo personagem, **Then** os dois entram normalmente.
4. **Given** qualquer situação em que hoje o boneco muda (cinza esperando, verde respondeu, suando nos
   últimos 10 segundos, vermelho sem tempo, laranja nervoso, apagado sem sinal ou fora, cara séria,
   cara de susto), **Then** o personagem mostra a mesma situação, reconhecível de longe, na TV.
5. **Given** um jogador que tinha menino ou menina, **Then** continua com o mesmo boneco de antes.

---

### User Story 2 - Usar uma foto no lugar do personagem (Priority: P1)

Na tela de entrada, abaixo dos personagens, há um botão para usar uma foto. Ao tocar, o celular
oferece tirar a foto na hora com a câmera ou escolher uma da galeria. O jogo mostra a foto já
recortada em quadrado e em pé, e o jogador confirma ou desiste. Ele continua escolhendo um personagem
também: é o que aparece se ele tirar a foto depois. A partir daí, em todos os aparelhos da sala, a
foto dele aparece onde apareceria o personagem. Na cena do trouxa e no duelo, onde o boneco faz cara
de susto ou sua, a foto aparece numa moldura redonda com enfeites desenhados por cima (contorno da
cor da situação, gotas de suor, chapéu de trouxa), para a cena continuar engraçada.

**Why this priority**: a cara do amigo caindo como trouxa é o ponto alto da brincadeira. É opcional:
quem não quiser foto continua com o personagem.

**Independent Test**: partida com 4 aparelhos, dois com foto (uma tirada na hora, outra da galeria) e
dois sem. Conferir que as fotos aparecem em todos os aparelhos e na TV, em todos os lugares do jogo, e
que a cena do trouxa e o duelo mostram a foto na moldura com os enfeites. Conferir que uma foto de
celular grande, deitada ou panorâmica chega em pé, recortada e rápida.

**Acceptance Scenarios**:

1. **Given** a tela de entrada, **When** o jogador toca em usar foto, **Then** pode tirar uma foto na
   hora ou escolher uma da galeria (nos aparelhos que oferecem as duas opções).
2. **Given** o jogador escolheu uma foto, **Then** vê como ela vai ficar (quadrada, em pé, centralizada)
   antes de entrar, e pode confirmar, trocar ou desistir.
3. **Given** uma foto muito grande, deitada (girada) ou não quadrada, **Then** ela chega aos outros
   aparelhos em pé, recortada em quadrado pelo centro e leve.
4. **Given** um jogador com foto, **Then** em todos os lugares em que o personagem dele apareceria
   (lobby, mesa, votação, revelação, placar, pódio, cena do trouxa, duelo, pausa e pedido de volta), a
   foto aparece no lugar.
5. **Given** um jogador com foto numa situação em que o boneco mudaria de cor (esperando, respondeu,
   tempo acabando, sem tempo, nervoso), **Then** o contorno da moldura mostra a cor da situação.
6. **Given** um jogador com foto sem sinal ou fora da sala, **Then** a foto aparece apagada, como o
   boneco apagado de hoje.
7. **Given** um jogador com foto é o trouxa ou está num duelo, **Then** a foto aparece na moldura
   redonda com os enfeites daquele momento (gotas de suor, chapéu de trouxa, chamuscado na explosão).
8. **Given** a foto não pôde ser preparada (arquivo que não é imagem, câmera negada), **Then** o
   jogador vê um aviso simples e continua podendo entrar com o personagem.

---

### User Story 3 - Trocar ou remover a própria foto no lobby (Priority: P2)

Enquanto a partida não começa, o jogador vê no lobby a opção de trocar a própria foto ou removê-la.
Ao remover, volta o personagem que ele escolheu na entrada. Só ele mexe na própria foto: nem o
anfitrião nem os outros jogadores podem trocar ou remover a foto de alguém. Depois que a partida
começa, a foto fica fixa até o fim.

**Why this priority**: corrige uma foto ruim ou tremida sem precisar sair e entrar de novo. A partida
funciona sem isso.

**Independent Test**: no lobby, um jogador com foto troca por outra e depois remove: os outros
aparelhos veem a troca e depois o personagem dele. Começar a partida e conferir que a opção some.

**Acceptance Scenarios**:

1. **Given** o lobby antes da partida, **When** o jogador troca a foto, **Then** todos os aparelhos
   da sala passam a ver a foto nova.
2. **Given** o lobby antes da partida, **When** o jogador remove a foto, **Then** todos os aparelhos
   passam a ver o personagem que ele escolheu.
3. **Given** um jogador sem foto no lobby, **When** ele adiciona uma, **Then** todos passam a vê-la.
4. **Given** a partida já começou, **Then** ninguém consegue trocar, adicionar ou remover foto.
5. **Given** qualquer jogador ou o anfitrião, **Then** não existe opção para mexer na foto de outra
   pessoa.

---

### User Story 4 - Foto só para a sala, e só enquanto ela existe (Priority: P1)

A foto do jogador só chega aos aparelhos da mesma sala, inclusive à TV do anfitrião. Ela fica só na
memória enquanto a sala existe e some quando a sala acaba (todos saem ou ela fica parada e é apagada),
sem ser gravada em disco. Quem cai e volta, no mesmo aparelho ou aprovado pelo anfitrião em outro,
continua com a mesma foto. Quem sai de vez leva a foto junto: ela some da sala.

**Why this priority**: é uma foto do rosto de alguém. Sem essa garantia, a foto não pode existir.

**Independent Test**: com duas salas abertas ao mesmo tempo, conferir que a foto de um jogador da sala
A nunca chega a nenhum aparelho da sala B. Derrubar o sinal de um jogador com foto e voltar: a foto
continua. Encerrar a sala e conferir que nada foi gravado em disco.

**Acceptance Scenarios**:

1. **Given** duas salas ao mesmo tempo, **Then** nenhum aparelho de uma sala recebe a foto de um
   jogador da outra.
2. **Given** um jogador com foto cai e volta no mesmo aparelho, **Then** continua com a mesma foto,
   sem precisar enviar de novo.
3. **Given** um jogador com foto saiu e volta por outro aparelho, aprovado pelo anfitrião, **Then**
   continua com a mesma foto.
4. **Given** um jogador com foto sai de vez ou é removido, **Then** a foto dele deixa de existir na
   sala.
5. **Given** a sala acaba, **Then** todas as fotos dela deixam de existir, e nenhuma foi gravada em
   disco em momento algum.

---

### Edge Cases

- Sala com 16 jogadores, todos com foto: a entrada, o lobby e a mesa continuam rápidos, inclusive na
  TV e em conexão de celular.
- Quem entra depois (espectador atrasado ou aguardando vaga) vê as fotos de todos já na primeira tela.
- Foto enviada e conexão cai no meio do envio: o jogador entra com o personagem e pode tentar de novo
  no lobby; nunca fica preso na entrada.
- Navegador que não oferece câmera (computador sem câmera, permissão negada): continua podendo
  escolher da galeria ou de arquivo.
- Foto em formato que o aparelho não consegue abrir: aviso simples e o personagem continua valendo.
- Foto com fundo transparente ou muito escura: aparece como veio, dentro da moldura.
- Animações reduzidas (`prefers-reduced-motion`): a foto aparece com os enfeites parados, como os
  bonecos hoje.
- O apelido continua aparecendo junto da foto ou do personagem onde aparece hoje, para ninguém
  confundir dois personagens iguais.
- Pedido de volta em outro aparelho: a tela de escolher "quem é você" mostra a foto ou o personagem de
  cada um que saiu.

## Requirements *(mandatory)*

### Functional Requirements

**Personagens**

- **FR-001**: O jogo DEVE oferecer no máximo 16 personagens, incluindo menino e menina, que continuam
  iguais.
- **FR-002**: Os personagens novos DEVEM ser sátiras com nome e desenho próprios, no estilo dos bonecos
  atuais. NÃO PODEM usar o nome original, logo, marca ou roupa idêntica de personagens existentes.
- **FR-003**: Cada personagem DEVE ter as mesmas variações dos bonecos de hoje: as cores de situação
  (esperando, respondeu, nervoso, sem tempo), apagado (sem sinal ou fora), as caras (feliz, séria,
  susto) e o suor, todas reconhecíveis de longe na TV.
- **FR-004**: A tela de entrada (inclusive pelo link e no pedido de volta) DEVE mostrar todos os
  personagens com o nome de cada um, com um já marcado, cabendo num celular em pé.
- **FR-005**: Dois ou mais jogadores PODEM escolher o mesmo personagem.
- **FR-006**: O personagem escolhido DEVE aparecer em todos os lugares em que hoje aparece o boneco.

**Foto**

- **FR-007**: Ao entrar, o jogador PODE, se quiser, usar uma foto, tirada na hora com a câmera ou
  escolhida da galeria (ou de arquivo, onde não houver galeria).
- **FR-008**: Antes de enviar, o próprio aparelho DEVE preparar a foto: deixar em pé conforme a
  orientação original, recortar em quadrado pelo centro e diminuir para um tamanho pequeno, o
  suficiente para aparecer nítida na TV.
- **FR-009**: O jogador DEVE ver a foto preparada antes de confirmar, e poder trocar ou desistir.
- **FR-010**: Quem usa foto DEVE escolher também um personagem, que vale quando não houver foto.
- **FR-011**: A foto DEVE substituir o personagem em todos os lugares em que ele aparece: lobby, mesa,
  votação, revelação, placar, pódio, cena do trouxa, duelo, pausa e pedido de volta.
- **FR-012**: A foto DEVE aparecer numa moldura redonda cujo contorno mostra a cor da situação, e
  apagada quando o jogador está sem sinal ou fora, como o boneco hoje.
- **FR-013**: Nos momentos em que o boneco muda de cara (cena do trouxa, abertura do duelo, explosão,
  suor nos últimos 10 segundos), a foto DEVE ganhar enfeites desenhados por cima: gotas de suor,
  chapéu de trouxa e chamuscado na explosão.
- **FR-014**: Se a foto não puder ser obtida ou preparada, o jogador DEVE ver um aviso simples e
  continuar podendo entrar com o personagem. A foto nunca impede a entrada.

**Trocar e remover**

- **FR-015**: No lobby, antes de a partida começar, o jogador DEVE poder adicionar, trocar ou remover
  a própria foto. Ao remover, volta o personagem escolhido.
- **FR-016**: Só o próprio jogador PODE mexer na própria foto. Nem o anfitrião nem outros jogadores.
- **FR-017**: Depois que a partida começa, a foto NÃO PODE mais ser adicionada, trocada ou removida.

**Privacidade**

- **FR-018**: A foto de um jogador DEVE chegar apenas aos aparelhos da mesma sala, inclusive à TV.
- **FR-019**: A foto DEVE ficar só na memória enquanto a sala existe e deixar de existir quando a sala
  acaba ou quando o jogador sai de vez ou é removido. Ela NUNCA é gravada em disco.
- **FR-020**: Quem cai e volta (no mesmo aparelho ou em outro, aprovado pelo anfitrião) DEVE continuar
  com a mesma foto.
- **FR-021**: O servidor DEVE recusar o que não for uma imagem pequena no formato esperado, para que
  ninguém use a foto para pesar a sala dos outros.

**Regras**

- **FR-022**: O REGRAS.md DEVE descrever os personagens e a foto desta parte.

### Key Entities

- **Personagem**: um desenho com nome, entre no máximo 16. Tem as variações de cor, cara, suor e
  apagado. Menino e menina são dois deles.
- **Foto do jogador**: imagem quadrada e pequena, opcional, ligada a um jogador de uma sala. Existe só
  enquanto o jogador estiver na sala e a sala existir. Só o dono a troca ou remove, e só no lobby.
- **Jogador** (já existe): passa a ter um personagem (sempre) e uma foto (opcional). O que aparece é a
  foto, se houver; senão, o personagem.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Um jogador consegue escolher personagem e entrar na sala em até 15 segundos; com foto
  tirada na hora, em até 30 segundos.
- **SC-002**: Uma foto qualquer do celular (inclusive grande e deitada) chega aos outros aparelhos em
  pé e quadrada, em até 3 segundos numa conexão de celular comum.
- **SC-003**: Numa sala com 16 jogadores, todos com foto, um espectador que entra vê todas as fotos em
  até 5 segundos, e as telas da partida não ficam mais lentas que numa sala sem foto.
- **SC-004**: Em 100% dos testes com duas salas simultâneas, nenhuma foto chega a um aparelho de outra
  sala.
- **SC-005**: Depois que a sala acaba, nenhuma foto dela existe mais no servidor, e nenhuma foi gravada
  em disco.
- **SC-006**: Na TV, a 3 metros de distância, os jogadores reconhecem a situação de cada personagem e
  de cada foto (esperando, respondeu, suando, sem tempo, apagado).
- **SC-007**: No playtest, os jogadores reconhecem a brincadeira de cada personagem novo e acham a
  cena do trouxa com foto engraçada.

## Assumptions

- **Escolha dos personagens:** quais personagens entram, seus nomes e desenhos são aprovados um a um
  pelo dono do jogo durante a implementação, fora do jogo. Essa revisão não faz parte do produto.
- **Quantidade:** "até 16" é o teto. A parte termina com os personagens que forem aprovados, desde que
  sejam mais que os 2 de hoje.
- **Constituição, Princípio II (dados pessoais):** a foto é opcional, não é pedida para entrar e nunca
  é gravada; vive só na memória enquanto a sala existe. O plano DEVE registrar como isso se encaixa no
  princípio (ou propor a emenda correspondente com `/speckit-constitution`).
- **Moderação:** não há remoção de foto pelo anfitrião (decisão do dono do jogo). Fotos impróprias são
  tratadas como entre amigos: quem incomodar pode ser removido da sala, e a foto vai junto.
- **Quem não tem câmera** (TV, computador) escolhe de arquivo. A câmera é a do próprio celular, sem
  tela de câmera própria do jogo: o jogo usa a opção que o sistema oferece.
- **Espectador** (anfitrião que só assiste) não joga e não tem personagem nem foto.
- **Nada fica guardado no aparelho:** como hoje com o boneco, a escolha do personagem não é lembrada
  para a próxima sala, e a foto também não.
- **A foto não muda as regras do jogo** nem o que cada aparelho pode saber (Princípio IV): ela só
  troca a aparência de quem já aparece.
