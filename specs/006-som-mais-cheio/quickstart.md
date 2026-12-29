# Quickstart: validar o som mais cheio

## Pré-requisitos

- `npm install` feito; servidor de desenvolvimento com `npm run dev` (http://localhost:3000).
- Scripts de navegador no scratchpad (`navegador/`, puppeteer-core com o Chrome instalado), como nas
  partes anteriores. O de som é o `navegador/som.mjs`, com o medidor de volume (research.md §8).

## Testes automáticos

```sh
npm test        # inclui trilha (fundo), mistura e composição do fundo
npm run check
npm run build
```

Esperado: tudo verde. Nenhum teste do servidor muda (o servidor não é tocado).

## Roteiro 1: fundo nas telas certas (US1)

4 abas numa sala. Tocar em cada aba. Esperado, pelos registros do `som.mjs`:

1. Lobby: notas do fundo em até 1 s.
2. Começar: o ganho do fundo desce até ~0 em até 1 s; a música do chute começa na hora.
3. Todos chutam: o chute para; o fundo volta na votação, subindo aos poucos.
4. Revelação, cena do trouxa (fundo abaixado durante o efeito), placar: fundo tocando.
5. Fim da partida (pódio): fundo tocando.
6. Derrubar um jogador até a sala pausar no meio do chute: a música do chute para e o fundo toca;
   na volta, o fundo some e a tensão volta.
7. Desligar o som numa aba: silêncio em até 0,5 s; religar: o fundo volta.

## Roteiro 2: efeitos mais altos (US2)

1. Medir cada efeito na `main` (antes) e nesta branch (depois), no mesmo Chrome.
2. Esperado: abertura, acerto e trouxa com média de volume (RMS) entre 1,7 e 2,3 vezes a de antes;
   BUM mais alto e registrado à parte (research.md §2); nenhum pico acima de 1,0.
3. Músicas do chute e do duelo: média de volume igual à de antes (diferença menor que 5%).

## Roteiro 3: fundo mais baixo e sem cansar

1. Média de volume do fundo ≤ metade da do chute nos primeiros 10 s da rodada (SC-004).
2. Lobby parado 10 minutos com o fundo: nenhum erro no console, nenhum atraso acumulado nas notas
   agendadas (SC-005).

## Roteiro 4: playtest (dono)

iPhone (com o modo silencioso ligado) e Android, numa mesa de verdade: o jogo não parece vazio, os
efeitos se ouvem bem por cima da conversa e o fundo não atrapalha (SC-007).
