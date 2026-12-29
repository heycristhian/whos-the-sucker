# Feature Specification: Som mais cheio

**Feature Branch**: `006-som-mais-cheio`

**Created**: 2026-12-28

**Status**: Draft

**Input**: User description: "Parte 6: Som mais cheio. Efeitos mais altos: todos os efeitos sonoros
de hoje (abertura, acerto, BUM, trouxa e os demais) passam a tocar mais ou menos no dobro do volume
atual, sem distorcer no celular. Som de fundo: as telas que hoje ficam em silêncio ganham uma música
de fundo leve e animada, no clima de programa de auditório da TV. São elas: lobby, votação,
revelação, placar e fim (pódio), e a pausa enquanto o jogo espera alguém. A música de fundo toca
mais baixa que os efeitos e que a música de tensão do chute e do duelo, que continuam como estão.
Quando a fase muda para o chute ou o duelo, o fundo dá lugar à música de tensão sem corte seco;
quando a fase volta, o fundo retorna. Quando toca um efeito, o fundo abaixa um pouco, como a música
já faz hoje. Volumes fixos: o botão de som continua só ligando e desligando tudo, e quem joga ajusta
pelo volume do próprio aparelho. Igual a hoje: tudo é gerado no próprio aparelho, sem arquivos de
áudio nem internet a mais, funciona no iPhone mesmo no modo silencioso e respeita o som desligado
guardado no aparelho."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Música de fundo onde hoje é silêncio (Priority: P1)

Hoje o jogo só tem música no chute e no duelo. No lobby, enquanto os amigos entram, e depois do
chute (votação, revelação, placar, pódio) fica tudo em silêncio, e o jogo parece vazio. Com esta
parte, essas telas ganham uma música de fundo leve e animada, no clima de programa de auditório da
TV. Ela é mais baixa que o resto: preenche o silêncio sem atrapalhar a conversa. Quando a rodada
começa, o fundo some aos poucos e entra a música de suspense do chute; quando o chute acaba, o fundo
volta. O mesmo vale para o duelo. Se o jogo pausa esperando alguém, o fundo toca na pausa.

**Why this priority**: é a queixa principal ("parece vazio"). Sozinha, já muda a sensação da partida
inteira.

**Independent Test**: partida com 4 aparelhos. Tocar na tela no lobby e ouvir o fundo. Começar a
rodada: o fundo some sem corte seco e entra a música do chute. Depois do chute, o fundo volta na
votação, na revelação e no placar. No fim da partida, o fundo toca no pódio. Derrubar um jogador
até a sala pausar: o fundo toca na pausa.

**Acceptance Scenarios**:

1. **Given** o som está ligado e o aparelho já recebeu um toque, **When** o aparelho está no lobby,
   na votação, na revelação, no placar, no fim (pódio) ou numa pausa, **Then** toca a música de fundo.
2. **Given** a música de fundo está tocando, **When** a fase muda para o chute ou o duelo, **Then** o
   fundo diminui até sumir em no máximo 1 segundo, sem corte seco, e a música de tensão daquela fase
   toca no lugar.
3. **Given** a fase de chute ou de duelo termina e o jogo vai para uma tela com fundo, **Then** o
   fundo volta, entrando aos poucos.
4. **Given** a música de fundo está tocando, **Then** ela soa claramente mais baixa que a música do
   chute e que os efeitos.
5. **Given** a música de fundo está tocando, **When** toca um efeito (ex.: a cena do trouxa), **Then**
   o fundo abaixa enquanto o efeito toca e volta ao normal depois.
6. **Given** o som está desligado naquele aparelho, **Then** a música de fundo não toca.
7. **Given** a música de fundo toca por vários minutos seguidos (lobby demorado), **Then** ela
   continua sem pausas, estalos ou acúmulo de som, e não fica cansativa (não repete um trecho curto
   demais).

---

### User Story 2 - Efeitos sonoros mais altos (Priority: P1)

