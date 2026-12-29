# Feature Specification: Efeitos nas transições

**Feature Branch**: `007-efeitos-de-transicao`

**Created**: 2026-12-29

**Status**: Draft

**Input**: User description: "Parte 7: Efeitos nas transições. Tirar a música de fundo da parte 6:
lobby, votação, revelação, cena do trouxa, placar, pódio e pausa voltam a ficar sem música. Os
efeitos mais altos da parte 6 e as músicas de tensão do chute e do duelo continuam como estão. No
lugar do fundo, efeitos curtos marcam os momentos do jogo, em todos os aparelhos da sala: um "plim"
quando a rodada começa e a pergunta aparece; uma campainha quando o chute acaba (tempo esgotado ou
todos chutaram), abrindo a votação; um "ta-dã" quando a resposta certa aparece na revelação; um som
quando o placar aparece; e uma fanfarra de vitória quando o pódio aparece no fim da partida. Ações
do jogador: um clique de confirmação curtinho só no aparelho de quem chutou ou votou; e um "pop" em
todos os aparelhos quando alguém entra no lobby (quem entra no meio da partida como espectador
atrasado não faz barulho). Os efeitos são curtos (até cerca de 2 segundos; a fanfarra pode ir até 4)
e tocam uma vez por momento: não tocam de novo para quem recarrega a página já naquela tela, nem
atrasados para quem ligou o som depois. Se o momento chegar enquanto já toca outro efeito, os dois
soam juntos sem estourar. Igual a hoje: tudo gerado no próprio aparelho, sem arquivos de áudio;
respeita o botão de som; funciona no iPhone no modo silencioso; e o som usa só o que o aparelho já
mostra na tela, sem adiantar segredo."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Efeitos que marcam os momentos do jogo, sem música de fundo (Priority: P1)

O dono jogou com a música de fundo da parte 6 e não gostou. Ela sai: lobby, votação, revelação,
cena do trouxa, placar, pódio e pausa voltam a ficar sem música. No lugar, cada virada importante
da partida ganha um efeito curto, que toca em todos os aparelhos da sala ao mesmo tempo: um "plim"
quando a pergunta aparece, uma campainha quando o chute acaba e a votação abre, um "ta-dã" quando a
resposta certa aparece, um som quando o placar aparece e uma fanfarra quando o pódio aparece. Assim
o jogo tem som nos momentos que importam, sem nada tocando sem parar.

**Why this priority**: é o que o dono pediu depois do playtest: tirar o fundo e marcar as
transições. Sozinha, essa história já entrega o novo jeito de soar do jogo.

**Independent Test**: partida com 4 aparelhos até o pódio. Conferir que nenhuma música toca no
lobby, na votação, na revelação, no placar, no pódio e na pausa; e que cada um dos cinco momentos
toca o seu efeito uma vez, em todos os aparelhos.

**Acceptance Scenarios**:

1. **Given** o som está ligado, **When** o aparelho está no lobby, na votação, na revelação, na cena
   do trouxa, no placar, no pódio ou numa pausa, **Then** nenhuma música toca.
2. **Given** uma rodada começa, **When** a pergunta aparece, **Then** toca o "plim" em todos os
   aparelhos, junto com o começo da música do chute.
3. **Given** a fase de chute, **When** o tempo acaba ou todos chutam, **Then** toca a campainha em
   todos os aparelhos, uma vez só.
4. **Given** a revelação, **When** a resposta certa aparece, **Then** toca o "ta-dã".
5. **Given** a revelação ou a cena do trouxa termina, **When** o placar aparece, **Then** toca o som
   do placar.
6. **Given** a última rodada (e o duelo, se houver), **When** o pódio aparece, **Then** toca a
   fanfarra de vitória.
7. **Given** um aparelho recarrega a página já numa dessas telas, **Then** o efeito daquele momento
   não toca de novo.
8. **Given** o som estava desligado ou ainda não liberado quando o momento passou, **When** o som é
   ligado depois, **Then** o efeito daquele momento não toca atrasado.
9. **Given** os efeitos já existentes (abertura do duelo, acerto, BUM, cena do trouxa) e as músicas
   do chute e do duelo, **Then** continuam iguais aos da parte 6.

---

### User Story 2 - Som das ações do jogador (Priority: P2)

Quando o jogador manda o chute ou o voto, o próprio aparelho faz um clique curtinho de confirmação,
para ele saber que foi. Os outros aparelhos não ouvem esse clique. No lobby, cada vez que alguém
entra na sala, todos os aparelhos fazem um "pop", e quem está esperando percebe que a turma está
chegando.

**Why this priority**: dá retorno ao toque e anima a espera do lobby, mas o jogo funciona sem isso.

**Independent Test**: num lobby com 1 aparelho, entrar com mais 3: cada entrada faz "pop" em quem
já está na sala. Na partida, chutar e votar num aparelho: só ele faz o clique.

**Acceptance Scenarios**:

1. **Given** o jogador manda um chute aceito, **Then** o aparelho dele toca o clique de confirmação;
   os outros não.
2. **Given** o jogador manda um voto aceito, **Then** o aparelho dele toca o clique de confirmação;
   os outros não.
3. **Given** um chute ou voto recusado (ex.: tempo já acabou), **Then** o clique não toca.
4. **Given** a sala está no lobby, **When** um jogador novo entra, **Then** todos os aparelhos que já
   estavam na sala tocam o "pop".
5. **Given** a partida está em andamento, **When** alguém entra como espectador atrasado, **Then**
   nenhum "pop" toca.
6. **Given** um jogador que caiu reconecta no lobby, **Then** não toca "pop" (não é gente nova).

---

### Edge Cases

