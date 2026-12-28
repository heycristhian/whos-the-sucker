# Feature Specification: Som

**Feature Branch**: `004-som`

**Created**: 2026-12-28

**Status**: Draft

**Input**: User description: "Parte 4: Som. O jogo passa a ter música e efeitos sonoros, gerados no
próprio navegador, sem arquivos de áudio. Música do chute: suspense que fica mais tensa (mais rápida
e mais aguda) conforme o tempo acaba, com tique-taque nos últimos 10 segundos; para quando o chute
termina e quando a sala pausa, e continua da tensão em que estava. Música do duelo: tensão constante
com tique-taque enquanto a bomba está acesa, sem mudar perto da explosão; para enquanto a bomba está
parada. Efeitos: abertura do duelo, acerto no duelo, explosão e cena do trouxa; pular a cena corta o
efeito. O som começa ligado em todos os aparelhos (inclusive anfitrião e TV), cada um liga e desliga
no próprio aparelho por um botão sempre visível, e a escolha fica guardada. Começa no primeiro toque
na tela e toca com o iPhone no modo silencioso. O som de cada aparelho depende só do que ele já sabe.
Marcar no REGRAS.md como decidido: resposta zero na proporção usa a diferença."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Música de suspense no chute (Priority: P1)

A rodada começa e, junto com a pergunta, começa uma música de suspense em todos os celulares. Nos
primeiros segundos ela é calma. Conforme o tempo acaba, fica mais rápida e mais aguda, e nos últimos
10 segundos entra um tique-taque, junto com os bonecos suando. Quando o tempo acaba ou todos chutam,
a música para. Se alguém cai e a sala pausa, a música para; quando o jogo volta, ela continua na
tensão em que estava.

**Why this priority**: é o som que toca em toda rodada e dá o clima do jogo. Sozinha, já deixa a
partida mais divertida.

**Independent Test**: partida com 4 aparelhos. Tocar na tela, começar a rodada e ouvir a música
acelerar até o fim do tempo, com tique-taque nos últimos 10 segundos. Numa segunda rodada, todos
chutam antes do fim: a música para na hora. Numa terceira, um jogador cai até a sala pausar: a
música para e volta, no mesmo ponto de tensão, quando o jogo segue.

**Acceptance Scenarios**:

1. **Given** o som está ligado e o aparelho já recebeu um toque, **When** a fase de chute começa,
   **Then** a música de suspense começa naquele aparelho.
2. **Given** a música está tocando, **When** o tempo restante diminui, **Then** a música fica mais
   rápida e mais aguda, de forma contínua até o fim do tempo.
3. **Given** faltam 10 segundos ou menos, **Then** a música tem um tique-taque por cima.
4. **Given** a música está tocando, **When** o tempo acaba ou todos os jogadores chutam, **Then** a
   música para em todos os aparelhos.
5. **Given** a música está tocando, **When** a sala pausa, **Then** a música para; **When** a pausa
   acaba, **Then** a música volta com a tensão do tempo que faltava.
6. **Given** a votação, a revelação, o placar, o lobby e o pódio, **Then** a música do chute não toca.

---

### User Story 2 - Ligar e desligar o som no próprio aparelho (Priority: P1)

O som começa ligado em todos os aparelhos: no de cada jogador, no do anfitrião e na TV. Como os
navegadores não deixam uma página tocar som sozinha, o som começa no primeiro toque na tela (entrar
na sala já conta). Num canto da tela, sempre visível, há um botão de som. Quem quiser silêncio toca
nele e o som daquele aparelho para na hora, sem mudar nada nos outros. A escolha fica guardada:
quem desligou e recarrega a página continua sem som. No iPhone, o som toca mesmo com a chave do modo
silencioso ligada.

**Why this priority**: sem isso, ninguém consegue jogar em silêncio num lugar onde o som incomoda, e
o som pode nem começar no iPhone. Faz parte do mínimo para o som ser usável.

**Independent Test**: num celular, entrar na sala e conferir que o som toca na primeira rodada.
Desligar pelo botão: o som para na hora, e os outros aparelhos continuam tocando. Recarregar a
página: o botão continua desligado e não toca nada. Religar: volta a tocar. Repetir num iPhone com
a chave do modo silencioso ligada.

