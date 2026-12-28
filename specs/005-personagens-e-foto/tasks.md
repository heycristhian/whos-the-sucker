---

description: "Lista de tarefas da feature Personagens e foto"
---

# Tasks: Personagens e foto

**Input**: Design documents from `/specs/005-personagens-e-foto/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/mensagens.md, quickstart.md

**Tests**: a validação da foto e as garantias de privacidade têm testes Vitest em
`testes/fotos.test.ts` (contracts/mensagens.md, "Garantias"); a lista de personagens em
`testes/personagens.test.ts`. Telas são validadas no navegador com script de 4 abas e no playtest.

**Organization**: por história de usuário. A fundação traz os tipos novos e o `Avatar` (que no começo
só mostra o boneco). A US1 traz os personagens, com uma **parada obrigatória para o dono aprovar os
desenhos um a um**. A US2 traz a foto de ponta a ponta; a US4 fecha a privacidade; a US3 a troca no
lobby.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: pode ser feita em paralelo (arquivos diferentes, sem depender de tarefa incompleta)
- **[Story]**: história da spec

Caminhos relativos à raiz do repositório. Diretrizes de interface: seção "Diretrizes para código de
interface" do plan.md.

---

## Phase 1: Setup

- [X] T001 Criar o script de navegador `navegador/fotos.mjs` no scratchpad (puppeteer-core com o Chrome instalado, no molde de `navegador/duelo.mjs`): abre N abas numa sala, envia um arquivo de imagem pelo `<input type="file">` com `uploadFile`, e lê de cada aba as imagens mostradas (tamanho natural, quantidade) e os eventos `fotoJogador` recebidos
- [X] T002 [P] Gerar no scratchpad as imagens de teste: uma foto grande (ex.: 4000×3000) com orientação EXIF 6 (deitada), uma panorâmica e um arquivo `.txt` renomeado para `.jpg`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: tipos e mensagens novas, e o ponto único que decide foto ou personagem.

- [X] T003 Em `compartilhado/mensagens.ts`: constantes `LADO_FOTO`, `MAX_FOTO_BYTES` e `MAX_PERSONAGENS` (data-model.md, "Constantes novas"); `PERSONAGENS` com o nome de `menino` e `menina` (data-model.md: `Personagem.nome`); pedido `definirFoto` e evento `fotoJogador` (contracts/mensagens.md); `JogadorVisivel.foto` (data-model.md: "O que cada aparelho vê"); `InfoSala.ausentes[].foto`; erro `fotoInvalida`. Atualizar o comentário do topo com a fonte da parte 5
- [X] T004 Em `servidor/visao.ts` e `servidor/salas.ts`: campos `foto` e `versaoFoto` no `Jogador` e `foto` no `Espectador`, começando vazios (data-model.md: `Jogador.foto`, `Jogador.versaoFoto`, `Espectador.foto`); `JogadorVisivel.foto` = `versaoFoto` quando há foto, senão `null`; `ausentes` com `foto: null` por enquanto. `npm test` continua verde
- [X] T005 Criar `cliente/src/componentes/Avatar.svelte` com as mesmas props do `Boneco` mais o jogador (`id`, `boneco`, `foto`); por enquanto sempre desenha o `Boneco`
- [X] T006 Trocar `<Boneco tipo={...}>` por `<Avatar>` em todas as telas e componentes que mostram um jogador (lista em plan.md, "Source Code"): `AberturaDuelo`, `CenaTrouxa`, `ExplosaoDuelo`, `Mesa`, `Pausa`, `PedidoVolta`, `Podio`, `Duelo`, `Fim`, `Lobby`, `Placar`, `Revelacao`, `Votacao` (os ausentes do `Inicio` ficam para a T029, que traz a foto deles). A `EscolhaBoneco` continua com o `Boneco`. `npm run check` sem erros e o jogo igual ao de antes

**Checkpoint**: nada muda para quem joga; os tipos e o ponto único existem.

---

## Phase 3: User Story 1 - Escolher entre até 16 personagens (Priority: P1) 🎯 MVP

**Goal**: até 16 personagens aprovados, com nome, em todos os lugares, com as cores e caras da situação.

**Independent Test**: roteiro 1 do quickstart.md.

- [X] T007 [US1] Reorganizar `cliente/src/componentes/Boneco.svelte`: rosto na cor da situação, olhos, bocas (feliz, séria, susto) e suor comuns; as partes próprias de cada personagem vêm de `cliente/src/personagens/` (research.md §9). Menino e menina passam para `personagens/Menino.svelte` e `personagens/Menina.svelte` sem mudar o desenho
- [X] T008 [US1] Desenhar os personagens novos propostos em research.md §10, um arquivo por personagem em `cliente/src/personagens/`, no traço dos bonecos (SVG 64×64, contorno grosso, cores chapadas), cada um com o formato de cabeça e os acessórios que o identificam e sem copiar nome, logo ou roupa do original (FR-002). Se um personagem precisar mover olhos ou boca (cabeça quadrada, capacete), o arquivo dele diz onde
- [X] T009 [US1] Criar a vitrine de revisão fora do produto: página de rascunho servida só pelo modo de desenvolvimento (não entra no build nem no commit) com todos os personagens em todas as variações (verde, cinza, laranja, vermelho, apagado; feliz, séria, susto; suando; tamanhos 42, 54 e 130 px; fundo claro e modo TV)
- [X] T010 [US1] **PARADA: revisão do dono.** Mostrar a vitrine ao dono e anotar, personagem por personagem, aprovado / ajustar (o quê) / descartar. Ajustar e mostrar de novo até cada um estar aprovado ou descartado. Não seguir para T011 sem o "ok" final
- [X] T011 [US1] Em `compartilhado/mensagens.ts`, o tipo `Boneco`, `BONECOS` e `PERSONAGENS` com os personagens aprovados, na ordem combinada com o dono, `menina` primeiro (data-model.md: `Personagem.id`, `Personagem.nome`; no máximo `MAX_PERSONAGENS`). Apagar os arquivos de personagens descartados e a vitrine
- [X] T012 [P] [US1] Criar `testes/personagens.test.ts`: `BONECOS` com no máximo 16 ids únicos, todos com nome em `PERSONAGENS` (até 16 letras), `menino` e `menina` presentes; o servidor aceita entrar com cada id e recusa um id fora da lista
- [X] T013 [US1] Refazer `cliente/src/componentes/EscolhaBoneco.svelte` como grade de 4 colunas com o desenho e o nome de cada personagem, marcado em verde e os outros em cinza, com rolagem só da grade se não couber (research.md §11); conferir em `Inicio.svelte` a criação, a entrada pelo link e o pedido de volta
- [X] T014 [US1] Validar no navegador com 4 abas: grade num celular em pé (390×844), dois jogadores com o mesmo personagem, e cada personagem nas situações da mesa, da votação, da revelação, da cena do trouxa e do duelo (forçar empate)

**Checkpoint**: a partida já está mais variada, sem foto.

---

## Phase 4: User Story 2 - Usar uma foto no lugar do personagem (Priority: P1)

**Goal**: tirar ou escolher a foto, preparada no aparelho, enviada depois de entrar, e mostrada em todo
lugar, com contorno de situação e enfeites.

**Independent Test**: roteiros 2 e 3 do quickstart.md.

- [X] T015 [P] [US2] Criar `servidor/fotos.ts` com `lerFoto(valor)` puro (data-model.md, "Foto válida": tamanho até `MAX_FOTO_BYTES`, assinatura JPEG, quadro SOF quadrado de 16 a `LADO_FOTO`)
- [X] T016 [P] [US2] Criar `testes/fotos.test.ts` com ajudante que monta bytes mínimos de JPEG (SOI + SOF0 com largura e altura) e testes de `lerFoto`: aceita 256×256 e 128×128; recusa não quadrado, maior que 256, sem assinatura, vazio, acima de 64 KB, texto, número e `null`
- [X] T017 [US2] Em `servidor/salas.ts`, o pedido `definirFoto` (contracts/mensagens.md): quem pode e erros (`semSala`, `soJogador`, `partidaEmAndamento`, `fotoInvalida`); grava em `Jogador.foto` ou `Espectador.foto` (atrasado), soma `Jogador.versaoFoto` (data-model.md), envia `fotoJogador` a todas as ligações da sala e transmite o estado; `null` remove
- [X] T018 [US2] Em `servidor/salas.ts`, enviar todas as fotos da sala a um aparelho logo depois da primeira foto de estado que ele recebe ao criar, entrar, retomar e ter a volta aprovada (contracts/mensagens.md, `fotoJogador`), sem reenviar a quem já tem
- [X] T019 [US2] Em `testes/fotos.test.ts`, os testes de `definirFoto` e da entrega: jogador no lobby define, troca e remove (versão sobe, todos da sala recebem, o estado leva a versão e nunca bytes); recusa para anfitrião que só assiste, fora do lobby e foto inválida; quem entra depois e quem retoma recebe todas as fotos
- [X] T020 [P] [US2] Criar `cliente/src/foto.ts` com `prepararFoto(arquivo) → Blob` (research.md §3: recorte central, em pé pela orientação que o navegador aplica, 256×256, JPEG 0,8, qualidade menor se passar de `MAX_FOTO_BYTES`), com erro claro para arquivo que não abre
- [X] T021 [P] [US2] Criar `cliente/src/fotos.svelte.ts` (data-model.md, "Estado no cliente"): mapa `id → { versao, url }`, cria e revoga URLs de objeto, esvazia ao mudar de sala, `salaEncerrada`, `removido` e sair; em `cliente/src/conexao.svelte.ts`, ouvir `fotoJogador` e expor `definirFoto(imagem)`
- [X] T022 [US2] Criar `cliente/src/componentes/EscolhaFoto.svelte` (research.md §4): botões "📷 Tirar foto" (`capture="user"`) e "🖼️ Escolher foto", prévia redonda da foto preparada, "Remover", aviso simples se falhar ("Não deu para usar essa foto. Tente outra.")
- [X] T023 [US2] Em `cliente/src/telas/Inicio.svelte`, a `EscolhaFoto` abaixo da escolha de personagem, ao criar sala (anfitrião que joga) e ao entrar; depois do `ok`, enviar `definirFoto`; se falhar, entrar mesmo assim e avisar que dá para tentar de novo no lobby (FR-014)
- [X] T024 [US2] Em `cliente/src/componentes/Avatar.svelte`, mostrar a foto quando `fotos` tem a versão anunciada em `JogadorVisivel.foto`: círculo com contorno grosso na cor da situação, apagado igual ao boneco, gota de suor quando `suando` (research.md §8); senão, o `Boneco`
- [X] T025 [US2] Enfeites da foto nas cenas: o chapéu de `CenaTrouxa.svelte` por cima da foto, o chamuscado de `ExplosaoDuelo.svelte` (filtro + manchas de fuligem em SVG) e o contorno laranja na `AberturaDuelo.svelte`; conferir com `prefers-reduced-motion`
- [X] T026 [US2] Validar no navegador com `navegador/fotos.mjs`: foto grande e deitada chega em pé e 256×256 nas outras 3 abas em até 3 s; arquivo inválido mostra o aviso e entra com o personagem; foto na mesa com as quatro cores, suando, apagada, na cena do trouxa e na explosão

**Checkpoint**: a foto funciona de ponta a ponta.

---

## Phase 5: User Story 4 - Foto só para a sala, e só enquanto ela existe (Priority: P1)

**Goal**: a foto nunca sai da sala, sobrevive à queda e à volta, e some ao sair de vez e no fim da sala.

**Independent Test**: roteiro 5 do quickstart.md.

- [X] T027 [US4] Em `servidor/salas.ts`, apagar `Jogador.foto` (e somar `versaoFoto`, avisando a sala com `fotoJogador` nulo) ao ficar `fora` por `saiu` ou `removido` e em `#tirarDaLista`; manter em `caiu`, `pendente` e `dispensado` (data-model.md: `Jogador.foto`, regras "Some" e "Fica")
- [X] T028 [US4] Em `servidor/salas.ts`, o espectador atrasado que vira jogador no próximo lobby leva `Espectador.foto` para o `Jogador` e a sala recebe a foto (data-model.md: `Espectador.foto`); `consultarSala` passa a mandar `ausentes[].foto`
- [X] T029 [US4] Em `cliente/src/telas/Inicio.svelte`, mostrar a foto dos ausentes no pedido de volta (Avatar com a imagem vinda de `InfoSala`, URL revogada ao sair da tela)
- [X] T030 [US4] Em `testes/fotos.test.ts`, as garantias de privacidade (contracts/mensagens.md, 1 a 5): duas salas, nenhuma `fotoJogador` cruza; foto mantida na queda, na dispensa e no pedido de volta aprovado; apagada em saiu, removido e ao sair da lista; nenhuma foto depois de a sala ser apagada (encerrar e limpar paradas); atrasado vira jogador com a foto; `consultarSala` com a foto dos ausentes
- [X] T031 [US4] Validar no navegador: quinta aba em outra sala não recebe nenhuma foto; aba com foto cai e volta com a mesma foto; sair de vez some a foto em todas as abas

