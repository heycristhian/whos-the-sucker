# Research: Entradas e saídas

Decisões técnicas da parte 2. A tecnologia é a mesma da parte 1
([research.md da parte 1](../001-partida-basica/research.md)): TypeScript no Node, Socket.IO, Svelte
5, Vite, salas em memória. Nenhuma dependência nova.

## 1. Reconhecer o aparelho

- **Decisão:** o token que o servidor já gera ao entrar passa do `sessionStorage` (por aba) para o
  `localStorage` (por navegador). Junto com o código da sala e o token, o aparelho guarda a marca
  `saiu`, ligada quando a pessoa sai ou é removida.
- **Por quê:** fechar a aba ou o navegador não apaga o `localStorage`, então abrir o link de novo
  devolve o lugar (FR-002). Não precisa de cadastro nem de dado pessoal (Princípio II).
- **A marca `saiu`:** sem ela, o aparelho de quem saiu voltaria sozinho para a sala na próxima
  conexão. Com ela, a volta só acontece quando a pessoa toca em "Voltar para a sala" (FR-013).
- **Efeito aceito na spec:** várias abas do mesmo navegador são o mesmo jogador. Para testar no
  computador, cada jogador usa um perfil, uma janela anônima ou outro navegador.
- **Sem `localStorage`** (alguns modos anônimos): o jogo funciona, mas o aparelho não é reconhecido;
  a pessoa volta pelo caminho do outro aparelho (FR-023).
- **Descartado:** cookie (iria em toda requisição HTTP sem necessidade) e impressão digital do
  aparelho (invasiva e pouco confiável).

## 2. Saber quem está conectado

- **Decisão:** o servidor conta as conexões ligadas a cada token. Quando a última cai, o jogador
  passa a "caiu" e começa um alarme de 15 s (`TOLERANCIA_QUEDA_MS`). Se uma conexão volta antes, o
  alarme é cancelado.
- **Por quê:** o Socket.IO avisa a queda (`disconnect`) na hora quando a aba fecha. Contar
  conexões trata direito as várias abas do mesmo navegador.
- **Sinal perdido de repente:** o aparelho não avisa; o servidor só percebe quando a conexão para
  de responder ao "ping". O padrão do Socket.IO (25 s + 20 s) faria isso levar até 45 s. O
  servidor usa `pingInterval` e `pingTimeout` de 5 s: a queda aparece em até 10 s, e só então
  começam os 15 s de tolerância. (Ajuste feito na implementação da US1.)
- **Celular com a tela bloqueada:** o navegador corta a conexão em segundos ou minutos; para o jogo
  é uma queda comum. Volta sozinho quando a tela acende (a retomada da parte 1 continua).
- **Descartado:** "batimento" próprio (o Socket.IO já tem o seu) e tolerância diferente por fase.

## 3. Pausa com o tempo que faltava

- **Decisão:** a sala passa a guardar o alarme em andamento como `{ prazo, acao }`. Pausar cancela
  o alarme e guarda quanto faltava; retomar arma de novo com esse tempo e empurra o prazo da rodada
  para a frente. Vale para os 30 s do chute e para os 2,5 s do "Hora de votar" (FR-009).
- **Durante a pausa:** chutar, votar, encerrar, revelar e avançar são recusados com o erro
  `pausado`. Sair, remover, decidir a espera e responder pedidos de volta continuam valendo.
- **Cena do trouxa:** é uma animação local em cada aparelho, sem relógio no servidor. Na pausa, o
  aviso cobre a tela e o botão de avançar fica bloqueado; a cena não é congelada (ela é pulável de
  qualquer forma). A spec foi ajustada nesse ponto.
- **Descartado:** congelar o tempo do servidor inteiro (afetaria as outras salas) e recomeçar os
  30 s do zero (injusto com quem já chutou).

## 4. Quem está fora e a pergunta de esperar