**Acceptance Scenarios**:

1. **Given** um aparelho que nunca mexeu no som, **When** ele abre o jogo, **Then** o botão mostra o
   som ligado.
2. **Given** o som está ligado e o aparelho ainda não recebeu nenhum toque, **When** o primeiro toque
   acontece, **Then** o som que deveria estar tocando naquele momento começa.
3. **Given** o som está tocando, **When** o jogador toca no botão de som, **Then** o som daquele
   aparelho para em até meio segundo e o botão mostra o som desligado; os outros aparelhos não mudam.
4. **Given** o som foi desligado, **When** a página é recarregada ou o jogador entra em outra sala no
   mesmo aparelho, **Then** o som continua desligado.
5. **Given** o som está desligado, **When** o jogador religa, **Then** o som que deveria estar tocando
   naquele momento volta.
6. **Given** um iPhone com a chave do modo silencioso ligada e o som do jogo ligado, **Then** o jogo
   toca som.
7. **Given** qualquer tela do jogo (inclusive a TV do anfitrião, as cenas em tela cheia e as pausas),
   **Then** o botão de som está visível e pode ser tocado, sem cobrir nada que o jogador precise ver.

---

### User Story 3 - Som do duelo (Priority: P2)

O duelo da bomba ganha som. A abertura tem um efeito de impacto, como num filme. Enquanto a bomba
está acesa, toca uma música de tensão com tique-taque que nunca muda de ritmo nem de tom, do começo
ao fim, para ninguém adivinhar quando vai explodir. Quando alguém acerta, toca um efeito de acerto e
a música para enquanto a resposta aparece. Se a bomba para porque o dono perdeu o sinal ou a sala
pausou, a música também para. Na explosão, a música para e toca o "BUM".

**Why this priority**: o duelo só acontece com empate no pódio. É importante para a emoção, mas a
partida comum funciona sem ele.

**Independent Test**: partida com empate no 1º lugar (todos chutam o mesmo valor). Ouvir o efeito da
abertura, a música durante a pergunta, o efeito de acerto com a música parada por 2 segundos, e o
"BUM". Gravar o som de várias explosões e comparar o trecho final com o inicial: ritmo e tom iguais.

**Acceptance Scenarios**:

1. **Given** começa a abertura de um duelo, **Then** toca o efeito da abertura; **When** o aparelho
   pula a abertura com um toque, **Then** o efeito para naquele aparelho.
2. **Given** a bomba está acesa (pergunta na tela, dono com sinal, sala sem pausa), **Then** toca a
   música do duelo, com ritmo e tom constantes.
3. **Given** a música do duelo está tocando, **When** o dono da bomba acerta, **Then** toca o efeito
   de acerto e a música para enquanto a resposta aparece; **When** a pergunta nova chega, **Then** a
   música volta.
4. **Given** a música do duelo está tocando, **When** a bomba para (dono sem sinal ou sala pausada),
   **Then** a música para; **When** a bomba volta a correr, **Then** a música volta.
5. **Given** a bomba explode, **Then** a música para e toca o "BUM" em todos os aparelhos, inclusive
   para quem assiste.
6. **Given** qualquer duelo, **Then** nada no som muda nos segundos antes da explosão: o primeiro
   sinal sonoro da explosão é o próprio "BUM".
7. **Given** a tela do vencedor, **Then** a música do duelo não toca.

---

### User Story 4 - Efeito da cena do trouxa (Priority: P3)

Quando o anfitrião revela o trouxa, a cena em tela cheia (escuro, holofote, o trouxa caindo com o
chapéu de burro) ganha um efeito sonoro de "fracasso" engraçado, no ritmo da animação. Quem pula a
cena com um toque corta o efeito.

**Why this priority**: é um toque de graça numa cena que já funciona bem sem som.

**Independent Test**: jogar uma rodada até a revelação, tocar em revelar o trouxa e ouvir o efeito
em todos os aparelhos. Repetir pulando a cena: o efeito para naquele aparelho.

