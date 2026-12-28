# Quickstart: Som

## Pré-requisitos

- `npm install` feito; `npm run dev` rodando (http://localhost:3000 e o IP da rede para celulares).
- Para os roteiros de navegador: os scripts do scratchpad (puppeteer-core + Chrome instalado), com o
  registro de sons descrito em research.md §10.

## Verificações automáticas

```text
npm test          # inclui testes/trilha.test.ts
npm run check     # svelte-check sem erros
npm run build
```

## Roteiros

1. **Música do chute**: 4 aparelhos, tocar na tela, começar. Esperado: música começa em até 1 s,
   intervalo entre batidas diminui e o tom sobe ao longo dos 30 s, tique-taque nos últimos 10 s,
   silêncio ao acabar o tempo (US1).
2. **Todos chutaram**: na rodada seguinte, todos chutam cedo. Esperado: música para em até 0,5 s.
3. **Pausa**: um jogador fecha a aba por 15 s. Esperado: silêncio durante a pausa; ao continuar, a
   música volta na tensão do tempo que faltava.
4. **Botão**: desligar num aparelho. Esperado: silêncio em até 0,5 s nele, os outros seguem; recarregar
   continua desligado; religar volta na situação atual (US2).
5. **Primeiro toque**: abrir o link sem tocar e esperar a rodada. Esperado: silêncio; ao tocar, a
   música entra já na tensão atual.
6. **Duelo**: todos chutam o mesmo número até o fim. Esperado: efeito da abertura (some ao pular),
   música constante durante a pergunta (andamento e tom iguais do começo ao "BUM"), efeito no acerto
   com a música parada por 2 s, "BUM" na explosão, silêncio na tela do vencedor (US3).
7. **Cena do trouxa**: revelar. Esperado: efeito; pular corta só naquele aparelho (US4).
8. **iPhone no silencioso** (playtest, SC-005): chave do silencioso ligada, som do jogo ligado.
   Esperado: ouve a música.
9. **Segredo**: comparar as mensagens recebidas antes e depois da parte 4: iguais (SC-004).
