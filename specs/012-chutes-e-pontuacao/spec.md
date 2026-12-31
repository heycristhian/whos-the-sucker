# Feature Specification: Tela dos chutes e como pontuar

**Feature Branch**: `012-chutes-e-pontuacao`

**Created**: 2026-12-31

**Status**: Draft

**Input**: User description: "Parte 12: Tela dos chutes e como pontuar. (1) Depois da cena e do
resumo do trouxa entra uma tela nova, "Os chutes", antes do placar e também na última rodada, antes
do duelo ou do pódio: a pergunta, a resposta certa em destaque amarelo no topo e a lista de quem
chutou, do mais perto ao mais longe, com posição, avatar, nome, quanto faltou ou passou e o chute em
número grande; o mais perto em verde com "mais perto" e o trouxa em rosa com "trouxa" (versão A da
maquete, escolhida pelo dono). O botão do resumo do trouxa vira "VER OS CHUTES"; o da tela nova é
"VER PLACAR" (na última rodada, "VER O PÓDIO"). O placar ganha uma faixa amarela no topo com a
resposta certa. (2) O jogo explica como se ganha ponto: um cartão "Como pontuar" no lobby (1º mais
perto 3, 2º 2, 3º 1, na mosca +1, achou o trouxa +1) e um lembrete "+1 se acertar o trouxa" na
votação. Nada muda nas regras nem na pontuação."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Ver o chute de cada um (Priority: P1)

Hoje, depois da cena do trouxa, o jogo pula para o placar. A mesa vê quem foi o trouxa, mas não vê
de relance quem chegou perto, quem passou e por quanto; e na última rodada isso nunca aparece. A
tela "Os chutes" mostra todos com nome, do mais perto ao mais longe, para a mesa comentar e rir antes
de olhar os pontos.

**Why this priority**: é a melhoria principal, escolhida pelo dono na maquete.

**Independent Test**: jogar uma rodada com chutes variados, passar pela cena do trouxa e conferir a
ordem, os textos, as cores e o botão da tela nova; repetir na última rodada.

**Acceptance Scenarios**:

1. **Given** a resposta 5.571 e chutes 5.500, 5.700 e 15.000, **When** o anfitrião toca em "VER OS
   CHUTES" no resumo do trouxa, **Then** todos veem a pergunta, "RESPOSTA CERTA / 5.571 municípios" em
   amarelo e a lista: 1º (5.500, "faltou 71", verde, "mais perto"), 2º (5.700, "passou 129") e 3º
   (15.000, "passou 9.429", rosa, "trouxa").
2. **Given** a tela dos chutes numa rodada que não é a última, **When** o anfitrião toca em "VER
   PLACAR", **Then** o placar aparece como hoje.
3. **Given** a tela dos chutes na última rodada, **When** o anfitrião toca em "VER O PÓDIO", **Then** o
   jogo segue para o duelo (se houver empate) ou para o pódio, como hoje.
4. **Given** a revelação antes da cena do trouxa, **Then** nenhum aparelho recebe os chutes com nome:
   o suspense do trouxa continua igual.
5. **Given** um jogador que não é o anfitrião, **Then** ele vê a mesma lista e "Esperando o anfitrião
   seguir..." no lugar do botão.
6. **Given** um jogador que não chutou, **Then** ele não entra na lista; embaixo dela aparece "Não
   chutou: (nome)".

---

### User Story 2 - Lembrar a resposta certa no placar (Priority: P2)

No placar aparecem os chutes, mas a resposta certa já saiu da tela. Uma faixa no topo lembra a
resposta, para ninguém precisar perguntar.

**Why this priority**: pequeno e fazia parte da maquete aprovada.

**Independent Test**: chegar ao placar e conferir a faixa, com e sem unidade, com ano e numa rodada
sem chutes.

**Acceptance Scenarios**:

1. **Given** o placar de uma rodada com resposta 5.571 municípios, **Then** o topo mostra "Resposta
   certa: 5.571 municípios".
2. **Given** uma rodada em que ninguém chutou, **Then** a faixa também aparece.

---

### User Story 3 - Saber como se ganha ponto (Priority: P1)

Um grupo novo só descobre no placar que chegar perto vale ponto e que achar o trouxa também vale. O
lobby passa a explicar, e a votação lembra.

**Why this priority**: pedido do dono; vale para o primeiro minuto de qualquer grupo novo.

**Independent Test**: abrir o lobby como anfitrião, como jogador e como espectador (TV) e conferir o
cartão; chegar à votação e conferir o lembrete.

**Acceptance Scenarios**:

1. **Given** o lobby, **Then** todos os aparelhos mostram o cartão "Como pontuar" com: 1º mais perto 3,
   2º mais perto 2, 3º mais perto 1, na mosca +1 e achou o trouxa +1.
2. **Given** a votação e um jogador que ainda não votou, **Then** aparece "+1 ponto se acertar o
   trouxa" junto da pergunta "De quem é o pior chute?".
3. **Given** um jogador que já votou, ou uma rodada em que ninguém chutou, **Then** o lembrete não
   aparece.

---

### Edge Cases

- **Empate no mais perto:** todos os empatados ficam em verde, com a mesma posição; a seguinte é
  pulada, como na pontuação.
