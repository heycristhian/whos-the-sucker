# Research: Personagens e foto

Decisões técnicas da parte 5. Cada item: decisão, por quê e o que foi descartado.

## 1. A foto viaja separada da foto do estado

- **Decisão:** a imagem NÃO entra na mensagem `estado`. Ela vai num evento próprio, `fotoJogador`,
  enviado uma vez a cada aparelho da sala quando a foto muda, e todas de uma vez a quem entra,
  retoma ou reconecta. A mensagem `estado` só ganha, em cada jogador, um número `foto` (versão)
  ou `null`.
- **Por quê:** a mensagem `estado` é reenviada a todos os aparelhos a cada mudança (cada chute,
  voto, segundo de pausa). Com 16 fotos de ~15 KB, cada envio passaria de 240 KB para todo mundo,
  dezenas de vezes por rodada. Separada, cada foto viaja uma vez por aparelho (SC-003).
- **Descartado:** foto dentro de `JogadorVisivel` (pesado demais); servir as fotos por endereço HTTP
  (`/foto/<sala>/<id>`): precisaria de autenticação por token na URL e cache controlado, para algo
  que o canal em tempo real já resolve com a sala certa (FR-018).

## 2. Formato e tamanho da foto

- **Decisão:** JPEG quadrado de **256 × 256** px, qualidade 0,8 (em geral 12 a 25 KB). O servidor
  aceita até **64 KB** e confere: começa com a assinatura do JPEG (`FF D8 FF`), e o cabeçalho de
  quadro (SOF) diz largura e altura iguais e no máximo 256. Fora disso, recusa com `fotoInvalida`.
- **Por quê:** o maior lugar em que a foto aparece é a cena do trouxa (130 px) e, na TV, o modo
  espectador aumenta tudo até ~1,5×: 256 px fica nítido inclusive em telas de alta densidade.
  JPEG é o único formato que todos os navegadores-alvo sabem gerar no canvas (o Safari não gera
  WebP). Conferir o cabeçalho é barato e impede que alguém use a foto para mandar outra coisa ou
  pesar a sala (FR-021).
- **Descartado:** PNG (5 a 10× maior para foto); WebP (não sai do canvas no Safari); decodificar a
  imagem no servidor (precisaria de biblioteca nativa: complexidade sem ganho, Princípio VII).

## 3. Preparar a foto no aparelho

- **Decisão:** função `prepararFoto(arquivo) → Blob` em `cliente/src/foto.ts`: abre o arquivo como
  imagem do navegador, recorta o maior quadrado central, desenha num canvas de 256 × 256 e exporta
  JPEG 0,8. Se o resultado passar de 64 KB (raro), repete com qualidade menor.
- **Por quê:** os navegadores atuais (Safari 13.1+, Chrome 81+) já aplicam a orientação gravada
  pela câmera (EXIF) ao desenhar a imagem, então a foto sai em pé sem ler EXIF à mão (FR-008). No
  iPhone, escolher da fototeca com `accept="image/*"` já entrega JPEG (o sistema converte HEIC).
- **Descartado:** biblioteca de recorte/edição (o recorte central atende a spec; Princípio VII);
  deixar o jogador mover o recorte (fora do escopo pedido).

## 4. Câmera e galeria

- **Decisão:** dois botões: **"📷 Tirar foto"** (`<input type="file" accept="image/*"
  capture="user">`, abre a câmera frontal no celular) e **"🖼️ Escolher foto"** (`accept="image/*"`,
  abre galeria/arquivos). Onde não há câmera (computador, TV), o "Tirar foto" abre o seletor de
  arquivo, e o jogo segue funcionando.
- **Por quê:** é o pedido do dono (tirar na hora e carregar). O seletor do sistema não pede
  permissão de câmera ao site, não precisa de HTTPS e funciona igual no Safari e no Chrome.
- **Descartado:** câmera ao vivo dentro do jogo (`getUserMedia`): exige HTTPS, permissão e uma tela
  própria de câmera; mais código e mais pontos de falha (FR-014).

## 5. Quando a foto é enviada

- **Decisão:** o jogador entra primeiro (pedido `entrarSala`/`criarSala` sem foto) e, logo depois,
  o aparelho envia a foto com o pedido novo `definirFoto`. Se a foto falhar, ele já está dentro,
  com o personagem, e vê um aviso para tentar de novo no lobby.
