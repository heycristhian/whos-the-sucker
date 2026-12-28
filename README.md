# Quem é o trouxa?

Jogo web de festa para 4 a 16 pessoas, jogado no celular. Todos chutam a resposta de uma pergunta
numérica e votam em quem acham que passou mais longe: esse é o trouxa.

## Rodar no computador

Precisa do Node.js 24 ou mais novo.

```powershell
npm install
npm run dev
```

Abra `http://localhost:3000`. O terminal também mostra o endereço para abrir nos celulares da mesma
rede Wi-Fi.

No PowerShell, se `npm` não rodar ("a execução de scripts foi desabilitada"), use `npm.cmd`.
Isso e o passo a passo para jogar sozinho no computador, com celulares e com amigos fora de casa
estão no [quickstart](specs/001-partida-basica/quickstart.md).

Para testar sozinho, cada jogador precisa de um **perfil do Chrome ou navegador diferente**: abas do
mesmo navegador são o mesmo jogador (o aparelho é lembrado mesmo depois de fechar a aba).

## Comandos

| Comando | O que faz |
|---|---|
| `npm run dev` | sobe o jogo com recarga automática |
| `npm test` | roda os testes automatizados |
| `npm run check` | confere os tipos do TypeScript e das telas |
| `npm run build` e `npm start` | compila e roda como em produção |

## Onde está cada coisa

| Pasta ou arquivo | Conteúdo |
|---|---|
| [REGRAS.md](REGRAS.md) | as regras do jogo |
| [specs/001-partida-basica/](specs/001-partida-basica/) | spec, plano e tarefas da partida básica |
| [.specify/memory/constitution.md](.specify/memory/constitution.md) | os princípios do projeto |
| `servidor/` | servidor, salas, foto de cada aparelho e banco de perguntas |
| `compartilhado/` | regras de pontuação e tipos das mensagens |
| `cliente/` | telas, em Svelte |
| `testes/` | testes automatizados |
| `prototipo/` | protótipo original, só como referência |

## Ainda não tem

Queda de sinal, saída e remoção de jogadores, Duelo da bomba e som. Estão previstos nas próximas
partes do projeto. Por causa da primeira, o jogo ainda não deve ser publicado.