- Dois momentos muito próximos (ex.: o último chute fecha a rodada e a campainha toca enquanto o
  clique ainda soa): os dois soam juntos, sem estourar.
- Vários jogadores entram no lobby quase juntos: um "pop" por entrada, sem estourar; se a foto que o
  aparelho recebe já trouxer várias entradas de uma vez, um "pop" só basta.
- Rodada sem chutes: a campainha toca quando o tempo acaba; a revelação toca o "ta-dã" com a
  resposta certa, e não há cena do trouxa.
- Partida que termina com duelo: o pódio aparece depois do vencedor do duelo e a fanfarra toca aí.
- Partida parada pelo anfitrião (volta ao lobby): nenhuma fanfarra.
- Pausa no meio do chute: ao voltar, a campainha não toca de novo e o "plim" não toca de novo.
- Anfitrião que só assiste (TV), espectador atrasado e quem aguarda vaga: ouvem os efeitos dos
  momentos como todos; não fazem clique (não chutam nem votam).
- O aparelho fica sem sinal e volta: não toca os efeitos dos momentos que perdeu.

## Requirements *(mandatory)*

### Functional Requirements

**Fim do fundo**

- **FR-001**: A música de fundo da parte 6 DEVE deixar de existir. Lobby, votação, revelação, cena do
  trouxa, placar, pódio e pausa NÃO DEVEM ter música.
- **FR-002**: As músicas do chute e do duelo, os quatro efeitos de antes e o volume deles DEVEM
  continuar como na parte 6.

**Efeitos dos momentos (todos os aparelhos)**

- **FR-003**: Ao aparecer a pergunta de uma rodada, DEVE tocar o "plim".
- **FR-004**: Quando o chute acaba (tempo esgotado ou todos chutaram), DEVE tocar a campainha.
- **FR-005**: Quando a resposta certa aparece na revelação, DEVE tocar o "ta-dã".
- **FR-006**: Quando o placar aparece, DEVE tocar o som do placar.
- **FR-007**: Quando o pódio aparece no fim da partida, DEVE tocar a fanfarra de vitória.

**Efeitos das ações**

- **FR-008**: Chute ou voto aceito DEVE tocar um clique de confirmação só no aparelho de quem
  chutou ou votou.
- **FR-009**: Um jogador novo entrando na sala durante o lobby DEVE tocar um "pop" em todos os
  aparelhos que já estavam na sala. Espectador atrasado e reconexão NÃO DEVEM tocar "pop".

**Regras de todos os efeitos**

- **FR-010**: Cada efeito DEVE tocar uma única vez por momento em cada aparelho. Quem recarrega a
  página já naquela tela, liga o som depois ou volta sem sinal NÃO DEVE ouvir o efeito atrasado.
- **FR-011**: Os efeitos novos DEVEM ser curtos: até cerca de 2 segundos; a fanfarra, até 4.
- **FR-012**: Efeitos que se sobrepõem DEVEM soar juntos sem distorcer.
- **FR-013**: O som DEVE continuar gerado no próprio aparelho, sem arquivos de áudio; respeitar o
  botão de som e a escolha guardada; e tocar no iPhone no modo silencioso.
- **FR-014**: O som de cada aparelho DEVE depender só do que aquele aparelho já mostra na tela. Esta
  parte NÃO DEVE exigir nenhuma informação nova do servidor (Princípio IV).
- **FR-015**: O REGRAS.md DEVE descrever os efeitos novos e o fim da música de fundo.

### Key Entities

- **Momento**: uma virada da partida que o aparelho percebe pela mudança do que mostra na tela
  (pergunta nova, chute encerrado, resposta certa, placar, pódio, jogador novo no lobby). Cada um tem
  o seu efeito e toca uma vez.
- **Efeito**: som curto gerado no aparelho. Passam a ser nove: os quatro de antes (abertura, acerto,
  BUM, trouxa) e cinco dos momentos (plim, campainha, ta-dã, placar, fanfarra), mais o clique e o pop
  das ações.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Numa partida de teste até o pódio, 0 notas de música tocam fora do chute e do duelo.
- **SC-002**: Em 100% dos momentos da partida de teste, o efeito certo toca uma vez em cada aparelho
  com som, em até 0,5 s depois de a tela mudar.
- **SC-003**: Ao recarregar a página em cada uma das telas dos momentos, 0 efeitos tocam de novo.
- **SC-004**: O clique de confirmação toca em 100% dos chutes e votos aceitos, só no aparelho de quem
  agiu; o "pop" toca em 100% das entradas no lobby e em 0 das entradas de espectador atrasado.
- **SC-005**: Nenhum pico de som passa do máximo, nem com dois efeitos juntos.
- **SC-006**: As mensagens que os aparelhos recebem do servidor continuam iguais às da parte 6.
- **SC-007**: No playtest, o dono diz que o jogo soa melhor que com a música de fundo e que os
  efeitos ajudam a perceber as viradas da partida.

## Assumptions

- Os efeitos novos seguem o estilo dos de hoje (sintetizador simples, de videogame) e o volume deles
  fica no nível dos efeitos da parte 6.
- O "plim" toca junto com o começo da música do chute; a música não espera o efeito.
- A campainha marca o fim do chute; a tela de votação aparece logo depois, sem efeito próprio.
- O som do placar é curto e animado (ex.: notas subindo), diferente do "ta-dã" da resposta.
- O pódio ao fim do duelo também toca a fanfarra (é a mesma tela).
- O clique é decidido no próprio aparelho, pela resposta de "aceito" do servidor, que já existe.
- Esta parte desfaz a música de fundo da parte 6; a decisão de deixar as telas sem música volta a
  valer, agora com os efeitos dos momentos.
