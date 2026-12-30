# Implementation Plan: Voltar depois de minimizar

**Branch**: `008-voltar-depois-de-minimizar` | **Date**: 2026-12-29 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/008-voltar-depois-de-minimizar/spec.md`

## Summary

Três ajustes pequenos, um por história. (1) **Servidor:** no lobby sem partida parada, a queda não
tem mais prazo: quem cai fica "caiu" na lista até voltar, sair ou ser removido, e o anfitrião
(jogador ou só assistindo) não perde o comando. "Começar" conta só os conectados; ao começar, cada
caído ganha os 15 s de tolerância da partida (depois, pendente e pausa, como hoje). (2) **Cliente,
tela inicial:** o aparelho lembra também o personagem. Quando o lugar se perde sem "Sair", a sessão
fica marcada como saída em vez de esquecida; a tela inicial confere se a sala existe e oferece
"Voltar para a sala (código) como (apelido)". Se não há lugar para voltar (`semSala`), o botão entra
de novo com o mesmo apelido e personagem. (3) **Cliente, som:** ao voltar de segundo plano o motor
marca que precisa "reviver"; o primeiro toque faz o mesmo que desligar e religar (suspende e retoma o
áudio dentro do gesto). Enquanto o som estiver ligado mas sem rodar, aparece o aviso "Toque na tela
para ligar o som". As mensagens entre servidor e aparelho não mudam.

## Technical Context

**Language/Version**: TypeScript 6.0 (servidor Node.js 24+, cliente Svelte 5)

**Primary Dependencies**: Socket.IO 4.8, Svelte 5, Vite 8; Web Audio API (nenhuma dependência nova)

**Storage**: memória no servidor; `localStorage` no aparelho (sessão já existente, agora com o
personagem)

**Testing**: Vitest 5 (regras da sala em `testes/entradas.test.ts` e `testes/presenca.test.ts`);
`svelte-check`; scripts de navegador que congelam a página para simular minimizar

**Target Platform**: Safari do iPhone e Chrome do Android

**Project Type**: aplicação web com servidor e telas num mesmo projeto

**Performance Goals**: de volta à sala em até 5 s depois de voltar ao navegador (SC-002)

**Constraints**: nenhuma mensagem nova entre servidor e aparelho; nenhum dado pessoal novo
(Princípio II): o personagem já é público na sala

**Scale/Scope**: `servidor/salas.ts`, `servidor/visao.ts`; `cliente/src/conexao.svelte.ts`,
`cliente/src/telas/Inicio.svelte`, `cliente/src/telas/Lobby.svelte`, `cliente/src/som.svelte.ts`,
`cliente/src/App.svelte`; testes e REGRAS.md

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Princípio ou regra | Como o plano atende | Antes | Depois |
|---|---|---|---|
| I. Celular primeiro | resolve o uso real do celular: trocar de app e voltar; aviso pequeno, só toque | OK | OK |
| II. Entrar sem atrito | voltar sem digitar; o aparelho guarda só sala, lugar, apelido e personagem | OK | OK |
| III. O jogo nunca trava | ver exceção abaixo: no lobby o anfitrião ausente segura o começo | Exceção | Exceção |
| IV. Segredo até a hora certa | nenhuma informação nova vai ao aparelho | OK | OK |
| V. Zoação, nunca humilhação | não se aplica | OK | OK |
| VI. Perguntas confiáveis | não se aplica | OK | OK |
| VII. Simplicidade | tira um prazo em vez de criar outro; reaproveita "voltar", "entrar" e a sessão | OK | OK |
| Restrições técnicas | Safari e Chrome atuais; o som volta no primeiro toque, regra dos navegadores | OK | OK |
| Fluxo e qualidade | testes das regras da sala; validação no navegador; REGRAS.md atualizado (FR-017) | OK | OK |

**Resultado:** aprovado, com a exceção registrada no Complexity Tracking.

**REGRAS.md a atualizar na implementação:** em "Entradas e saídas", o lobby deixa de tirar da lista
quem cai há 15 s (fica apagado até voltar) e o anfitrião não perde o comando no lobby; "Começar"
conta só os conectados. O botão "Voltar para a sala como (apelido)" passa a valer para quem perdeu o
lugar. Em "Som", o aviso "Toque na tela para ligar o som".

## Project Structure

### Documentation (this feature)

```text
specs/008-voltar-depois-de-minimizar/
├── plan.md
├── research.md          # lobby sem prazo, começar, sessão, voltar, som travado, validação
├── data-model.md        # Jogador (situação no lobby), Sessão guardada, Som travado
├── quickstart.md
├── contracts/
│   └── regras.md        # o que muda nas regras e nas respostas de hoje (sem mensagem nova)
├── checklists/
│   └── requirements.md
└── tasks.md
```

### Source Code (repository root)

```text
servidor/
├── salas.ts             # queda sem prazo no lobby; anfitrião fica; começar conta conectados
└── visao.ts             # podeComecar conta conectados

cliente/src/
├── conexao.svelte.ts    # sessão com personagem; lugar perdido vira "saiu", não some
├── som.svelte.ts        # reviver no primeiro toque; som.travado
├── App.svelte           # aviso "Toque na tela para ligar o som"
└── telas/
    ├── Inicio.svelte    # botão de voltar confere a sala e entra de novo se não houver lugar
    └── Lobby.svelte     # "Faltam N" conta conectados

testes/
├── entradas.test.ts     # regras do lobby novas
└── presenca.test.ts     # se a conta de começar mudar ali

REGRAS.md
```

**Structure Decision**: mesmo desenho das partes anteriores: regras da sala no servidor, testadas no
Vitest; telas e som validados no navegador.

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| Princípio III: no lobby, o anfitrião ausente continua anfitrião e ninguém pode começar sem ele | decisão do dono: minimizar no lobby não pode tirar o comando (era o problema relatado) | passar o comando depois de um prazo trazia de volta o problema (o comando ia para quem não começa, como um robô de teste); os outros continuam podendo sair, e a sala parada some em 1 hora, como hoje |