**Checkpoint**: privacidade garantida por teste.

---

## Phase 6: User Story 3 - Trocar ou remover a própria foto no lobby (Priority: P2)

**Goal**: no lobby, o jogador adiciona, troca ou remove a própria foto; depois de começar, não.

**Independent Test**: roteiro 4 do quickstart.md.

- [X] T032 [US3] Em `cliente/src/telas/Lobby.svelte`, junto do próprio jogador, a `EscolhaFoto` (adicionar, trocar, remover) visível só no lobby e só para si; esconder para o anfitrião que só assiste
- [X] T033 [US3] Em `testes/fotos.test.ts`: depois de `comecar`, `definirFoto` do jogador é recusado com `partidaEmAndamento`; no lobby da partida parada volta a valer; o pedido nunca altera a foto de outro jogador
- [X] T034 [US3] Validar no navegador: trocar e remover no lobby refletem nas outras abas; começar a partida esconde a opção

**Checkpoint**: todas as histórias funcionando.

---

## Phase 7: Polish & Cross-Cutting Concerns

- [X] T035 Atualizar `REGRAS.md` conforme o plan.md ("REGRAS.md a atualizar"): personagens, foto opcional (câmera ou galeria), troca só no lobby e só pelo dono, e a nota de privacidade
- [X] T036 Rodar `npm test`, `npm run check` e `npm run build`; rodar os roteiros 1 a 5 do quickstart.md; conferir que o build não leva a vitrine nem imagens novas
- [ ] T037 Playtest com celulares de verdade (iPhone e Android): tirar foto na hora, escolher da galeria, e a mesa na TV a 3 m (roteiro 6 do quickstart.md, SC-001, SC-006, SC-007) (feito pelo usuário)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)** e **Foundational (Phase 2)**: antes de tudo
- **US1 (Phase 3)**: depois da Foundational. **T010 é uma parada**: espera o dono aprovar os desenhos
- **US2 (Phase 4)**: depois da Foundational; não depende da US1 (o Avatar mostra qualquer boneco)
- **US4 (Phase 5)**: depois da US2 (precisa da foto existir)
- **US3 (Phase 6)**: depois da US2
- **Polish (Phase 7)**: depois das histórias

