# Quem é o trouxa? — Regras (rascunho)

Memória das decisões antes de começar o Spec Kit.

## Sala

- Jogo web responsivo, pensado primeiro para celular e usável também em telas maiores. Não é um app de loja.
- Todos no mesmo lugar ou online.
- De 4 a 16 jogadores. O anfitrião espectador não conta no limite.
- Entrada por código de 4 letras ou link, só com apelido, sem cadastro.
- O link da sala já leva o código: quem abre por ele só escolhe apelido e personagem.
- Apelido com até 8 letras, sem repetir na sala.
- Ao entrar, cada jogador escolhe um personagem numa grade de até 16: menina, menino e sátiras de personagens conhecidos, com nome e desenho próprios. Dois jogadores podem escolher o mesmo.
- Foto opcional: ao entrar, dá para tirar uma foto na hora ou escolher uma da galeria. A foto é preparada no próprio aparelho (quadrada, em pé, pequena) e aparece no lugar do personagem em todas as telas, numa moldura redonda com a cor da situação, suor e fuligem. Se a foto não der certo, a pessoa entra com o personagem e pode tentar de novo no lobby.
- Só o dono troca ou remove a própria foto, e só no lobby. O anfitrião não mexe na foto de ninguém. Sem foto, volta o personagem escolhido.
- Privacidade da foto: fica só na memória do servidor, é vista só por quem está na mesma sala e some quando a pessoa sai de vez, é removida ou a sala acaba. Nunca é gravada em disco. Quem cai e volta continua com a mesma foto.
- No lobby, todos veem quem já entrou e o cartão "Como pontuar", com os jeitos de ganhar ponto (os da tabela em "Pontuação").
- Uma sala sem nenhuma atividade por 1 hora é apagada. Depois disso o código e o link levam à mensagem de sala inexistente, e o código pode ser usado por outra sala.
- Quem abre um link de sala que não existe mais (ou cheia) vê o motivo e pode digitar outro código.
- Quem fechar a aba ou perder o sinal pode reconectar.
- Perda de sinal não é o mesmo que sair: o jogo segue e o anfitrião só é perguntado se a pessoa não voltar em cerca de 15 segundos. Depois disso, o jogo pausa como na saída de propósito. Vale também no duelo.
- O aparelho é lembrado pelo navegador: várias abas do mesmo navegador são o mesmo jogador. Para testar sozinho no computador, use um perfil ou navegador diferente por jogador.
- "Todos chutaram" e "todos votaram" contam só quem está conectado: ninguém ausente segura a fase.
- No lobby, quem sai some da lista na hora. Quem perde o sinal, minimiza o navegador ou troca de app continua na lista, com o boneco apagado, pelo tempo que for, e volta direto ao lobby, sem digitar nada (mesmo se o navegador recarregar a página). O anfitrião pode remover quem está apagado.
- Para começar, contam só os jogadores conectados: quem está apagado não conta para o mínimo de 4. Se a partida começar com alguém apagado, vale a regra da perda de sinal: depois de cerca de 15 segundos sem voltar, o jogo pausa e o anfitrião decide.
- Quem chega pela primeira vez com a partida em andamento fica como espectador até ela acabar (ou até a partida parar no lobby), e conta no limite de 16.
- Qualquer jogador pode sair da sala, com confirmação.
- O anfitrião pode remover alguém. A pessoa removida pode voltar pelo mesmo link.
- Quem perdeu o lugar (saiu, foi removido ou o lugar deixou de valer) vê na tela inicial "Voltar para a sala (código) como (apelido)", enquanto a sala existir. Um toque devolve o lugar ou, no lobby, entra de novo com o mesmo apelido e personagem. Se o apelido já foi pego ou a sala está cheia, aparece o aviso e o formulário de entrar, já preenchido.
- Se o anfitrião sair (ou, com a partida em andamento, ficar fora por cerca de 15 segundos), o comando passa para um jogador conectado aleatório. Se ele só assistia e voltar, assiste sem os controles. No lobby, o anfitrião que perde o sinal ou minimiza continua anfitrião até voltar.
- Se sobrarem menos de 4 jogadores na mesa, a rodada atual termina e todos voltam ao lobby, esperando mais gente. Quando completar de novo, a partida continua de onde parou, com os pontos e as rodadas já jogadas.
  - Se a rodada ainda não tinha chegado à revelação, ela é descartada: ninguém ganha ponto, ela não conta e a pergunta não volta. Da revelação em diante, vale.
  - Na última rodada, a partida termina com o pódio.
  - No lobby da partida parada, quem entra joga com zero pontos, e os espectadores atrasados viram jogadores na hora.
  - O anfitrião também pode encerrar a partida parada, com confirmação, e ir direto ao pódio.