- **Por quê:** a foto nunca impede a entrada (FR-014, edge case "conexão cai no meio do envio"). E
  o mesmo pedido serve para trocar e remover no lobby (US3).
- **Quem pode `definirFoto`:** o jogador na fase `lobby` (inclusive lobby de partida parada) e o
  espectador atrasado (entrou com a partida em andamento: ainda não joga, vira jogador no próximo
  lobby levando a foto). Com a partida em andamento, o jogador recebe `partidaEmAndamento`.
- **Descartado:** foto dentro de `entrarSala` (uma falha de envio barraria a entrada).

## 6. Onde a foto mora e quando some

- **Decisão:** campo `foto: Uint8Array | null` no `Jogador` e no `Espectador` (só os atrasados, que
  têm apelido), mais `versaoFoto`. Some quando o jogador sai da lista, quando fica `fora` por
  **saiu** ou **removido**, e quando a sala é apagada (o objeto deixa de existir). Fica no
  **dispensado** (caiu e o anfitrião seguiu sem ele): ele pode voltar e a spec diz que quem cai e
  volta continua com a foto.
- **Por quê:** a sala é só memória; nada novo em disco (FR-019, SC-005). O pedido de volta aprovado
  troca o token do mesmo `Jogador`, então a foto continua sem código extra (FR-020).
- **Descartado:** um mapa de fotos separado na sala (duas fontes da verdade para apagar).

## 7. Como o cliente guarda e mostra

- **Decisão:** `cliente/src/fotos.svelte.ts` guarda `id → { versao, url }`, com URL de objeto
  (`URL.createObjectURL`) feita da imagem recebida; revoga a URL antiga ao trocar, remover, mudar
  de sala ou receber `salaEncerrada`. Um componente novo, **`Avatar.svelte`**, recebe o jogador e
  as mesmas opções do `Boneco` (cor, expressão, suor, tamanho, apagado): se há foto com a versão
  que o `estado` anuncia, mostra a foto; senão, o `Boneco`. Todas as 19 ocorrências de `<Boneco>`
  das telas passam a usar `<Avatar>` (menos a escolha de personagem, que mostra os desenhos).
- **Por quê:** um ponto único decide foto ou personagem; as telas não mudam de lógica (FR-011).
- **Descartado:** data-URL em texto (33% maior e fica na memória como string).

## 8. Foto com cor de situação e enfeites

- **Decisão:** a foto fica num círculo com **contorno grosso** (≈ 12% do tamanho) na cor da situação
  (`verde`, `cinza`, `laranja`, `vermelho`, as mesmas variáveis de cor da pele dos bonecos). Por
  cima, enfeites em SVG: **gota de suor** (mesmo desenho do boneco) quando `suando`; **boca de
  susto** não é desenhada (a cara é a da pessoa). O **chapéu de trouxa** já é desenhado pela cena
  por cima do boneco e vale igual para a foto. **Apagado**: mesma regra do boneco (cinza e
  transparente). **Chamuscado**: o filtro que a explosão já aplica (`brightness/sepia`) vale para a
  foto, mais manchas de fuligem em SVG.
- **Por quê:** quem olha a mesa lê a situação pela cor (FR-012, SC-006); os enfeites deixam a cena
  engraçada sem editar o rosto (FR-013).

## 9. Personagens: como desenhar 16 sem virar bagunça

- **Decisão:** o tipo `Boneco` passa a ser a lista de ids dos personagens (`menino`, `menina` e os
  novos), com nome em `PERSONAGENS` (compartilhado). O `Boneco.svelte` continua sendo o desenho:
  rosto na cor da situação (como hoje), olhos, boca e suor comuns a todos, e um bloco por
  personagem com o que o diferencia (formato da cabeça, cabelo, chapéu, orelhas, bico, acessórios).
  Os desenhos de cada personagem ficam em `cliente/src/personagens/` (um arquivo por personagem,
  só o SVG das partes próprias), para o `Boneco.svelte` não virar um arquivo enorme.
- **Cor de situação:** igual aos bonecos de hoje, a "pele" de todo personagem é a cor da situação.
  A identidade vem da forma e dos acessórios (a esponja é quadrada com furinhos e dentes; a estrela
  tem cinco pontas), não da cor do corpo. Assim a mesa continua sendo lida pela cor, do mesmo jeito
  (FR-003, SC-006).
