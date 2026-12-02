# Implementation Plan: Partida básica

**Branch**: `001-partida-basica` | **Date**: 2026-11-30 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/001-partida-basica/spec.md`

## Summary

Primeira versão jogável do "Quem é o trouxa?": sala, lobby, rodadas, votação, revelação, pontuação,
pódio e espectador. Um único serviço Node.js, autoritativo, guarda as salas em memória e envia a
cada aparelho, a cada mudança, só o que ele pode ver. As telas são em Svelte, adaptadas do
protótipo. As regras de cálculo ficam num módulo de funções puras com testes. Tudo roda localmente;
a publicação fica para depois do teste em casa.

## Technical Context

**Language/Version**: TypeScript 6.0 em Node.js 24+

**Primary Dependencies**: Socket.IO 4.8 (servidor e cliente), Svelte 5, Vite 8, sirv 3

**Storage**: memória do servidor; perguntas em `servidor/perguntas.json`

**Testing**: Vitest 5; `svelte-check` para os tipos

**Target Platform**: servidor em Windows (local) e Linux (hospedagem futura); Safari do iPhone e
Chrome do Android atuais

**Project Type**: aplicação web com servidor e telas num mesmo projeto

**Performance Goals**: mudanças visíveis em todos os aparelhos em até 1 s

**Constraints**: celular em pé primeiro; funcionar em rede local sem HTTPS; nenhum segredo enviado
antes da hora; interface em português do Brasil

**Scale/Scope**: até 10 salas simultâneas (~160 pessoas), uma instância, 8 telas

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Princípio ou regra | Como o plano atende | Antes | Depois |
|---|---|---|---|
| I. Celular primeiro | CSS do protótipo, mobile-first; visão de espectador | OK | OK |
| II. Entrar sem atrito | só código ou link, apelido e boneco; token anônimo por aba | OK | OK |
| III. O jogo nunca trava | cronômetro e controles do anfitrião; retomada na mesma aba. Resto adiado | Exceção | Exceção |
| IV. Segredo até a hora certa | servidor autoritativo; foto por aparelho numa só função, testada | OK | OK |
| V. Zoação, nunca humilhação | trouxa não perde pontos; cena curta, pulável, em todos | OK | OK |
| VI. Perguntas confiáveis | fonte obrigatória, validada por teste | OK | OK |
| VII. Simplicidade | um processo, uma porta, sem banco, sem roteador, sem lib de estado | OK | OK |
| Restrições técnicas | tecnologia escolhida aqui; navegadores e idioma atendidos. Som é de outra feature | OK | OK |
| Fluxo e qualidade | testes das regras; REGRAS.md atualizado junto | OK | OK |

**Resultado:** aprovado, com a exceção registrada em Complexity Tracking.

**REGRAS.md a atualizar na implementação:** os casos que a spec decidiu e ele ainda não cobre
(ninguém chutou, um só chute, voto em quem não chutou, prêmios empatados, sala apagada após 1 h,
perguntas entre partidas, chute e voto sem troca, pausa antes da votação, recusa de ponto de milhar,
formato dos números e pódio pulável).

## Project Structure

### Documentation (this feature)

```text
specs/001-partida-basica/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── mensagens.md
└── tasks.md             # criado depois, pelo /speckit-tasks
```

### Source Code (repository root)

```text
compartilhado/           # usado pelo servidor e pelas telas
├── regras.ts            # funções puras: trouxa, pontos, pódio, prêmios, chute
└── mensagens.ts         # tipos das mensagens e da foto

servidor/
├── index.ts             # sobe o HTTP, o Socket.IO e o Vite ou os arquivos prontos
├── salas.ts             # salas, fases, cronômetro, limpeza após 1 h
├── visao.ts             # monta a foto de cada aparelho (guardião do segredo)
├── perguntas.ts         # carrega e sorteia
└── perguntas.json

cliente/
├── index.html
├── public/              # fonte e imagens
└── src/
    ├── main.ts
    ├── App.svelte       # escolhe a tela pela fase
    ├── conexao.svelte.ts # único arquivo que fala com o servidor
    ├── formato.ts       # como os números aparecem na tela
    ├── estilos.css
    ├── telas/           # Inicio, Fase (escolhe a tela pela fase), Lobby, Chute, Votacao, Revelacao, Placar, Fim, Espectador (modo TV)
    └── componentes/     # Boneco, EscolhaBoneco, Opcoes, Mesa, Bomba, CenaTrouxa, Podio

testes/
├── regras.test.ts
├── visao.test.ts
├── salas.test.ts
├── carga.test.ts
└── perguntas.test.ts

prototipo/               # só referência, não é alterado por esta feature
```

**Structure Decision**: um só `package.json` na raiz, com três pastas de código. Revelação e cena do
trouxa ficam na mesma tela (`Revelacao`), que cobre as fases `revelacao` e `trouxa`.

### Diretrizes para código de interface

- Um arquivo por tela, com HTML, estilo e o mínimo de código.
- Telas só desenham a foto recebida e enviam ações; nenhuma regra de jogo nelas.
- Só o básico do Svelte: `$props`, `$state`, `$derived`, `{#if}`, `{#each}` e eventos.
- Comentários em português explicando o que não é óbvio para quem não conhece front-end.
- Nomes de arquivos, funções e variáveis em português, como no protótipo.

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| Princípio III atendido só em parte: saída, remoção, entrada tardia, anfitrião ausente e menos de 4 jogadores não são tratados | Fatiar em features; o caminho completo vem em "Entradas e saídas", antes de qualquer publicação | Incluir agora dobraria a primeira entrega e atrasaria o teste de diversão |
| Retomada mínima na mesma aba, além do que a spec pede | Celular bloqueia a tela e derruba a conexão; sem isso o playtest trava | Não retomar faria o jogador perder o lugar no meio da partida; o custo é um token que o servidor já precisa ter |