### Within Each User Story

- Regra pura e testes antes do servidor; servidor antes das telas; validação no navegador por último
- Tarefas no mesmo arquivo (`servidor/salas.ts`, `testes/fotos.test.ts`, `Inicio.svelte`,
  `Avatar.svelte`) seguem a ordem dos IDs

---

## Parallel Examples

```text
Setup: T001 junto com T002
US1: T012 (teste da lista) junto com T013 (grade), depois de T011
US2: T015 (lerFoto) + T016 (testes de lerFoto) + T020 (prepararFoto) + T021 (fotos.svelte.ts) juntos
Enquanto o dono revisa os personagens (T010), a US2 pode andar (T015 a T026)
```

---

## Implementation Strategy

### MVP First

Setup, Foundational e US1: os personagens novos aprovados já deixam a mesa mais divertida.

### Incremental Delivery

1. Foundational → tipos e Avatar, sem mudança visível
2. US1 → personagens (com a parada para aprovação)
3. US2 → foto de ponta a ponta
4. US4 → privacidade garantida por teste
5. US3 → trocar e remover no lobby
6. Polish → REGRAS.md, verificação e playtest

Todas as fases numa execução só, com commit ao fim de cada fase (ritmo combinado). As paradas são a
T010 (aprovação dos personagens) e a T037 (playtest do dono). Enquanto a T010 espera, dá para adiantar a
US2.

---

## Notes

- As partes 1 a 4 têm 342 testes; todos devem continuar passando.
- O protocolo só ganha campos e mensagens; nada existente muda de formato (contracts/mensagens.md).
- Depois do merge, atualizar o jogo na VPS (copiar o código, `docker compose up -d --build`).