- **Empate no mais longe:** todos os empatados são trouxas e ficam em rosa.
- **Só um chutou, ou todos chutaram igual:** a pessoa é a mais perto e a trouxa ao mesmo tempo: linha
  rosa com os dois selos.
- **Ninguém chutou:** a tela não aparece, como a cena do trouxa; o anfitrião vai da revelação direto
  para o placar (ou pódio).
- **Acerto exato:** o texto é "na mosca!" no lugar de "faltou" ou "passou".
- **Pergunta de ano:** "3 anos antes" / "1 ano depois", com o ano sem ponto de milhar.
- **Critério proporção:** a ordem é por quantas vezes errou, então o texto usa a mesma conta ("2× menor",
  "1,8× maior"); assim a ordem da lista nunca parece errada. Erro menor que 1% aparece como "quase na
  mosca". Chute zero ou negativo é o mais longe possível e aparece como "longe demais".
- **Números muito compridos** (até 15 dígitos): o texto quebra ou encolhe dentro do cartão, sem cortar
  nem empurrar o nome para fora em 390 px.
- **16 jogadores:** a lista rola; o botão fica no fim.
- **Quem chutou e saiu da sala** continua na lista, com o chute.
- **Recarregar a página, cair e voltar** na tela nova: volta à mesma tela, sem rever a cena do trouxa.
- **Alguém sai na tela nova:** pausa e regra dos 4 valem como no placar; a rodada já conta.
- **Toque duplo** no botão: não pula o placar nem a rodada seguinte.
- **Partida parada (menos de 4):** o cartão "Como pontuar" também aparece no lobby.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Depois do resumo do trouxa DEVE haver a tela "Os chutes", em toda rodada em que alguém
  chutou, inclusive na última.
- **FR-002**: A tela DEVE mostrar a pergunta, a resposta certa com a unidade em destaque amarelo acima da
  lista e uma linha por jogador que chutou, do mais perto ao mais longe segundo o critério que valeu na
  rodada.
- **FR-003**: Cada linha DEVE ter posição, avatar, nome ("Você" para a própria pessoa), quanto errou e o
  chute em número grande.
- **FR-004**: Quanto errou DEVE seguir o critério que valeu: diferença ("faltou N" / "passou N"), ano
  ("N anos antes" / "N anos depois"), proporção ("N× menor" / "N× maior"), e "na mosca!" no acerto exato.
- **FR-005**: As linhas mais perto DEVEM ser verdes com o selo "mais perto" e as dos trouxas DEVEM ser
  rosa com o selo "trouxa"; quem é os dois tem a linha rosa e os dois selos.
- **FR-006**: Posições, mais perto e trouxas DEVEM ser os mesmos usados na pontuação e na cena.
- **FR-007**: Quem estava na mesa e não chutou DEVE aparecer só num aviso abaixo da lista.
- **FR-008**: Os chutes com nome NÃO DEVEM sair do servidor antes desta tela (fora o do trouxa, na cena).
  Os totais de pontos NÃO DEVEM ser enviados nesta tela.
- **FR-009**: O botão do resumo do trouxa DEVE ser "VER OS CHUTES"; o da tela nova, "VER PLACAR" ou, na
  última rodada, "VER O PÓDIO 🏆". Só o anfitrião vê os botões; os demais veem que estão esperando.
- **FR-010**: Pausa, volta, saída, regra dos 4 e proteção contra toque duplo DEVEM valer na tela nova
  como valem no placar.
- **FR-011**: O placar DEVE mostrar no topo "Resposta certa: (valor e unidade)".
- **FR-012**: O lobby DEVE mostrar a todos o cartão "Como pontuar" com os cinco jeitos de ganhar ponto.
- **FR-013**: A votação DEVE lembrar "+1 ponto se acertar o trouxa" a quem ainda não votou e a quem
  assiste, quando houve algum chute.
- **FR-014**: Regras, pontos e sons NÃO DEVEM mudar; a tela nova não tem música nem efeito próprio.
- **FR-015**: O REGRAS.md DEVE descrever a tela nova, a faixa do placar, o cartão e o lembrete.

### Key Entities

- **Linha dos chutes**: jogador, posição, chute, se é o mais perto e se é trouxa.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Em 100% das rodadas com chutes, a tela aparece uma vez entre o trouxa e o placar (ou o
  fim), e a ordem bate com os pontos de proximidade dados na rodada.
- **SC-002**: Em 100% das telas anteriores, nenhum aparelho recebe chute com nome além dos trouxas.
- **SC-003**: Em 390 px, com 4 e com 16 jogadores e com números de até 15 dígitos, nada fica cortado nem
  sai do cartão.
- **SC-004**: Uma partida completa com robôs (com e sem duelo no fim) termina sem travar e sem erro.
- **SC-005**: No playtest, um grupo novo sabe dizer como se ganha ponto antes da primeira votação.

## Assumptions

- O visual segue a versão A da maquete (regua16), aprovada pelo dono.
- A tela avança só pelo anfitrião, como as outras telas de resultado.
- O critério padrão, a pontuação e o banco de perguntas ficam como estão.
- Decididas sem perguntar, pois o dono estava dormindo: o texto da proporção e do ano, o aviso de quem
  não chutou e a linha rosa de quem é mais perto e trouxa ao mesmo tempo.
