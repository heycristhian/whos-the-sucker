# Quickstart: validar personagens e foto

## Pré-requisitos

- `npm install`; servidor de desenvolvimento com `npm run dev` (http://localhost:3000 e o endereço da
  rede, para os celulares).
- 4 aparelhos ou abas. Para foto da câmera: um celular de verdade (iPhone e Android).
- Uma foto grande do celular, tirada deitada (para conferir a rotação), e um arquivo que não é imagem.

## Automático

```bash
npm test        # inclui testes/fotos.test.ts e o teste da lista de personagens
npm run check   # svelte-check sem erros
npm run build   # build sem erros
```

Esperado: tudo verde. Ver as garantias em [contracts/mensagens.md](contracts/mensagens.md).

## Cenários no navegador

1. **Personagens (US1):** na entrada, a grade mostra todos os personagens com nome, um marcado, sem
   rolar a página num celular em pé (ou com rolagem só da grade). Quatro abas entram, duas com o mesmo
   personagem. Numa rodada inteira, cada personagem aparece cinza, verde, suando, vermelho e apagado
   (derrubar uma aba), e na cena do trouxa e no duelo com cara de susto.
2. **Foto (US2):** numa aba, "Escolher foto" com a foto grande e deitada: a prévia aparece em pé e
   quadrada; entrar. As outras três abas veem a foto em até 3 segundos. Num celular, "Tirar foto" abre
   a câmera frontal. Escolher um arquivo que não é imagem: aviso, e a entrada continua com o personagem.
3. **Situação na foto (US2):** com a foto na mesa, conferir o contorno cinza, verde, laranja e
   vermelho, a gota de suor nos últimos 10 s, apagada quando a aba cai, o chapéu na cena do trouxa e o
   chamuscado na explosão do duelo (forçar empate: todos chutam igual).
4. **Lobby (US3):** trocar a foto e depois remover: as outras abas veem a troca e depois o personagem.
   Começar a partida: a opção de foto some.
5. **Privacidade (US4):** abrir uma segunda sala noutra aba: ela não recebe nenhuma foto da primeira
   (conferir no painel de rede do navegador: nenhum `fotoJogador` com id da outra sala). Derrubar e
   voltar uma aba com foto: a foto continua. Sair de vez: a foto some de todas as abas.
6. **TV (SC-006):** modo espectador na TV ou tela grande, a 3 m: dá para ler a situação de cada
   personagem e de cada foto.

## Script de navegador

Como nas partes 3 e 4: script puppeteer na pasta de rascunho que abre 4 abas, envia uma foto preparada
de um arquivo grande e girado, confere o tamanho quadrado (256 × 256) recebido em todas as abas e que
uma quinta aba noutra sala não recebe nada.