- Quando alguém sai de propósito no meio da partida, o anfitrião é perguntado **na hora**: esperar ou continuar. O jogo fica pausado enquanto ele decide e enquanto espera; ele pode desistir de esperar a qualquer momento.
- Quem volta é reconhecido pelo aparelho e entra direto. Em outro aparelho, toca no boneco de quem saiu e o anfitrião aprova.
- Quem volta mantém os pontos, mesmo se foi removido.
- Quem saiu, foi removido ou foi dispensado não ocupa vaga. Se voltar com a sala cheia, assiste e volta ao lugar quando abrir uma vaga, na ordem de chegada.
- No "jogar de novo", quem saiu e não voltou fica de fora, e os espectadores atrasados entram.

## Anfitrião

- Cria a sala, escolhe a categoria, o número de rodadas e o critério de distância.
- Comanda o andamento: começa a partida, pode encerrar a votação, revela o trouxa, mostra os chutes e o placar e passa para a próxima rodada.
- Não pode encerrar o tempo de resposta: a fase termina quando todos respondem ou os 30 segundos acabam.
- Pode jogar ou ser só espectador. Como espectador, pode espelhar o celular numa TV. Não há versão do app feita para TV.
- Rodadas por partida: 3, 5 (padrão), 10 ou 15.
- A visão do espectador tem letras grandes, funciona em pé ou deitado, mostra a mesa e os botões de controle, e não mostra chutes antes da votação (que os exibe sem nomes) nem a resposta certa antes da revelação.
- Na criação da sala há um aviso: quem for espelhar na TV deve escolher "Só assistir".

## Rodada

1. Todos recebem a mesma pergunta, com resposta numérica.
2. Cada um responde em segredo, com cronômetro de 30 segundos. Quando todos respondem, a contagem e a música param na hora. Depois de enviado, o chute não pode ser trocado.
   - O chute aceita inteiros e decimais, com vírgula ou ponto decimal (4,5 ou 4.5). Ponto de milhar é recusado com um aviso: "1.500" seria lido como 1,5. Para três casas decimais usa-se vírgula (2,725).
   - Ao terminar (todos responderam ou o tempo acabou), a mesa fica na tela por cerca de 2,5 segundos com o motivo e o aviso "Hora de votar". Nesse intervalo ninguém chuta mais.
3. Votação: "Quem é o trouxa?" em destaque no topo, as respostas sem nomes, em ordem do menor para o maior (com um aviso de que essa ordem não tem relação com a dos jogadores), e a lista de jogadores com a pergunta "De quem é o pior chute?", com o lembrete "+1 ponto se acertar o trouxa" até a pessoa votar (não aparece se ninguém chutou). Não se pode votar em si mesmo.
4. A votação só avança quando todos votarem ou o anfitrião mandar. Todos veem quem ainda falta votar, mas não em quem cada um votou. O jogador escolhe e confirma; depois de confirmado, o voto não pode ser trocado.
5. Revelação: primeiro os votos, depois a resposta certa. O trouxa só aparece quando o anfitrião tocar no botão.
6. Cena do trouxa (cerca de 4,5 segundos, pulável com um toque): tela escura, rufar de tambores, holofote e o trouxa com chapéu de burro.
7. Resumo na mesma tela: os bonecos de quem votou no trouxa.
8. Os chutes: a resposta certa em amarelo no topo e quem chutou, com nome, do mais perto ao mais longe, com o chute e quanto errou. O mais perto fica em verde ("mais perto") e o trouxa em rosa ("trouxa"); quem é os dois fica em rosa, com os dois selos. Quem não chutou aparece só num aviso embaixo. Aparece também na última rodada, ainda sem pontos. O anfitrião segue para o placar ou, na última rodada, para o duelo (se houver empate) ou o pódio.
   - Quanto errou segue o critério que valeu: na diferença, "faltou 71" ou "passou 129"; em pergunta de ano, "3 anos antes" ou "1 ano depois"; na proporção, "2× menor" ou "1,8× maior" (erro menor que 1% é "quase na mosca"; chute zero ou negativo é "longe demais"). Acerto exato é "na mosca!".
9. Placar: no topo, uma faixa com a resposta certa. Em cada cartão, o chute ("chutou 32" ou "não chutou"), um selo verde com quanto ganhou nesta rodada ("+5 nesta rodada"; apagado quando é +0) e, embaixo, selos cinza com cada parcela ("1º mais perto +3", "na mosca +1", "achou o trouxa +1"), que somam o verde; o número grande é o TOTAL da partida. Na última rodada o placar não aparece: dos chutes vai direto para o duelo (se houver empate) e o pódio, para não estragar a surpresa.

## Trouxa e distância

