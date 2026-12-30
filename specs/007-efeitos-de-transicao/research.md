# Research: Efeitos nas transições

Base: o motor de som das partes 4 e 6 (`cliente/src/som.svelte.ts`, `trilha.ts`, `mistura.ts`).
Nada muda no servidor nem nas mensagens.

## §1 Tirar o fundo

- **Decision**: apagar a trilha `fundo` e tudo o que só existe para ela: `cliente/src/fundo.ts`,
  `testes/fundo.test.ts`, o barramento e o agendador do fundo em `som.svelte.ts`, e `FUNDO` e
  `TROCA_S` em `mistura.ts`. `trilhaDaFoto` volta às regras da parte 4 (fora do chute e do duelo,
  nada). O resto da mistura da parte 6 fica: efeitos no dobro, músicas iguais, limitador por curva.
- **Rationale**: FR-001 e FR-002; Princípio VII (não guardar código sem uso "para depois").
- **Alternatives considered**: deixar o fundo desligado por uma opção (recurso sem pedido).

## §2 Como o aparelho percebe um momento

- **Decision**: uma função pura `momentosDaFoto(anterior, nova)` (`cliente/src/momentos.ts`) compara a
  foto anterior com a nova e devolve os efeitos a tocar. O `App.svelte`, que já acompanha cada foto
  para a música, guarda a foto anterior e chama a função. Regras:
  - sem foto anterior (primeira foto: entrou, recarregou ou voltou sem sinal), outra sala ou sem
    conexão: nada (FR-010);
  - `plim`: a nova é chute e a anterior não era chute daquela rodada (`numeroRodada`);
  - `campainha`: a anterior era chute com o tempo correndo (sem `encerramento`) e a nova é chute
    encerrado ou já outra fase da mesma rodada (votação ou revelação);
  - `tada`: a nova é revelação e a anterior não era revelação nem cena do trouxa;
  - `placar`: a nova é placar e a anterior não;
  - `fanfarra`: a nova é fim e a anterior não;
  - `pop`: as duas no lobby da mesma sala e a nova tem algum jogador que não estava na anterior
    (um `pop` só, mesmo com várias entradas na mesma foto). Reconexão não muda a lista de jogadores,
    e o espectador atrasado não é jogador: os dois ficam de fora (FR-009).
- **Rationale**: FR-003 a FR-007, FR-009, FR-010, FR-014. A foto anterior em memória resolve "uma vez
  por momento" sem nada novo do servidor: quem recarrega começa sem anterior; quem perde o sinal tem a
  anterior apagada (o `App` zera quando `conectado` fica falso). Função pura: testada no Vitest.
- **Alternatives considered**: disparar o efeito no `onMount` de cada tela (como a cena do trouxa):
  tocaria de novo ao recarregar e não separa "entrou na tela" de "chegou à tela"; um evento novo do
  servidor para cada momento (fere FR-014 e SC-006).

## §3 O clique das ações

- **Decision**: `Chute.svelte` e `Votacao.svelte` já recebem a resposta do servidor; quando ela vem
  `ok`, tocam `clique`. Só aquele aparelho toca, porque só ele fez o pedido.
- **Rationale**: FR-008; usa a resposta "aceito" que já existe.

## §4 Os sons

- **Decision**: cinco efeitos de momento e dois de ação, no estilo dos de hoje (osciladores curtos),
  ligados ao barramento de efeitos da parte 6. Cada um tem uma frequência que nenhum outro som usa,
  para o roteiro de navegador reconhecer qual tocou:

  | Efeito | Som | Duração | Marca |
  |---|---|---|---|
  | `plim` | duas notas brilhantes (dó 7 e sol 7) | 0,5 s | seno 2093 Hz |
  | `campainha` | "trim-trim": duas batidas de sino (ré 6 com harmônicos) | 1,4 s | seno 1175 Hz |
  | `tada` | "ta" curto e "dããã" longo em ré maior | 1,3 s | quadrada 740 Hz |
  | `placar` | arpejo subindo, mi 5 a sol 6 | 0,9 s | seno 988 Hz |
  | `fanfarra` | "ta-ta-ta-tããã" e acorde final, em mi bemol | 3,2 s | dente de serra 622 Hz |
  | `clique` | estalo agudo curtíssimo | 0,06 s | quadrada 2500 Hz |
  | `pop` | dois "blips" subindo | 0,15 s | seno 1865 Hz |

- **Rationale**: FR-011 (curtos), FR-012 (o limitador da parte 6 já segura a soma). Os volumes ficam
  no nível do acerto (~0,2 por nota); o clique e o pop, mais baixos, por serem frequentes.
- **Alternatives considered**: arquivos de áudio (FR-013 proíbe).

## §5 Validação

- **Decision**: Vitest para `momentosDaFoto` (cada regra e cada caso de "não toca"), para a trilha sem
  fundo e para a mistura sem `FUNDO`. No navegador, o espião de notas das partes 4 e 6 reconhece cada
  efeito pela marca (§4) numa partida com 4 abas até o pódio, com recarga de página em cada tela, um
  lobby com entradas e um espectador atrasado. O medidor de volume (`volume.mjs`) confere os picos
  com dois efeitos juntos.
