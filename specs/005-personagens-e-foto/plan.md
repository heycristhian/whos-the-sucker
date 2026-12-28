# Implementation Plan: Personagens e foto

**Branch**: `005-personagens-e-foto` | **Date**: 2026-12-28 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/005-personagens-e-foto/spec.md`

## Summary

Duas mudanças que se somam. **Personagens:** a lista `BONECOS` cresce até 16, com nome; o
`Boneco.svelte` continua desenhando um rosto na cor da situação, com olhos, boca e suor comuns, e cada
personagem novo traz só as partes que o diferenciam (arquivos em `cliente/src/personagens/`). Os
desenhos são aprovados um a um pelo dono numa página de rascunho fora do jogo. **Foto:** o aparelho
prepara um JPEG quadrado de 256 px (câmera ou galeria, pelo seletor do sistema) e envia com o pedido
novo `definirFoto`, depois de entrar. O servidor valida o cabeçalho, guarda no `Jogador` (só memória)
e manda a imagem num evento separado, `fotoJogador`, só para a sala; a mensagem `estado` leva apenas a
versão. Um componente `Avatar` decide entre foto (círculo com contorno na cor da situação e enfeites)
e personagem, e substitui o `Boneco` em todas as telas.

## Technical Context

**Language/Version**: TypeScript 6.0 (cliente Svelte 5; servidor Node.js 24+)

**Primary Dependencies**: Socket.IO 4.8 (envia bytes de imagem sem conversão), Svelte 5, Vite 8;
canvas e seletor de arquivo do navegador. Nenhuma dependência nova.

**Storage**: memória do servidor (foto no `Jogador`/`Espectador`); nada em disco; nada no
`localStorage`

**Testing**: Vitest 5 (`testes/fotos.test.ts`, lista de personagens), `svelte-check`, script de
navegador com 4 abas (puppeteer, como nas partes 3 e 4)

**Target Platform**: Safari do iPhone e Chrome do Android atuais; navegador de computador para a TV

**Project Type**: aplicação web com servidor e telas num mesmo projeto

**Performance Goals**: foto chega aos outros aparelhos em até 3 s numa conexão de celular (SC-002);
16 fotos não deixam a mensagem `estado` mais pesada (SC-003): cada foto viaja uma vez por aparelho

**Constraints**: foto ≤ 64 KB e ≤ 256 × 256 (FR-021); foto nunca em disco (FR-019); foto nunca sai da
sala (FR-018); `estado` sem bytes de imagem; no máximo 16 personagens; textos em português

**Scale/Scope**: até 16 jogadores × 1 foto ≈ 400 KB por sala, só em memória; ~14 desenhos novos;
19 trocas de `<Boneco>` por `<Avatar>` nas telas

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Princípio ou regra | Como o plano atende | Antes | Depois |
|---|---|---|---|
| I. Celular primeiro | grade 4×4 de personagens com alvos grandes; foto pelo seletor do sistema do celular | OK | OK |
| II. Entrar sem atrito | entrar continua: código, apelido e personagem. Foto opcional e depois da entrada | **Exceção** | **Exceção justificada** |
| III. O jogo nunca trava | foto falha → entra com o personagem; foto nunca bloqueia a entrada nem a partida | OK | OK |
| IV. Segredo até a hora certa | foto não diz nada do jogo; só a sala recebe; servidor valida tudo | OK | OK |
| V. Zoação, nunca humilhação | enfeites engraçados por cima da foto; só o dono troca ou remove a própria foto | OK | OK |
| VI. Perguntas confiáveis | não se aplica | OK | OK |
| VII. Simplicidade | seletor do sistema (sem câmera própria), recorte central fixo, sem biblioteca | OK | OK |
| Restrições técnicas | JPEG pelo canvas funciona no Safari e no Chrome; orientação da câmera aplicada pelo navegador | OK | OK |
| Fluxo e qualidade | testes de servidor para privacidade e validação; REGRAS.md atualizado junto | OK | OK |

**Resultado:** aprovado com uma exceção registrada (Princípio II, ver Complexity Tracking). Proposta:
emenda MINOR na constituição, feita com `/speckit-constitution` depois da aprovação do dono.

**REGRAS.md a atualizar na implementação:** seção de entrada (personagens em vez de "menino ou
menina", foto opcional por câmera ou galeria, troca só no lobby, só o dono mexe) e uma nota de
privacidade (foto só na memória, só para a sala).

## Project Structure

### Documentation (this feature)

```text
specs/005-personagens-e-foto/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── mensagens.md      # definirFoto, fotoJogador, campos novos
└── tasks.md              # criado depois, pelo /speckit-tasks
```

### Source Code (repository root)

```text
compartilhado/
└── mensagens.ts              # Boneco (ids), BONECOS (≤16), PERSONAGENS (nomes), LADO_FOTO,
                              # MAX_FOTO_BYTES, definirFoto, fotoJogador, JogadorVisivel.foto,
                              # InfoSala.ausentes[].foto, erro fotoInvalida