- **Trouxa:** quem passou mais longe da resposta certa.
- **Critério de distância:** o anfitrião escolhe entre diferença (padrão) e proporção, e a tela explica cada um com exemplos.
- O critério escolhido vale para definir o trouxa e também os mais próximos.
- Em perguntas de ano vale sempre a diferença, mesmo com proporção escolhida.
- Em perguntas de resposta zero também vale sempre a diferença, porque não existe proporção de zero (decidido).

## Pontuação

| Situação | Pontos |
|---|---|
| 1º mais próximo | 3 |
| 2º mais próximo | 2 |
| 3º mais próximo | 1 |
| Acertou o valor exato (bônus) | +1 |
| Votou em um trouxa | +1 |

O trouxa não perde pontos, é só zoação. Ele ainda pode ganhar pontos de proximidade, se estiver entre os três mais próximos.

## Empates e ausências

- Mais próximos empatados: todos recebem os pontos cheios, e as posições seguintes são puladas. Com dois em 1º, cada um ganha 3 pontos e o próximo é o 3º (1 ponto).
- Quem não respondeu a tempo ainda pode votar.
- Mais distantes empatados: todos são trouxas, e votar em qualquer um vale.
- Quem não respondeu não pontua pela resposta e não pode ser o trouxa. Votar em quem não respondeu é permitido, mas nunca acerta.
- **Ninguém respondeu:** não há trouxa. A votação acontece, ninguém ganha ponto por voto, a revelação mostra a resposta e avisa que ninguém chutou, sem cena do trouxa e sem a tela dos chutes; o anfitrião segue direto para o placar (ou para o pódio, na última rodada).
- **Só um respondeu:** ele é o mais próximo (3 pontos) e também o trouxa.
- **Todos chutaram o mesmo valor:** todos empatam como mais próximos (3 pontos cada) e todos são trouxas.
- Se o anfitrião encerrar a votação com votos faltando, quem não votou só perde o ponto do voto.
- Empate no pódio no fim da partida: **Duelo da bomba** só entre os empatados. Do 4º em diante o empate continua.

## Duelo da bomba

### Como funciona

- Resolve primeiro o empate do 3º, depois o do 2º e por último o do 1º.
- Quem começa com a bomba é sorteado.
- Quem está com a bomba chuta até acertar; a cada erro aparece "é mais" ou "é menos".
- Acerto vale com até 10% de margem. A resposta aparece, a bomba passa e vem uma pergunta nova.
- A bomba explode num momento secreto, entre 40 e 75 segundos de tempo acesa. Quem estiver com ela perde.
- A bomba para enquanto a resposta certa aparece (2 segundos) e volta a correr com a pergunta nova.
- A bomba para na hora em que quem está com ela perde o sinal, e continua quando ele volta. Com a sala pausada, ela também para.
- Com três ou mais empatados, quem explode sai com a pior posição e os demais continuam, com uma bomba nova.
- Empate grande segue a mesma regra, mesmo que demore.
- Duelista que sai e não é esperado fica com a pior posição em disputa; se estava com a bomba, ela passa ao próximo com pergunta nova. Se sobrar um só, ele vence.
- Quem não duela pode cair ou sair sem pausar o duelo. A regra dos 4 não vale no duelo.
- Empatado que já estava fora no fim da partida fica com o pior lugar do grupo, sem duelar.
- Só perguntas com resposta inteira, sem perguntas de ano. Vêm do banco normal, filtrado, sem repetir as que já saíram na partida (decidido: não há banco próprio do duelo).
- Os demais jogadores assistem.

### Telas

- **Abertura:** tarjas de cinema, "EMPATE!", o lugar em disputa, os duelistas entrando de lados opostos com "VS" e a bomba caindo. Cerca de 5 segundos, pulável com um toque.
- **Chutes:** lista da pergunta atual, visível a todos, com o mais recente em cima. Sem barra de rolagem: os antigos vão esmaecendo e só os 4 últimos aparecem.
- **Explosão:** clarão, tela tremendo, onda de choque, estilhaços, "BUM!" e o boneco de quem perdeu arremessado e chamuscado. Não pode ser pulada.
- **Fim:** só o vencedor e o lugar conquistado, sem repetir as regras, com o botão para o próximo duelo ou para o pódio.

## Fim da partida

- Pódio com 1º, 2º e 3º: coroa para o campeão e medalhas de ouro, prata e bronze. Aparecem na ordem 3º, 2º e 1º. Os demais ficam em lista abaixo.
- A animação do pódio pode ser pulada com um toque.
- Prêmios: "Maior trouxa da noite" (quem foi trouxa mais vezes) e "Detector de trouxas" (quem mais acertou votos). Empatados recebem o prêmio juntos. Se ninguém foi trouxa ou ninguém acertou voto, aquele prêmio não aparece.
- Opção de jogar de novo: todos voltam ao lobby da mesma sala, com os pontos zerados, e o anfitrião pode mudar as opções antes de começar.