Os efeitos de hoje (abertura do duelo, acerto no duelo, "BUM" e a cena do trouxa) ficam mais ou
menos no dobro do volume atual, para se destacarem da música e serem ouvidos numa sala com conversa.
O som continua limpo no alto-falante do celular, sem chiado nem distorção.

**Why this priority**: é o pedido direto do dono. É pequeno e independente da música de fundo.

**Independent Test**: num celular com o volume do aparelho fixo, gravar cada efeito antes e depois
da mudança e comparar: o novo é cerca do dobro mais alto e não tem distorção. Ouvir cada efeito com
a música de fundo e com a música do chute: o efeito se destaca.

**Acceptance Scenarios**:

1. **Given** o mesmo aparelho e o mesmo volume do aparelho, **When** toca qualquer um dos quatro
   efeitos, **Then** ele soa cerca do dobro do volume que tinha antes desta parte.
2. **Given** um efeito tocando no volume máximo do aparelho, **Then** o som não distorce (sem chiado,
   estalo ou som "estourado").
3. **Given** um efeito tocando junto com uma música (fundo, chute ou duelo), **Then** o efeito é
   claramente ouvido por cima.
4. **Given** as músicas do chute e do duelo, **Then** o volume delas continua igual ao de hoje.

---

### Edge Cases

- Quem entra ou recarrega no lobby ou na votação: depois do primeiro toque, o fundo começa.
- Troca rápida de telas (ex.: placar → chute em poucos segundos): nunca tocam duas músicas em volume
  cheio ao mesmo tempo; durante a troca, uma some enquanto a outra entra.
- O chute termina e o jogo espera alguns segundos antes da votação: o fundo pode voltar já nesse
  intervalo ou na votação, mas não pode ficar tocando junto com a música do chute em volume cheio.
- Pausa no meio do chute ou do duelo: a música de tensão para (como hoje) e o fundo toca na pausa;
  quando a pausa acaba, a música de tensão volta como hoje e o fundo some.
- A cena do trouxa e a explosão: a cena do trouxa acontece na revelação, então o fundo abaixa durante
  o efeito. A explosão acontece no duelo, onde não há fundo.
- Abertura do duelo: é parte do duelo, então o fundo já sumiu; só o efeito da abertura toca.
- Desligar o som com o fundo tocando: silêncio em até meio segundo (como hoje). Religar: o fundo volta
  se a tela atual tiver fundo.
- O jogador troca de app ou bloqueia a tela e volta: o fundo continua de onde o jogo está, sem tocar
  em dobro nem acumular som atrasado.
- O aparelho fica sem sinal: o fundo pode continuar tocando, porque não revela nada do jogo; ao
  reconectar, segue o que a tela mostrar.
- Tela inicial (antes de entrar numa sala) e tela de sala encerrada: sem fundo.
- Anfitrião que só assiste (TV), espectador atrasado e quem aguarda vaga: ouvem o mesmo que os
  jogadores naquela tela.

## Requirements *(mandatory)*

### Functional Requirements

**Música de fundo**

- **FR-001**: O jogo DEVE tocar uma música de fundo leve e animada, no clima de programa de auditório,
  no lobby, na votação, na revelação, no placar, no fim (pódio) e na pausa.
- **FR-002**: A música de fundo NÃO DEVE tocar na fase de chute, no duelo, na tela inicial nem na tela
  de sala encerrada.
- **FR-003**: A música de fundo DEVE ser mais baixa que a música do chute, que a música do duelo e que
  os efeitos.
- **FR-004**: Ao entrar no chute ou no duelo, o fundo DEVE sumir aos poucos em no máximo 1 segundo; ao
  voltar para uma tela com fundo, ele DEVE entrar aos poucos. Nunca DEVEM tocar duas músicas em volume
  cheio ao mesmo tempo.
- **FR-005**: Enquanto toca um efeito, o fundo DEVE abaixar e depois voltar ao volume normal.
- **FR-006**: A música de fundo DEVE poder tocar por tempo indefinido sem pausas, estalos ou acúmulo
  de som, com variação suficiente para não repetir um trecho curto o tempo todo.
