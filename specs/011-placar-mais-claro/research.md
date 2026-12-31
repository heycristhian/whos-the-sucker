# Research: Placar mais claro

## §1 Por que confunde

- Hoje: "chutou 32: +3 1º mais perto, +1 na mosca, +1 achou o trouxa" ao lado de "15". A linha soma
  5, o número diz 15: parece conta errada. O número é o total; a linha é só a rodada.
- **Decisão:** dizer o ganho da rodada com todas as letras ("ganhou +5 agora") e rotular o número
  ("TOTAL"). Alternativas vistas na maquete: selos coloridos (Opção B), mais visual mas mais alta; o
  dono escolheu o texto (Opção A).

## §2 Textos

- 1ª linha: `chutou X` ou `não chutou`, " · ", `ganhou +N agora` (N > 0) ou `não pontuou agora`.
- 2ª linha: cada motivo como `+pontos texto`, unidos por " · ", na ordem que o servidor manda. Some
  quando não há motivos.
- Quem não chutou pode pontuar pelo voto: "não chutou · ganhou +1 agora" / "+1 achou o trouxa".
- O chute continua formatado por `numero(valor, ano)`.

## §3 Espaço

- O cartão hoje tem nome + uma linha pequena. Passa a ter nome + uma linha + (às vezes) outra: no
  máximo uma linha pequena a mais. O total ganha "TOTAL" em letra miúda embaixo, sem alargar a coluna.
- Texto longo quebra dentro da coluna do meio (`1fr`, com `min-width: 0`), sem empurrar o total.

## §4 Validação

- Vitest de `descreverLinha` com os quatro perfis do spec.
- Navegador: rodada com perfis variados; conferir textos, soma = "+N" e foto em 390 px com 16
  jogadores.
