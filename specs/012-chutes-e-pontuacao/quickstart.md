# Quickstart: validar a Parte 12

1. `npm test`, `npm run check`, `npm run build`.
2. `npm run dev` e, no scratchpad, `node navegador/chutes.mjs http://localhost:3000 <jogadores>` com 4 e com
   16: partida completa de 3 rodadas com Ana no navegador (390 px) e o resto robôs. Confere o cartão do
   lobby, o lembrete da votação, a tela dos chutes (ordem, textos, cores, nada fora do cartão), a faixa do
   placar, a última rodada até o pódio e o "jogar de novo". Salva fotos de cada tela.
3. Casos especiais no mesmo script: recarregar na tela nova, alguém sair nela, TV em pé e deitada, chute de
   15 dígitos, ninguém chutou, um só chutou.
4. Regressão: `momentos.mjs`, `minimizar.mjs` e `duelo-foco.mjs`, com o passo novo.
5. Playtest do dono, no computador e nos celulares da mesma rede (SC-005).

Tabela de textos: [research.md](research.md) §3. Mensagens: [contracts/mensagens.md](contracts/mensagens.md).