**Acceptance Scenarios**:

1. **Given** o anfitrião revela o trouxa, **When** a cena aparece, **Then** toca o efeito da cena.
2. **Given** o efeito está tocando, **When** o jogador pula a cena com um toque, **Then** o efeito
   para naquele aparelho, e os outros continuam.
3. **Given** um aparelho recarrega a página já com o trouxa revelado, **Then** a cena não aparece e
   o efeito não toca.
4. **Given** uma rodada sem chutes (sem trouxa), **Then** não há cena nem efeito.

---

### Edge Cases

- Quem entra ou recarrega no meio do chute: depois do primeiro toque, a música começa já na tensão do
  tempo que falta, não do começo.
- O som é ligado no meio de uma rodada: a música entra na tensão daquele momento.
- Efeito de cena que já passou (o aparelho recebeu a cena com atraso ou ligou o som depois): o efeito
  não toca atrasado fora da cena.
- O jogador troca de app ou bloqueia a tela e volta: o som continua de onde o jogo está, sem tocar
  em dobro nem acumular batidas atrasadas.
- O aparelho fica sem sinal: a música para, porque o aparelho não sabe mais o que acontece na sala;
  volta quando ele reconecta.
- Rodada com o chute já encerrado antes de o aparelho receber o primeiro toque: nada toca.
- Duas coisas ao mesmo tempo (ex.: acerto no duelo e música): o efeito sempre é audível por cima, e
  nunca tocam duas músicas juntas.
- Anfitrião que só assiste (TV): ouve tudo o que os jogadores ouvem.
- Espectador atrasado e quem aguarda vaga: ouvem o mesmo que os outros.
- Quem pede `prefers-reduced-motion` continua ouvindo o som; o som é controlado só pelo botão.

## Requirements *(mandatory)*

### Functional Requirements

**Geral**

- **FR-001**: O jogo DEVE gerar a música e os efeitos no próprio aparelho, sem baixar arquivos de
  áudio.
- **FR-002**: O som DEVE começar ligado em todo aparelho que nunca mexeu no botão de som, inclusive no
  do anfitrião e na TV.
- **FR-003**: Como o navegador só libera som depois de um gesto, o som DEVE começar no primeiro toque
  (ou tecla) na página. A partir daí, DEVE tocar o que estiver valendo naquele momento.
- **FR-004**: Toda tela DEVE ter um botão de som sempre visível que liga e desliga o som só daquele
  aparelho, mostrando o estado atual.
- **FR-005**: Desligar DEVE silenciar tudo naquele aparelho em até meio segundo. Religar DEVE voltar a
  tocar o que estiver valendo naquele momento.
- **FR-006**: A escolha de ligar ou desligar DEVE ficar guardada no aparelho e valer ao recarregar a
  página, voltar à sala ou entrar em outra sala.
- **FR-007**: O som DEVE tocar com o iPhone no modo silencioso, nas versões atuais do Safari e do
  Chrome (Android).
- **FR-008**: Nunca DEVEM tocar duas músicas ao mesmo tempo. Os efeitos DEVEM ser audíveis por cima
  da música.
- **FR-009**: Ao voltar de segundo plano (outro app, tela bloqueada), o aparelho DEVE tocar o que
  estiver valendo, sem acumular sons atrasados.

**Música do chute**

- **FR-010**: Durante a fase de chute, enquanto o tempo corre, DEVE tocar a música de suspense.
- **FR-011**: A música DEVE ficar mais rápida e mais aguda conforme o tempo restante diminui, de
  acordo com o tempo que o aparelho mostra no cronômetro.
- **FR-012**: Com 10 segundos ou menos restantes, a música DEVE ter um tique-taque por cima.
- **FR-013**: A música DEVE parar quando o chute termina (tempo esgotado ou todos chutaram), quando a
  sala pausa, e fora da fase de chute. Ao sair da pausa, DEVE voltar com a tensão do tempo que
  faltava.

**Duelo**

- **FR-014**: A abertura do duelo DEVE ter um efeito sonoro. Pular a abertura DEVE cortar o efeito
  naquele aparelho.
