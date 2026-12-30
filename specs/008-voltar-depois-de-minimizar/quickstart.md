# Quickstart: validar a Parte 8

Pré-requisitos: `npm run dev` (localhost:3000) e os scripts de navegador do scratchpad
(`navegador/minimizar.mjs`, que congela uma aba para simular minimizar).

## Roteiro 1 — Lobby (US1)

1. Criar sala com 4 abas. Congelar a aba de um jogador por 60 s: as outras veem o boneco apagado,
   e ele continua na lista. Descongelar: em até 5 s ele está no lobby, sem digitar nada.
2. Repetir com o anfitrião: o comando não muda de dono; ao voltar ele pode começar.
3. Com 5 na lista e 1 congelado, "Começar" funciona; com 4 e 1 congelado, não ("Faltam 1").
4. Começar com 1 congelado: depois de 15 s a sala pausa e o anfitrião decide, como hoje.
5. Congelar durante o chute por 30 s: volta ao lugar, como hoje.

## Roteiro 2 — Voltar com o mesmo nome (US2)

1. No lobby, o anfitrião remove um jogador. No aparelho dele aparece "Voltar para a sala (código)
   como (apelido)". Um toque: ele está no lobby, com o mesmo apelido e personagem.
2. Antes do toque, outro entra com o mesmo apelido: o toque mostra o aviso e abre o formulário.
3. A sala some (todos saem): o botão não aparece.

## Roteiro 3 — Som (US3)

1. Som ligado; congelar/esconder a página e voltar. Se o áudio não estiver rodando, aparece "Toque
   na tela para ligar o som"; um toque some com o aviso e o próximo efeito toca.
2. Com o som desligado no botão, o aviso não aparece.

## Roteiro 4 — Playtest (SC-006)

No Safari do iPhone: minimizar no lobby e na partida, por mais de 1 minuto, e voltar.

## Testes

`npm test`, `npm run check`, `npm run build`.