- **FR-007**: A música de fundo DEVE seguir as regras de som que já existem: começa no primeiro toque,
  respeita o botão de som e a escolha guardada no aparelho, toca no iPhone com o modo silencioso e,
  ao voltar de segundo plano, segue o que a tela mostra sem acumular som atrasado.

**Efeitos**

- **FR-008**: Os quatro efeitos (abertura do duelo, acerto no duelo, "BUM" e cena do trouxa) DEVEM
  tocar cerca do dobro do volume de antes desta parte.
- **FR-009**: Nenhum som do jogo DEVE distorcer no alto-falante do celular, mesmo com o volume do
  aparelho no máximo e com efeito e música tocando juntos.
- **FR-010**: O volume da música do chute e o da música do duelo DEVEM continuar como estão hoje.

**Controles**

- **FR-011**: O botão de som DEVE continuar ligando e desligando todo o som do aparelho (efeitos e
  músicas, inclusive a de fundo). Não há controle de volume no jogo: quem joga usa o volume do
  aparelho.

**Geral**

- **FR-012**: Todo o som DEVE continuar sendo gerado no próprio aparelho, sem baixar arquivos de
  áudio.
- **FR-013**: O som de cada aparelho DEVE continuar dependendo só do que aquele aparelho já mostra na
  tela; esta parte NÃO DEVE exigir nenhuma informação nova do servidor (Princípio IV).
- **FR-014**: O REGRAS.md DEVE descrever a música de fundo e os efeitos mais altos.

### Key Entities

- **Música de fundo**: a terceira música do jogo, ao lado da do chute e da do duelo. Leve e animada,
  mais baixa que as outras, toca nas telas sem música de tensão. No máximo uma música toca em volume
  cheio de cada vez.
- **Efeito**: os mesmos quatro de hoje, agora mais altos.
- **Preferência de som**: a mesma de hoje (ligado ou desligado, guardada no aparelho); vale também
  para o fundo.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Em 100% das telas de lobby, votação, revelação, placar, pódio e pausa, com o som ligado,
  o fundo está tocando em até 1 segundo depois de a tela aparecer (ou do primeiro toque).
- **SC-002**: Em 100% das entradas no chute e no duelo, o fundo some em até 1 segundo, sem corte seco
  e sem duas músicas em volume cheio juntas.
- **SC-003**: Numa gravação no mesmo aparelho e volume, cada efeito fica cerca do dobro mais alto que
  antes (entre 1,7 e 2,3 vezes), sem nenhum trecho distorcido.
- **SC-004**: Numa gravação, o fundo fica claramente abaixo da música do chute (no máximo metade do
  volume dela).
- **SC-005**: O lobby pode ficar 10 minutos com o fundo tocando sem estalos, travadas ou aumento de
  atraso no jogo.
- **SC-006**: As mensagens que os aparelhos recebem do servidor continuam iguais às da parte 5, e o
  tempo para abrir o jogo no celular não aumenta de forma perceptível.
- **SC-007**: No playtest, os jogadores dizem que o jogo não parece mais vazio, que os efeitos se
  ouvem bem e que o fundo não atrapalha a conversa.

## Assumptions

- O fundo é gerado por sintetizador no próprio aparelho, no mesmo estilo das músicas de hoje: som
  simples, de videogame, combinando com o visual de desenho animado.
- "Cerca do dobro" é a referência para os efeitos; o volume final é ajustado de ouvido no playtest,
  desde que não distorça.
- Uma única música de fundo serve para todas as telas listadas (o dono escolheu um clima só, de
  programa de auditório). Climas diferentes por tela ficam para depois, se pedidos.
- Esta parte muda a decisão da parte 4 de deixar lobby, votação, revelação, placar e pódio em
  silêncio.
- O volume do aparelho é o controle de volume; o jogo não terá barras de volume nem um botão separado
  para a música.
- A preferência de som vale para o aparelho (navegador), como hoje.
