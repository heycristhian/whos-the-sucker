# Research: Partida básica

Decisões técnicas do plano. Versões consultadas no npm em 2026-11-30.

## 1. Linguagem e execução

- **Decisão:** TypeScript 6.0 em todo o projeto, Node.js 24 ou mais novo (a máquina de
  desenvolvimento tem o 26). O servidor roda os arquivos `.ts` direto no Node, sem compilação.
- **Por quê:** menos ferramentas e menos configuração. Os tipos das mensagens são os mesmos no
  servidor e no navegador.
- **Cuidados:** o Node só remove os tipos, então o código usa apenas sintaxe apagável (sem `enum`
  nem `namespace`) e importa com a extensão `.ts` (`erasableSyntaxOnly`, `verbatimModuleSyntax`,
  `allowImportingTsExtensions`).
- **Descartado:** TypeScript 7.0, porque o `svelte-check` 4.7 só aceita 5 ou 6. `tsx` e `ts-node`,
  desnecessários nessas versões do Node.

## 2. Tempo real

- **Decisão:** Socket.IO 4.8, enviando mensagem individual a cada aparelho (não um aviso geral).
- **Por quê:** reconecta sozinho, tem confirmação de recebimento (para devolver erros) e permite
  mandar a cada aparelho um conteúdo diferente.
- **Descartado:** WebSocket puro (reconexão e confirmação teriam que ser escritas à mão) e
  Cloudflare Durable Objects ou PartyKit (prende a um fornecedor e complica o teste local).

## 3. Sincronização: foto completa por aparelho

- **Decisão:** a cada mudança, o servidor monta e envia a cada aparelho a "foto" atual do que ele
  pode ver. Não há eventos de diferença ("fulano votou").
- **Por quê:** o segredo (Princípio IV) fica concentrado numa única função, testável. A tela só
  desenha o que recebeu. Quem reconecta recebe a foto e está em dia. Com 16 jogadores, o tamanho
  é irrelevante.
- **Descartado:** eventos incrementais, mais difíceis de manter em sincronia e de auditar.

## 4. Um só processo e uma só porta

- **Decisão:** um servidor `node:http` único. Em desenvolvimento, usa o Vite em modo middleware
  (recarga automática das telas). Em produção, serve a pasta compilada com `sirv`. O Socket.IO usa o
  mesmo servidor. O modo de produção é escolhido pelo argumento `--producao`, que funciona igual no
  Windows e no Linux.
- **Por quê:** um comando, uma porta, sem CORS nem proxy. Nos celulares basta um endereço.
- **Descartado:** dois processos (Vite + servidor) com `concurrently`, e Express, que não é preciso
  para servir arquivos estáticos.
- **Recarga:** mudança em tela atualiza na hora; mudança no servidor reinicia o processo
  (`node --watch`) e **apaga as salas abertas**, porque elas estão em memória.

## 5. Identidade do aparelho

- **Decisão:** ao entrar, o servidor gera um token secreto. O navegador guarda em `sessionStorage` e
  o envia quando o Socket.IO reconecta.
- **Por quê:** o servidor precisa saber quem está pedindo cada coisa. `sessionStorage` é por aba,
  então várias abas no mesmo computador são jogadores diferentes. O mesmo mecanismo permite que um
  celular que bloqueou a tela volte ao seu lugar.
- **Limite:** não há aviso de queda, remoção, "esperar ou continuar" nem retorno em outro aparelho.
  Isso é da feature "Entradas e saídas".
- **Descartado:** `localStorage` (as abas dividiriam o mesmo jogador).

## 6. Rede local sem HTTPS

- **Decisão:** não usar, no caminho essencial, recursos que o navegador só libera em HTTPS.
- **Por quê:** os celulares acessam `http://IP:porta`. Nesse caso `crypto.randomUUID`,
  `navigator.clipboard`, `navigator.share` e Wake Lock não funcionam no navegador.
- **Aplicação:** o token é gerado no servidor; o link da sala aparece como texto selecionável, e o
  botão de copiar só aparece quando disponível. A tela pode apagar sozinha no teste local.

## 7. Telas

- **Decisão:** Svelte 5 com Vite 8, sem SvelteKit, sem roteador e sem biblioteca de estado. A tela
  atual é escolhida pela fase que vem na foto do servidor. CSS adaptado do protótipo.
- **Por quê:** o dono do projeto não tem experiência com front-end. Cada tela é um arquivo
  `.svelte` com HTML, CSS e pouco código.
- **Fonte:** a `Luckiest Guy` vai junto no projeto, para funcionar sem internet.
- **Descartado:** React e Vue (mais conceitos), SvelteKit (rotas e renderização no servidor que o
  jogo não usa).

## 8. Perguntas

- **Decisão:** `servidor/perguntas.json`, com `id`, texto, unidade, resposta, `ano`, categoria e
  `fonte` (URL). Um teste recusa pergunta incompleta e resposta menor ou igual a zero.
- **Por quê:** atende o Princípio VI sem banco de dados. Resposta positiva evita divisão sem sentido
  no critério proporção. Ficar em `servidor/` impede que o arquivo vá para o navegador.
- **Cuidado:** o Vite em desenvolvimento pode servir arquivos do projeto. `server.fs.allow` fica
  restrito a `cliente/`, `compartilhado/` e `node_modules/`, para ninguém na rede baixar o JSON.
- **Pendência:** as perguntas do protótipo marcadas com `ok` foram vistas numa busca, mas não têm
  fonte registrada. As 15 ou mais desta feature precisam ser conferidas e ganhar a fonte.

## 9. Cronômetro

- **Decisão:** o servidor marca o prazo e encerra a fase. A foto leva o **tempo restante** em
  milissegundos, não um horário.
- **Por quê:** relógios de celulares divergem. A contagem na tela é só visual.

## 10. Testes

- **Decisão:** Vitest 5. Obrigatórios para as regras (constituição). Também para a foto por aparelho
  (SC-005), o banco de perguntas e as transições de fase.
- **Telas:** validadas jogando, conforme o [quickstart.md](quickstart.md).