- **Descartado:** imagens prontas (arquivos a baixar, estilo diferente, risco de copiar o original);
  cor própria de cada personagem com a situação num anel (quebra a leitura da mesa de hoje).

## 10. Lista de personagens proposta (para aprovação um a um)

Sátiras com nome e desenho próprios (FR-002). O dono aprova, ajusta ou troca cada um durante a
implementação, numa página de rascunho fora do jogo (não vai para o produto). Personagens de
videogame ficam de fora.

| # | Nome | Lembra | Traço que identifica |
|---|---|---|---|
| 1 | Menino | (já existe) | cabelo castanho |
| 2 | Menina | (já existe) | cabelo e laço |
| 3 | Esponjoso | esponja de desenho do fundo do mar | cabeça quadrada com furinhos, dentões |
| 4 | Estrelão | estrela-do-mar bobona | cabeça em estrela de 5 pontas |
| 5 | Pica-Doido | pica-pau de desenho | topete vermelho alto, bico |
| 6 | Seu Rosquinha | pai careca de série amarela | careca com 2 fios, barba por fazer |
| 7 | Ogrão | ogro verde de filme | orelhas em corneta |
| 8 | Cão Medroso | cachorro detetive medroso | orelhas caídas, coleira |
| 9 | Menino do Barril | menino do barril de série mexicana | boné de abas, sardas |
| 10 | Seu Aluguel | vizinho que não paga o aluguel | chapéu, bigode fino |
| 11 | Dentucinha | menina dentuça de gibi | dentes, cabelo curto armado |
| 12 | Cinco-Fios | menino de gibi que troca o R | 5 fios de cabelo espetados |
| 13 | Mestre Orelha | mestre verde de filme espacial | orelhas pontudas enormes |
| 14 | Lorde Respirador | vilão de capacete preto | capacete preto com máscara |
| 15 | Pílula | ajudante amarelo de óculos | óculos de mergulho com 1 olho |
| 16 | Morcegão | herói morcego | máscara com orelhas de morcego |

O número final pode ser menor que 16: entra o que for aprovado.

## 11. Escolha do personagem na entrada

- **Decisão:** a `EscolhaBoneco` vira uma grade de 4 colunas com o desenho e o nome curto, com rolagem
  se precisar; o primeiro personagem já vem marcado (hoje é "menina"). A área dos botões de foto
  fica logo abaixo, com a prévia da foto preparada e "Remover".
- **Por quê:** 4 × 4 cabe num celular em pé com alvos de toque de ~70 px (Princípio I).

## 12. Constituição, Princípio II

- **Decisão:** emenda MINOR na constituição (1.0.0 → 1.1.0, 2026-12-28), aprovada pelo dono: o
  Princípio II ganhou a exceção da foto (opcional, só na memória enquanto a sala existe, vista só
  pela sala, apagada ao sair de vez ou no fim da sala, nunca gravada nem enviada para fora).
- **Por quê:** a regra existe para não pedir nem guardar dado pessoal. A foto não é pedida (é
  opcional e a entrada continua sendo código + apelido + personagem) e não é guardada (some com a
  sala), mas é o rosto de alguém: melhor dizer isso com todas as letras na constituição.

## 13. Testes

- **Servidor (Vitest, obrigatório pelas regras de privacidade):** `testes/fotos.test.ts` cobre
  validação do JPEG (assinatura, tamanho, cabeçalho quadrado ≤ 256), quem pode `definirFoto` e
  quando, entrega só para a mesma sala, entrega a quem entra/retoma, foto mantida na queda, no
  dispensado e no pedido de volta, apagada em saiu/removido/fim da sala, atrasado que vira jogador
  com a foto, e `consultarSala` com as fotos dos ausentes. Imagens de teste: bytes mínimos de
  cabeçalho JPEG montados no próprio teste.
- **Personagens:** teste que confere que `BONECOS` tem no máximo 16 ids únicos, com nome, e que o
  servidor aceita todos e recusa outros.
- **Cliente:** `svelte-check`; script de navegador (puppeteer, como nas partes 3 e 4) com 4 abas:
  foto escolhida de arquivo (grande, girada), conferência de que ela chega quadrada em todas as abas
  e não chega numa sala vizinha.