- **Decisão:** uma lista única de pendentes por sala. Entra nela quem sai de propósito durante a
  partida (na hora) e quem caiu há 15 s. Enquanto a lista não estiver vazia, a sala fica pausada e
  o anfitrião vê a pergunta com todos os nomes (FR-011). Escolher "continuar" dispensa todos da
  lista. Escolher "esperar" mantém a pausa até todos voltarem ou o anfitrião desistir. Quem volta sai
  da lista; com a lista vazia, a pausa acaba sozinha.
- **Por quê:** um mecanismo só para os dois casos (pergunta 1 do clarify) e para várias saídas
  juntas.

## 5. Anfitrião sempre presente

- **Decisão:** uma função `garantirAnfitriao` roda depois de qualquer mudança de presença. Se o
  anfitrião saiu, ou caiu há 15 s, o comando passa para um jogador conectado sorteado. Sem ninguém
  conectado, nada muda; a função roda de novo quando alguém voltar.
- **Anfitrião que só assistia:** o token dele vira o de um observador sem comando. Se voltar, vê a
  tela do espectador sem os botões.
- **Descartado:** devolver o comando a quem volta (a spec decidiu que não) e escolher pela ordem de
  entrada (a spec pede sorteio).

## 6. Pedido de volta por outro aparelho

- **Decisão:** um aparelho sem sessão abre o link e pergunta à sala quem está fora (`consultarSala`).
  Tocar num boneco cria um pedido, que o anfitrião vê na foto dele. Se aprovado, o servidor gera um
  **token novo** para o jogador, liga a conexão que pediu e manda a sessão só para ela. O token
  antigo deixa de valer, e o aparelho antigo, se voltar, recebe "Seu lugar foi assumido em outro
  aparelho".
- **Por quê:** trocar o token impede que dois aparelhos controlem o mesmo jogador (FR-024). A
  consulta só mostra apelido e boneco de quem está fora, que todo mundo na sala já vê.
- **Cancelamento:** se o jogador volta sozinho ou é dispensado e volta, os pedidos para ele são
  recusados com o motivo.

## 7. Partida parada e perguntas

- **Decisão:** a partida parada é a fase `lobby` com o campo `partidaParada` preenchido (rodadas
  jogadas). `comecar` nesse lobby retoma a partida em vez de zerar os pontos. As perguntas passam a
  ser sorteadas **uma por rodada**, evitando as já usadas na sala e na partida, em vez de todas no
  começo.
- **Por quê:** uma rodada descartada (FR-016a) gasta uma pergunta sem gastar uma rodada; com o
  sorteio por rodada, a conta fica certa sem mexer no banco.
- **Banco pequeno:** se todas as perguntas da categoria já saíram nesta partida, o sorteio aceita
  repetir uma de partidas anteriores; só com o banco esgotado na própria partida ele repete uma
  dela. Com 19 perguntas e no máximo 15 rodadas, isso só acontece com muitos descartes.

## 8. Vagas e espectadores

- **Decisão:** ocupam vaga os jogadores que não estão fora e os espectadores atrasados (FR-022).
  Quem volta com a sala cheia fica "aguardando": assiste e entra no lugar quando abrir vaga
  (FR-022a), na ordem de chegada.
- **Espectadores** ficam numa lista própria da sala (atrasados e o antigo anfitrião espectador).
  Assim as regras da rodada, que percorrem os jogadores, não precisam saber deles.

## 9. Testes

- **Decisão:** Vitest com o `RelogioFalso` e as conexões falsas de `testes/apoio.ts`. A conexão
  falsa ganha `derrubar()` e `religar()`, e a mesa de teste ganha ajudantes para sair, remover e
  pedir volta.
- **Cobertura obrigatória:** queda e volta antes e depois de 15 s, pausa e retomada com o tempo
  certo, várias saídas juntas, troca de anfitrião (jogador e espectador), regra dos 4 em cada fase
  (com e sem descarte), última rodada, partida parada retomada e encerrada, entrada tardia e vagas,
  pedido de volta aprovado, recusado e cancelado, e a foto de quem volta e dos atrasados sem
  segredos (SC-006).
- **Telas:** validadas com o roteiro do [quickstart.md](quickstart.md) e com os scripts de navegador
  do Chrome, como na parte 1.
