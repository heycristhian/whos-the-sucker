# Quickstart: validar entradas e saídas

Comandos, pré-requisitos e como abrir no celular: [quickstart da parte 1](../001-partida-basica/quickstart.md).
Mensagens em [contracts/mensagens.md](contracts/mensagens.md); estados em [data-model.md](data-model.md).

## Mudança importante para testar no computador

Agora o aparelho é lembrado pelo navegador, não pela aba. **Várias abas do mesmo navegador são o
mesmo jogador.** Para simular vários jogadores num computador, use para cada um:

- uma janela anônima nova (Chrome: Ctrl+Shift+N); todas as janelas anônimas abertas dividem a mesma
  identidade, então serve para **um** jogador a mais; ou
- um perfil diferente do Chrome, ou outro navegador (Edge, Firefox).

O mais simples: um celular por jogador, ou um perfil do Chrome por jogador.

## Como simular queda de sinal

- **No celular:** ligue o modo avião e desligue depois.
- **No computador:** nas ferramentas do navegador (F12) → Rede → "Offline", e volte para "Sem
  limitação".
- **Fechar a aba:** feche e abra o link da sala de novo.

## Roteiro de validação

| # | Faça | Esperado | Cobre |
|---|---|---|---|
| 1 | `npm test` e `npm run check` | tudo passa | SC-004, SC-006 |
| 2 | Partida com 4; um fica offline por 10 s durante o chute | boneco apagado; ele volta sozinho no mesmo lugar e ainda pode chutar | US1, SC-001 |
| 3 | Um fecha a aba e abre o link de novo | volta direto, sem apelido, com os pontos | US1, SC-002 |
| 4 | Um fica offline por mais de 15 s | o jogo pausa; o anfitrião vê "esperar ou continuar" | US1, FR-003 |
| 5 | Um sai de propósito durante a votação; o anfitrião espera e depois desiste | pausa na hora, cronômetro parado; ao desistir, segue sem ele | US2 |
| 6 | O anfitrião remove alguém; o removido toca em "Voltar para a sala" | sai, vê o aviso; volta com os pontos | US2, FR-013 |
| 7 | O anfitrião sai | todos veem o novo anfitrião, que consegue avançar | US2, SC-004 |
| 8 | Com 4, um sai e o anfitrião continua no meio do chute | todos no lobby, partida parada; a rodada não contou | US3, FR-016a |
| 9 | Entra um novo e o anfitrião retoma | rodada seguinte, pontos mantidos | US3 |
| 10 | Repita o 8 na última rodada | vai direto ao pódio | US3, FR-019 |
| 11 | Na partida parada, o anfitrião encerra | pódio com os pontos até ali | FR-018a |
| 12 | Com a partida em andamento, entre com um aparelho novo | fica assistindo, sem campos e sem segredos; no "jogar de novo" vira jogador | US4 |
| 13 | Desligue um celular; noutro navegador abra o link e toque no boneco dele; aprove | volta com os pontos em menos de 30 s; o aparelho antigo, ao religar, vê "lugar assumido" | US5, SC-005 |
| 14 | Leia as mensagens (Rede → WS) de quem voltou e do atrasado | nada antes da hora | SC-006 |
| 15 | No lobby, um fica offline por 20 s | some da lista e não conta para começar | FR-006 |
