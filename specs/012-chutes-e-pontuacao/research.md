# Research: Tela dos chutes e como pontuar

## §1 Fase no servidor, não só na tela

- **Decisão:** fase nova `distancias`, comandada pelo anfitrião.
- **Por quê:** todos veem a mesma coisa ao mesmo tempo, quem recarrega volta à tela certa, e o chute com
  dono só sai do servidor na hora (Princípio IV). O nome não é `chutes` para não ser confundido com a
  fase `chute` no código.
- **Alternativas:** mostrar dentro do resumo do trouxa (tela comprida demais, e entregaria os dados
  durante a cena); trocar de tela só no aparelho (cada um veria uma coisa).

## §2 Uma conta só para posição, pontos e trouxa

- **Decisão:** `posicoesPorDistancia(chutes, pergunta, criterio)` em `regras.ts` devolve a lista ordenada
  com a posição (1 + quantos ficaram estritamente mais perto). `pontuarRodada` passa a usá-la.
- Empatados ficam na ordem de entrada (id), como no placar.
- "Mais perto" = posição 1. "Trouxa" = lista já guardada no resultado da rodada.

## §3 Texto de quanto errou

| Situação | Texto |
|---|---|
| acerto exato | `na mosca!` |
| diferença | `faltou 71` · `passou 129` |
| ano | `3 anos antes` · `1 ano depois` |
| proporção | `2× menor` · `1,8× maior` |
| proporção, erro menor que 1% | `quase na mosca` |
| proporção, chute ≤ 0 | `longe demais` |

- Na proporção, "faltou 50" (chute 50) viria depois de "passou 80" (chute 180) com resposta 100, e a
  lista pareceria fora de ordem. Usar a mesma conta do critério evita isso, e as palavras são as que o
  lobby já usa para explicar a proporção.
- A subtração é arredondada a 9 casas, como nas regras, para 4,6 − 4,5 dar 0,1.

## §4 Desenho

- Versão A da maquete: grade de 4 colunas (posição, avatar, nome e texto, chute grande).
- Chute de até 15 dígitos: a fonte do número diminui conforme o tamanho do texto e, no limite, quebra
  dentro da coluna, que tem largura máxima.
- O avatar mantém o desenho das outras telas; o trouxa usa o laranja com susto, como no resumo.
- Linha do próprio jogador: "Você" no nome e contorno mais grosso, sem trocar as cores com significado.

## §5 Cartão "Como pontuar"

- Lê as constantes da pontuação (`PONTOS_POR_POSICAO`, `PONTO_NA_MOSCA`, `PONTO_DO_VOTO`): se o valor mudar,
  o texto muda junto.
- Fica logo abaixo da lista "Na sala", na primeira coluna: aparece para todos, sem empurrar os controles do
  anfitrião na TV.

## §6 Som

- Nada novo: o efeito do placar continua tocando ao entrar no placar. `momentos.ts` e `trilha.ts` já tratam
  uma fase desconhecida como silêncio; os testes passam a cobrir a fase nova.
