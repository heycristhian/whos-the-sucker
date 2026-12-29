# Quickstart: validar os efeitos nas transições

## Pré-requisitos

- `npm run dev` (http://localhost:3000).
- Scripts de navegador no scratchpad (`navegador/`), com o espião de notas (research.md §5).

## Testes automáticos

```sh
npm test        # momentos, trilha sem fundo, mistura sem FUNDO
npm run check
npm run build
```

## Roteiro 1: momentos numa partida (US1)

4 abas, 3 rodadas, chutes diferentes (sem empate), até o pódio. Esperado em cada aba com som:

1. Lobby, votação, revelação, cena do trouxa, placar, pódio e pausa: nenhuma nota de música.
2. Cada rodada: `plim` ao aparecer a pergunta; `campainha` quando todos chutam (ou o tempo acaba).
3. Revelação: `tada`. Placar: `placar`. Pódio: `fanfarra`. Uma vez cada, em até 0,5 s.
4. Recarregar uma aba em cada tela: nenhum efeito de momento toca depois da recarga.

## Roteiro 2: ações (US2)

1. Lobby com 1 aba; entram mais 3: cada entrada toca `pop` nas abas que já estavam.
2. Chutar e votar numa aba: `clique` só nela.
3. Com a partida em andamento, uma 5ª aba entra (espectador atrasado): nenhum `pop`.

## Roteiro 3: volume

Disparar dois efeitos juntos (ex.: `campainha` e `clique`): pico abaixo do teto (0,95).

## Roteiro 4: playtest (dono)

No site, com robôs ou amigos: o jogo soa melhor sem o fundo e os efeitos marcam as viradas (SC-007).
