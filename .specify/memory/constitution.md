# Constituição do "Quem é o trouxa?"

Jogo web de festa para 4 a 16 pessoas, no mesmo lugar ou online.

## Core Principles

### I. Celular Primeiro

- Toda tela DEVE funcionar bem num celular em pé, só com toque.
- Telas maiores são um bônus: DEVEM continuar usáveis, mas não guiam o design.
- O jogo roda no navegador. NÃO é app de loja e NÃO exige instalação.
- A visão de espectador DEVE ser legível quando espelhada numa TV.

**Por quê:** a mesa de jogo é feita de celulares na mão. O que não funciona no celular não funciona
no jogo.

### II. Entrar sem Atrito

- Ninguém cria conta. Entrar exige apenas o código de 4 letras ou o link, um apelido e um personagem.
- Nenhum dado pessoal (nome real, e-mail, telefone, localização) PODE ser pedido ou guardado.
- Exceção: a foto do jogador. Ela é sempre opcional e nunca é condição para entrar. Fica só na
  memória enquanto a sala existe, é vista só pelas pessoas da mesma sala e some quando o jogador sai
  de vez ou a sala acaba. Nunca é gravada em disco nem enviada para fora da sala.

**Por quê:** num jogo de festa, cada passo a mais na entrada é alguém que desiste antes de começar.

### III. O Jogo Nunca Trava por Causa de Uma Pessoa

- Queda de sinal, aba fechada, saída de propósito, remoção e entrada tardia DEVEM ter, cada uma,
  um caminho definido nas regras e no sistema.
- Quem volta DEVE recuperar seus pontos.
- Quando a situação for ambígua, quem decide é o anfitrião. O sistema NÃO PODE ficar esperando
  indefinidamente sem dar a ele uma escolha.

**Por quê:** uma pessoa com sinal ruim não pode estragar a noite de todo mundo.

### IV. Segredo até a Hora Certa (Servidor Autoritativo)

- O servidor controla cada fase da partida e é a única fonte da verdade sobre o estado da sala.
- Cada aparelho DEVE receber apenas o que pode ver naquele momento. Esconder informação só na
  tela NÃO basta.
- NUNCA são enviados antes da hora: o dono de cada chute, em quem cada um votou, a resposta certa
  e o momento da explosão da bomba.
- Exemplo: na votação, o servidor envia só os valores dos chutes, sem nomes. Nomes e resposta certa
  só são enviados na revelação.

**Por quê:** num jogo entre amigos alguém vai tentar espiar. Se o dado não chegou ao aparelho, não
há o que descobrir, nem pelas ferramentas do navegador.

### V. Zoação, Nunca Humilhação

- O trouxa NÃO perde pontos: ser o trouxa é só zoação.
- Cenas e animações DEVEM ser curtas e, quando não forem essenciais para o jogo, puláveis com
  um toque.
- Cenas e animações DEVEM aparecer em todos os aparelhos da sala.

**Por quê:** o jogo existe para a galera rir junto. Ninguém deve sair chateado nem ficar esperando
animação.

### VI. Perguntas Confiáveis

- Toda pergunta DEVE ter resposta numérica, unidade definida e fonte conferida antes de entrar
  no banco.
- Perguntas geradas com IA só entram no banco depois de conferidas.

**Por quê:** se a resposta certa estiver errada, a rodada inteira perde o sentido e vira discussão.

### VII. Simplicidade

- Começar com o mínimo que funciona.
- NÃO PODE haver recurso, opção ou abstração "para o futuro" sem um pedido real.
- Complexidade a mais DEVE ser justificada no plano da feature.

**Por quê:** um jogo pequeno e redondo vale mais que um jogo grande e cheio de arestas.

## Restrições Técnicas

- **Tempo real:** os aparelhos da mesma sala DEVEM ficar sincronizados em tempo real. A
  tecnologia é escolhida no plano (`/speckit-plan`), não nesta constituição, e DEVE respeitar o
  Princípio IV.
- **Navegadores:** o jogo DEVE funcionar nas versões atuais do Safari (iPhone) e do Chrome
  (Android), incluindo o som com o celular no modo silencioso.
- **Idioma:** todos os textos da interface DEVEM estar em português do Brasil.

## Fluxo de Trabalho e Qualidade

- **Regras do jogo:** o [REGRAS.md](../../REGRAS.md) é a fonte das regras do jogo. Toda mudança de
  regra DEVE atualizar o REGRAS.md na mesma entrega.
- **Protótipo:** a pasta `prototipo/` é referência visual e de comportamento. NÃO é a base do
  código final.
- **Testes automatizados obrigatórios** para as regras do jogo:
  - definição do trouxa, incluindo empates entre os mais distantes;
  - pontuação, incluindo o bônus de acerto exato, o ponto por voto certo e os empates entre os
    mais próximos;
  - critérios de distância: diferença e proporção, com perguntas de ano sempre por diferença;
  - margem de acerto de 10% no Duelo da bomba.
- **Telas e fluxo da sala** são validados jogando, sem exigência de teste automatizado.

## Governança

- Esta constituição prevalece sobre qualquer outra prática do projeto. Specs, planos e tarefas
  DEVEM respeitá-la, e o `/speckit-plan` DEVE conferir cada princípio.
- Uma exceção a um princípio DEVE ser registrada e justificada no plano da feature.
- Emendas são feitas com `/speckit-constitution`, registram a data e seguem versionamento semântico:
  - **MAJOR:** remove ou redefine um princípio de forma incompatível;
  - **MINOR:** adiciona um princípio ou seção, ou amplia uma orientação de forma relevante;
  - **PATCH:** esclarece a redação, sem mudar o sentido.

**Version**: 1.1.0 | **Ratified**: 2026-11-30 | **Last Amended**: 2026-12-28
