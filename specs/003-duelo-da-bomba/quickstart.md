# Quickstart: validar o Duelo da bomba

Como provar que a parte 3 funciona de ponta a ponta. Preparar o ambiente: igual ao
[quickstart da parte 1](../001-partida-basica/quickstart.md).

## Testes automáticos

```sh
npm test        # inclui testes/duelo.test.ts, regras.test.ts e visao.test.ts com os casos do duelo
npm run check   # svelte-check sem erros nem avisos
npm run build
```

Precisam passar, entre outros:

- grupos de empate: 1º, 2º e 3º com duelo; 4º em diante sem duelo; grupo que começa no 3º e passa
  dele; ordem do pior lugar para o melhor ([data-model.md](data-model.md), "Regras de cálculo");
- margem de 10% e dica "é mais"/"é menos"; chute repetido recusado;
- bomba explode entre 40 e 75 s de tempo aceso, contado com relógio falso, sem contar resposta do
  acerto, pausa e queda do dono;
- três ou mais duelistas: cada explosão tira um com a pior posição, a bomba nova começa no próximo;
- duelista que cai com a bomba: ela para; depois de 15 s, o anfitrião decide; "continuar" elimina e
  passa a bomba com pergunta nova; sobra um, ele vence;
- foto do duelo nunca tem o pavio nem a resposta fora da etapa `acerto`
  ([contrato](contracts/mensagens.md), "O que nunca sai antes da hora").

## Teste à mão (navegador)

1. `npm run dev` e abra 4 janelas (perfis diferentes ou anônimas). Crie a sala com **3 rodadas**.
2. **Empate no 1º:** combine os chutes para dois jogadores terminarem com os mesmos pontos no topo
   (ex.: os dois chutam o mesmo valor em todas as rodadas). Depois da última rodada, todos devem ver
   a abertura "EMPATE!" valendo o 1º lugar, e não o placar.
3. Na janela de quem está com a bomba, chute longe: todos veem o chute com "é mais" ou "é menos".
   Chute o mesmo número de novo: o jogo recusa. As outras janelas não têm campo de chute.
4. Acerte (até 10% da resposta): a resposta aparece por 2 s, a bomba passa e vem outra pergunta.
5. Espere a explosão (entre 40 e 75 s acesa): clarão, "BUM!", boneco arremessado, sem como pular. Em
   seguida, a tela do vencedor; o anfitrião toca para ir ao pódio, que mostra o vencedor em 1º e o
   outro em 2º, com os mesmos pontos.
6. **Queda:** repita até o duelo e desligue o Wi-Fi (ou feche a aba) de quem está com a bomba. Todos
   veem que a bomba espera por ele. Volte antes de 15 s: a bomba continua. Repita e espere 15 s: o
   anfitrião decide; "continuar" dá a vitória ao outro.
7. **Três empatados:** com 5 janelas, deixe três jogadores empatados no topo. Confira que a primeira
   explosão dá o 3º lugar, a segunda o 2º, e que o pódio sai sem empate.
8. **Espectador:** crie a sala com "anfitrião só assiste" e confira o duelo na tela da TV, com letras
   grandes e sem campo de chute.
