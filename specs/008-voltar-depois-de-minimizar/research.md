# Research: Voltar depois de minimizar

## §1 Por que a pessoa sai da sala ao minimizar

- **Decisão:** o problema é a regra do lobby da parte 2 (FR-006): caído há 15 s sai da lista. Ao
  minimizar, o navegador congela a página, a conexão para de responder e o servidor percebe em até
  10 s; 15 s depois, `#venceuQueda` tira o jogador da lista e `#garantirAnfitriao` passa o comando.
  Ao voltar, `retomar` responde `semSala` e o aparelho esquece a sessão: vai para a tela inicial.
- **Como foi confirmado:** script de navegador que congela a página (estado "frozen" do Chrome) por
  30 s. No lobby: o jogador volta na tela de entrar e o anfitrião volta na tela inicial, sem
  comando. Na partida: volta ao lugar, como esperado.
- **Alternativas:** aumentar o prazo (2 min) só adia; o dono escolheu "fica até voltar".

## §2 Lobby sem prazo

- **Decisão:** em `desligar`, no lobby sem partida parada, o jogador vira "caiu" sem armar a queda;
  o anfitrião só assistindo também não arma. Em `#venceuQueda`, o ramo do lobby sem partida parada
  passa a não fazer nada (cobre alarmes armados antes, por exemplo na tela do pódio, que disparam
  depois do "jogar de novo"). Em `#garantirAnfitriao`, o anfitrião só assistindo conta como presente
  no lobby sem partida parada. O jogador anfitrião caído já conta como presente hoje.
- **Começar:** `comecar` e `podeComecar` passam a contar `conectados` em vez de `naMesa`. Ao abrir a
  primeira rodada, cada jogador "caiu" ganha a tolerância de 15 s (`#armarQueda`); sem voltar, vira
  pendente e a sala pausa, como em qualquer queda na partida (FR-005).
- **Sem mudança:** lobby da partida parada e pódio (caído há 15 s fica fora, com os pontos); sair e
  remover (tiram da lista na hora); "Já estava jogando?" (o caído no lobby já é ausente).
- **Lista do lobby:** "Na sala (N de 16)" continua contando todos (são as vagas); "Faltam N para
  começar" passa a contar os conectados, para bater com o botão.

## §3 Lembrar o lugar quando ele se perde

- **Decisão:** a sessão guardada ganha `boneco`, lembrado junto do apelido a cada foto. Em
  `retomarLugar`, `semSala` (o lugar deixou de valer) passa a marcar a saída (`saiu: true`) em vez de
  esquecer; `salaInexistente` continua esquecendo; `lugarAssumido` continua esquecendo, com o aviso.
- **Tela inicial:** com uma sessão de saída, ela consulta a sala (`consultarSala`, que já existe). Se
  a sala não existe, esquece e não mostra o botão (FR-008). O texto passa a ser "Voltar para a sala
  (código) como (apelido)".
- **Tocar no botão:** `voltar` como hoje. Se a resposta for `semSala` (lobby sem lugar), entra de
  novo com `entrarSala`, mesmo apelido e personagem, e manda a foto escolhida na tela, se houver.
  Recusa (apelido pego, sala cheia): mostra o aviso e abre o formulário de entrar com o código e o
  apelido preenchidos (FR-010).
- **Alternativas:** guardar a foto no aparelho para reenviar foi rejeitado (Princípio II e parte 5:
  a foto não é guardada).

## §4 Som travado depois de minimizar

- **Causa:** ao voltar, o motor chama `resume()` fora de um toque. O Safari do iPhone recusa (o
  estado fica "suspended" ou "interrupted"), e às vezes o estado diz "running" mas não sai som até o
  áudio ser suspenso e retomado dentro de um toque, que é o que o botão de som faz ao desligar e
  religar. O áudio de silêncio do iPhone (parte 4) também para em segundo plano e só volta num toque.
- **Decisão:** ao esconder a página, o motor marca `reviver`. No primeiro toque depois disso,
  `destravar` faz `suspend()` e `resume()` em sequência e toca o silêncio de novo; a música recomeça
  de "agora" (`recomecarDeAgora`, como hoje) e efeitos de momentos passados já não tocam porque só
  tocam na mudança da foto (parte 7).
- **Aviso:** `som.travado` (reativo) é verdadeiro quando o som está ligado, o áudio já foi criado e o
  estado não é "running", ou quando falta o toque de reviver. O `App.svelte` mostra uma faixa pequena
  "Toque na tela para ligar o som" no rodapé, que não recebe toque (o toque passa para o jogo).
- **Alternativas:** recriar o contexto de áudio a cada volta foi rejeitado: perde a mistura montada
  e não resolve sem toque.

## §5 Validação

- Testes de regra (Vitest) para o lobby: caído não sai da lista com o tempo; anfitrião caído
  continua anfitrião; começar conta conectados; ao começar, caído vira pendente depois de 15 s;
  pódio e partida parada sem mudança.
- Navegador (`navegador/minimizar.mjs`): congelar jogador e anfitrião no lobby por 60 s e voltar;
  remover e usar o botão de voltar; congelar no chute; som: aviso aparece e some com um toque.
- Playtest do dono no Safari do iPhone (SC-006).