- **FR-015**: Enquanto a bomba está acesa, DEVE tocar a música do duelo, com tique-taque, ritmo e tom
  constantes do começo ao fim da bomba.
- **FR-016**: A música do duelo DEVE parar enquanto a bomba está parada: resposta certa na tela, dono
  sem sinal ou sala pausada; e DEVE voltar quando a bomba volta a correr.
- **FR-017**: O acerto no duelo DEVE ter um efeito sonoro.
- **FR-018**: A explosão DEVE parar a música e tocar o "BUM" em todos os aparelhos. Como a cena da
  explosão não pode ser pulada, o "BUM" também não é cortado (só pelo botão de som).
- **FR-019**: Nenhum som DEVE mudar antes da explosão: o primeiro sinal sonoro da explosão é o "BUM".

**Cena do trouxa**

- **FR-020**: A cena do trouxa DEVE ter um efeito sonoro de "fracasso". Pular a cena DEVE cortar o
  efeito naquele aparelho. Quem não vê a cena (recarregou depois dela) não ouve o efeito.

**Segredo**

- **FR-021**: O som de cada aparelho DEVE depender só do que aquele aparelho já recebeu para mostrar
  na tela. O som NÃO DEVE exigir nenhuma informação nova do servidor, e nunca adianta a resposta
  certa, o trouxa ou o momento da explosão (Princípio IV).

**Regras**

- **FR-022**: O REGRAS.md DEVE registrar como decidido que, no critério de proporção, perguntas de
  resposta zero usam a diferença (já é o comportamento do jogo), e DEVE descrever o som desta parte.

### Key Entities

- **Preferência de som**: ligado ou desligado, guardada em cada aparelho. Começa ligada.
- **Música**: o que toca continuamente numa situação do jogo. Há duas: a do chute (tensão cresce com
  o tempo restante) e a do duelo (tensão constante). No máximo uma toca de cada vez.
- **Efeito**: som curto ligado a um momento: abertura do duelo, acerto no duelo, explosão, cena do
  trouxa.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Em 100% das rodadas de teste com o som ligado, a música do chute começa em até 1
  segundo depois do início da rodada (ou do primeiro toque) e para em até meio segundo depois do fim
  do chute ou da pausa.
- **SC-002**: Ao desligar o som, o aparelho fica em silêncio em até meio segundo; depois de recarregar
  a página, continua em silêncio em 100% das vezes.
- **SC-003**: Em gravações de pelo menos 5 explosões, o ritmo e o tom da música nos 5 segundos antes
  do "BUM" são iguais aos do começo da bomba.
- **SC-004**: As mensagens que os aparelhos recebem do servidor continuam iguais às da parte 3: o som
  não acrescenta nenhum dado novo.
- **SC-005**: O som toca num iPhone com a chave do modo silencioso ligada e num Android, no playtest.
- **SC-006**: O tempo para abrir o jogo no celular não aumenta de forma perceptível (nenhum arquivo de
  áudio a mais para baixar).
- **SC-007**: No playtest, os jogadores dizem que a música aumenta a tensão do chute e que o som não
  atrapalha nem fica alto demais.

## Assumptions

- O som é gerado por sintetizador no próprio navegador, no estilo do protótipo
  (`prototipo/musica.js`): som simples, de videogame, que combina com o visual de desenho animado.
- Lobby, votação, revelação (fora a cena do trouxa), placar e pódio ficam em silêncio nesta versão.
  Música ou fanfarra no pódio pode entrar depois, se pedida.
- Não há controle de volume no jogo: o volume é o do aparelho. O som do jogo é equilibrado para não
  ficar alto demais em relação a um volume normal.
- Cada aparelho toca o próprio som a partir do que ele recebe; diferenças de até cerca de 1 segundo
  entre aparelhos (atraso da rede) são aceitáveis.
- A preferência de som vale para o aparelho (navegador), não para o jogador nem para a sala.
- Animações reduzidas (`prefers-reduced-motion`) não desligam o som.
- O tique-taque do chute acompanha os bonecos suando nos últimos 10 segundos, que já existem.