servidor/
├── fotos.ts                  # novo, puro: lerFoto (valida JPEG, tamanho, quadro quadrado ≤ 256)
├── salas.ts                  # foto no Jogador/Espectador; definirFoto; enviar fotos à sala e a quem
│                             # entra/retoma; apagar em saiu/removido/fora da lista; atrasado leva a foto
└── visao.ts                  # JogadorVisivel.foto (versão); ausentes com foto

cliente/src/
├── foto.ts                   # novo: prepararFoto(arquivo) → JPEG 256×256 (recorte central, em pé)
├── fotos.svelte.ts           # novo: id → URL da imagem; revoga ao trocar e ao sair da sala
├── conexao.svelte.ts         # ouve fotoJogador; envia definirFoto depois de entrar
├── personagens/              # novo: um arquivo por personagem, só as partes próprias do desenho
├── componentes/
│   ├── Boneco.svelte         # rosto + olhos/boca/suor comuns + partes do personagem escolhido
│   ├── Avatar.svelte         # novo: foto (círculo, contorno de situação, enfeites) ou Boneco
│   ├── EscolhaBoneco.svelte  # grade 4 colunas com nome
│   ├── EscolhaFoto.svelte    # novo: "Tirar foto", "Escolher foto", prévia, remover, aviso de erro
│   └── (AberturaDuelo, CenaTrouxa, ExplosaoDuelo, Mesa, Pausa, PedidoVolta, Podio) → Avatar
└── telas/
    ├── Inicio.svelte         # EscolhaFoto na entrada; ausentes com foto no pedido de volta
    ├── Lobby.svelte          # trocar/remover a própria foto antes da partida
    └── (Duelo, Fim, Placar, Revelacao, Votacao) → Avatar

testes/
├── fotos.test.ts             # novo: validação e privacidade da foto
└── personagens.test.ts       # novo: lista ≤ 16, ids únicos, com nome, aceitos pelo servidor

REGRAS.md                     # personagens, foto e privacidade
```

**Structure Decision**: a regra de foto válida é uma função pura no servidor (`fotos.ts`), testada
como as outras regras. O servidor é o único que decide quem recebe cada foto, reaproveitando as
ligações por sala que já existem (Princípio IV). No cliente, `Avatar` é o único lugar que sabe se há
foto; as telas só trocam o nome do componente. Os desenhos novos ficam fora do `Boneco.svelte` para
cada personagem ser revisado isolado.

### Revisão dos personagens (fora do produto)

Durante a implementação, os desenhos são mostrados ao dono numa página de rascunho servida pelo modo
de desenvolvimento (todas as variações: cores, caras, suor, apagado, tamanho da mesa e da cena). O dono
aprova, pede ajuste ou descarta cada um. Só os aprovados entram em `BONECOS`. A página de rascunho não
entra no build nem no repositório.

### Diretrizes para código de interface

Iguais às das partes anteriores: telas só desenham a foto do estado e enviam ações, só o básico do
Svelte, comentários e nomes em português. Os desenhos seguem o traço dos bonecos de hoje (SVG 64×64,
contorno grosso, cores chapadas).

## Complexity Tracking

| Exceção | Por que é preciso | Alternativa mais simples descartada porque |
|---|---|---|
| Princípio II (nenhum dado pessoal pedido ou guardado): a foto é o rosto do jogador | É o pedido do dono para a cena do trouxa e a mesa. A foto é opcional, não faz parte da entrada (vai depois), fica só na memória enquanto a sala existe, só a sala vê, e some ao sair de vez ou com o fim da sala | Sem foto, a feature perde o motivo principal; guardar em disco ou fora da sala violaria o princípio de verdade |