## Perguntas

- Banco com resposta numérica, unidade definida e fonte conferida.
- Salas por categoria. A primeira versão tem só **Conhecimentos gerais**; outras entram depois, quando pedidas.
- As perguntas vêm só do banco do app. O anfitrião não cadastra perguntas.
- Nenhuma pergunta se repete na mesma partida. Ao jogar de novo na mesma sala, o sorteio evita as já usadas; quando acabam as inéditas, o baralho recomeça.
- Banco inicial: pelo menos 200 perguntas por categoria, geradas com IA e conferidas antes de entrar no app.

## Som

- Música e efeitos são gerados no próprio celular, sem arquivos de áudio.
- **Chute:** música de suspense que fica mais rápida e mais aguda conforme o tempo acaba, com tique-taque nos últimos 10 segundos. Para quando o chute termina e quando o jogo pausa; ao voltar, continua na tensão do tempo que faltava.
- **Duelo:** música de tensão constante enquanto a bomba está acesa. Nunca muda perto da explosão: o primeiro aviso é o próprio "BUM". Para enquanto a bomba está parada.
- **Efeitos:** abertura do duelo, acerto no duelo, explosão ("BUM") e cena do trouxa. Pular a cena corta o efeito dela. Tocam bem acima das músicas (o dobro do volume da primeira versão), sem distorcer.
- **Entrada suave:** as notas dos efeitos entram macias, sem estalo no começo, e tocam na hora. Ficam secos de propósito o clique, o "BUM", as pancadas da abertura do duelo, o rufar do trouxa e as músicas (batida e tique-taque).
- **Momentos:** em todos os aparelhos da sala, um "plim" quando a pergunta da rodada aparece; uma campainha quando o chute acaba (tempo esgotado ou todos chutaram); um "ta-dã" quando a resposta certa aparece; um som quando o placar aparece; e uma fanfarra quando o pódio aparece.
- **Ações:** um clique curtinho só no aparelho de quem chutou ou votou, quando o chute ou o voto é aceito; um "pop" em todos os aparelhos quando alguém novo entra no lobby (quem volta depois de cair e o espectador que entra no meio da partida não fazem barulho).
- Cada efeito toca uma vez por momento: não repete para quem recarrega a página naquela tela, nem toca atrasado para quem ligou o som depois. Dois efeitos ao mesmo tempo soam juntos, sem distorcer.
- **Sem música:** lobby, votação, revelação, cena do trouxa, tela dos chutes, placar, pódio e pausa não têm música, só os efeitos. Enquanto toca um efeito, a música do chute ou do duelo abaixa.
- Não há controle de volume no jogo: o volume é o do aparelho.
- Começa ligado em todos os aparelhos, do anfitrião e dos jogadores, e toca a partir do primeiro toque na tela (regra dos navegadores).
- Depois de minimizar o navegador ou trocar de app, o primeiro toque na tela religa o som, sem mexer no botão. Enquanto o som estiver ligado mas esperando esse toque, aparece o aviso "Toque na tela para ligar o som". O que passou enquanto a pessoa estava fora não toca atrasado.
- Cada um pode desligar e religar o som no próprio aparelho, por um botão sempre visível. A escolha fica guardada no aparelho.
- Deve tocar com o iPhone no modo silencioso.
- O som usa só o que o celular já sabe: nunca adianta a resposta, o trouxa nem a hora da explosão.
- As cenas e animações aparecem em todos os celulares.

## Visual

- Números aparecem no formato brasileiro (1.500; 4,5). Anos aparecem sem ponto (1969).
- Estilo desenho animado, com o cronômetro em forma de bomba.
- Mesa redonda com um boneco por jogador: cinza enquanto não responde, verde ao responder, suando nos últimos 10 segundos e vermelho se o tempo acabar. O boneco de quem saiu fica apagado.
- A mesa aparece para os jogadores; depois do chute, a pergunta encolhe e a mesa ocupa a tela.

## Notas para o Spec Kit

- `prototipo/jogo.html` é referência visual. O código é descartável. As perguntas dele não são o banco final: só parte foi conferida (marca `ok` em `prototipo/perguntas.js`).
- No `/speckit-specify`, descrever só o que o jogo faz. A tecnologia fica para o `/speckit-plan`.
- Decidido no `/speckit-plan`: Svelte com TypeScript e Vite, tempo real com Node.js e Socket.IO (ver `specs/001-partida-basica/plan.md`).
- As respostas certas não podem chegar ao celular antes da revelação.

## Em aberto

### Fazer

- [ ] Avaliar as telas do anfitrião no protótipo, espelhando numa TV de verdade.
- [ ] Testar a mesa com 16 jogadores num celular de verdade.
- [ ] Partida de teste com amigos, para avaliar o ritmo.
