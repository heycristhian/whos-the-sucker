# Implementation Plan: Som mais cheio

**Branch**: `006-som-mais-cheio` | **Date**: 2026-12-28 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/006-som-mais-cheio/spec.md`

## Summary

Duas mudanças no motor de som da parte 4, só no cliente. (1) Uma terceira música, o **fundo**, leve e
animada (programa de auditório), que toca onde hoje é silêncio: lobby, votação, revelação, cena do
trouxa, placar, pódio e pausa. Ela é decidida pela mesma função pura de hoje (`trilhaDaFoto`), tem
composição gerada por regra num módulo puro (`fundo.ts`) e barramento e agendador próprios, para
entrar e sair aos poucos (cerca de 1 s) sem cortar a música de tensão. (2) Os efeitos vão para um
barramento próprio no dobro do volume, as músicas de tensão ficam iguais, e um limitador no fim da
cadeia impede distorção. Os ganhos ficam num módulo puro (`mistura.ts`) para o teste conferir as
contas. Servidor e mensagens não mudam.

## Technical Context

**Language/Version**: TypeScript 6.0 (cliente Svelte 5; servidor Node.js 24+ sem mudança)

**Primary Dependencies**: Svelte 5, Vite 8; Web Audio API do navegador (nenhuma dependência nova)

**Storage**: nenhum novo (a preferência de som da parte 4 continua valendo para tudo)

**Testing**: Vitest 5 para as funções puras (trilha com o fundo, mistura, composição do fundo);
`svelte-check`; script de navegador `navegador/som.mjs` com medidor de volume (research.md §8)

**Target Platform**: Safari do iPhone (inclusive no modo silencioso) e Chrome do Android, versões
atuais; navegadores de computador para a TV

**Project Type**: aplicação web com servidor e telas num mesmo projeto

**Performance Goals**: fundo entra em até 1 s e sai em até 1 s (SC-001, SC-002); 10 min de fundo sem
atraso acumulado (SC-005); no máximo 4 notas por passo do fundo (~17 notas por segundo)

**Constraints**: nenhum dado novo do servidor (FR-013); nada de arquivos de áudio (FR-012); efeitos
~2× sem distorção (FR-008, FR-009); músicas de tensão iguais (FR-010)

**Scale/Scope**: só cliente: 2 módulos puros novos (`mistura.ts`, `fundo.ts`), mudanças em
`trilha.ts` e `som.svelte.ts`, testes, script de navegador e REGRAS.md

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Princípio ou regra | Como o plano atende | Antes | Depois |
|---|---|---|---|
| I. Celular primeiro | nada muda nas telas; limitador protege o alto-falante do celular; custo do fundo limitado a 4 notas por passo | OK | OK |
| II. Entrar sem atrito | nada muda na entrada; o fundo começa no mesmo primeiro toque de hoje | OK | OK |
| III. O jogo nunca trava | o som nunca bloqueia a tela; falha no áudio só deixa o aparelho em silêncio | OK | OK |
| IV. Segredo até a hora certa | a trilha `fundo` não tem dado nenhum e vem só da foto; servidor e mensagens intocados | OK | OK |
| V. Zoação, nunca humilhação | efeitos continuam presos às cenas e cortados ao pular; só ficam mais altos | OK | OK |
| VI. Perguntas confiáveis | não se aplica | OK | OK |
| VII. Simplicidade | sem biblioteca nem arquivos; uma música de fundo só; sem controle de volume; os dois módulos novos existem para o teste conferir regras pedidas na spec (dobro, metade, ciclo) | OK | OK |
| Restrições técnicas | Safari e Chrome atuais; modo silencioso do iPhone pelo mesmo caminho da parte 4 | OK | OK |
| Fluxo e qualidade | testes das funções puras; validação no navegador; REGRAS.md atualizado junto (FR-014) | OK | OK |

**Resultado:** aprovado, sem exceções.

**REGRAS.md a atualizar na implementação:** a seção de som passa a dizer que lobby, votação,
revelação, placar, pódio e pausa têm música de fundo leve, mais baixa que o resto, e que os efeitos
ficaram mais altos.

## Project Structure

### Documentation (this feature)

```text
specs/006-som-mais-cheio/
├── plan.md              # este arquivo
├── research.md          # decisões (mistura, limitador, onde toca, troca, composição, medição)
├── data-model.md        # Trilha (com fundo), Mistura, Fundo, estado do motor
├── quickstart.md        # roteiros de validação
├── contracts/
│   └── som.md           # tabela do que toca em cada situação, mistura e garantias
├── checklists/
│   └── requirements.md
└── tasks.md             # /speckit-tasks
```

### Source Code (repository root)

```text
cliente/src/
├── trilha.ts            # trilhaDaFoto ganha a trilha "fundo" (research.md §3)
├── mistura.ts           # NOVO: ganhos e limitador como constantes puras (research.md §1, §2, §7)
├── fundo.ts             # NOVO: composição do fundo, notasDoFundo(passo) (research.md §6)
└── som.svelte.ts        # barramentos de efeitos e fundo, limitador, agendador do fundo, troca suave

testes/
├── trilha.test.ts       # casos novos do fundo (fases, pausa, sem foto, sem conexão)
├── mistura.test.ts      # NOVO: efeitos = 2× antes, música = antes, fundo ≤ metade
└── fundo.test.ts        # NOVO: ciclo fecha, faixa de notas, teto de volume, ≤ 4 notas, variação

REGRAS.md                # som: fundo e efeitos mais altos
```

**Structure Decision**: mesmo projeto e mesmas pastas da parte 4. As regras (o que toca, quanto toca,
que notas) ficam em módulos puros testados no Vitest; o motor (`som.svelte.ts`) só executa e é
validado no navegador.
