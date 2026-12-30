# Research: Teclado aberto no duelo

## §1 Por que o teclado fecha

- **Reproduzido** (`navegador/duelo-foco.mjs`): no duelo, em 3 chutes seguidos, o foco estava no
  campo antes do toque e na página (`BODY`) depois. O toque leva o foco ao botão "CHUTAR!", que
  fica desabilitado durante o envio; um elemento desabilitado perde o foco e ele cai na página. No
  celular, campo sem foco é teclado fechado.
- O teclado numérico do iPhone não tem tecla de enviar, então o toque no botão é o caminho normal.

## §2 Como manter o foco

- **Decisão:** (1) `onmousedown` do botão com `preventDefault`: o clique continua, mas o foco não sai
  do campo; (2) no envio, `campo.focus()` antes de esperar a resposta, ainda dentro do toque (o
  Safari do iPhone só abre ou mantém o teclado com foco dado durante um toque); (3) depois da
  resposta, `campo?.focus()` se a vez continua com a pessoa.
- **Alternativas:** trocar o botão por um que não desabilita só tiraria uma das causas; tirar o
  `inputmode="numeric"` para ganhar a tecla de enviar pioraria a digitação de números.

## §3 Fora do escopo

- O chute da rodada normal tira o foco de propósito (um chute só): não muda.
- A primeira vez que a bomba chega, sem toque, o navegador pode não abrir o teclado: aceito.
