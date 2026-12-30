# Feature Specification: Teclado aberto no duelo

**Feature Branch**: `009-teclado-no-duelo`

**Created**: 2026-12-29

**Status**: Draft

**Input**: User description: "Parte 9: Teclado aberto no duelo. No duelo, quem está com a bomba chuta
várias vezes seguidas até acertar. No celular, cada toque em "CHUTAR!" tira o foco do campo de texto
e o teclado fecha; a pessoa precisa tocar no campo de novo a cada chute, perdendo tempo com a bomba
acesa. Passa a ser assim: enquanto a bomba continua com a mesma pessoa, depois de cada chute (aceito
ou recusado, como chute repetido ou valor inválido) o campo continua com o foco, vazio quando o
chute foi aceito, e o teclado continua aberto para o próximo chute, sem tocar no campo. Quando a
bomba passa para outra pessoa ou a pergunta muda, o campo some ou começa limpo, como hoje. Limitação
dos navegadores: quando a bomba chega na pessoa (pergunta nova), o celular pode exigir um toque no
campo para abrir o teclado da primeira vez; daí em diante ele continua aberto. O chute da rodada
normal (fora do duelo) continua como hoje: depois de chutar, o teclado fecha, porque é um chute só."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Chutar seguido no duelo sem o teclado fechar (Priority: P1)

No duelo, quem está com a bomba chuta até acertar, contra o relógio secreto da bomba. Hoje, no
celular, cada toque em "CHUTAR!" fecha o teclado, e a pessoa perde segundos preciosos tocando no
campo de novo. Passa a ser assim: depois de cada chute, o campo continua pronto e o teclado continua
aberto. A pessoa só digita o próximo número e toca em "CHUTAR!" de novo.

**Why this priority**: é o único pedido desta parte; com a bomba acesa, cada segundo conta.

**Independent Test**: num duelo, a pessoa com a bomba faz 3 chutes errados seguidos tocando em
"CHUTAR!". Depois de cada um, o campo continua com o foco (teclado aberto) e vazio, sem tocar nele.

**Acceptance Scenarios**:

1. **Given** a pessoa está com a bomba e digitou um número, **When** toca em "CHUTAR!" e o chute
   é aceito (é mais / é menos), **Then** o campo fica vazio e continua com o foco, e o teclado
   continua aberto.
2. **Given** o chute foi recusado (repetido ou inválido), **Then** o aviso aparece, o que foi
   digitado continua no campo para corrigir, e o campo continua com o foco.
3. **Given** a pessoa usa a tecla de enviar do teclado (quando existe), **Then** o comportamento é
   o mesmo.
4. **Given** a pessoa acerta, **When** a resposta aparece e a bomba passa, **Then** o campo some,
   como hoje.
5. **Given** a bomba chega na pessoa com uma pergunta nova, **Then** o campo aparece pronto; se o
   celular não abrir o teclado sozinho, um toque no campo abre, e daí em diante ele continua aberto.
6. **Given** a rodada normal (fora do duelo), **When** a pessoa chuta, **Then** o teclado fecha,
   como hoje.

---

### Edge Cases

- Dois toques rápidos em "CHUTAR!": só um chute é enviado, como hoje, e o foco continua no campo.
- A bomba explode durante o envio: a tela da explosão aparece por cima, como hoje.
- A conexão cai durante o envio: aparece o aviso de sem resposta e o número continua no campo.
- A bomba para (dono sem sinal) ou a sala pausa: o campo continua como hoje.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: No duelo, tocar em "CHUTAR!" NÃO DEVE tirar o foco do campo de chute.
- **FR-002**: Depois de um chute aceito, enquanto a bomba continua com a mesma pessoa, o campo DEVE
  ficar vazio e com o foco, para o próximo chute sem nenhum toque a mais.
- **FR-003**: Depois de um chute recusado, o campo DEVE manter o que foi digitado e continuar com o
  foco, com o aviso do motivo.
- **FR-004**: Quando a bomba passa ou a pergunta muda, o campo DEVE sumir ou começar limpo, como
  hoje.
- **FR-005**: O chute da rodada normal NÃO DEVE mudar: o teclado fecha depois de chutar.
- **FR-006**: Esta parte NÃO DEVE mudar regras do jogo nem informação enviada aos aparelhos.

### Key Entities

- **Campo de chute do duelo**: onde quem está com a bomba digita. Passa a guardar o foco entre um
  chute e outro.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Em 3 chutes seguidos no duelo, 0 toques extras no campo são necessários entre um
  chute e outro.
- **SC-002**: Em 100% dos chutes aceitos com a bomba ainda na mão, o campo fica vazio e com o foco
  logo depois.
- **SC-003**: No playtest no celular, o dono confirma que o teclado não fecha mais entre os chutes
  do duelo.

## Assumptions

- O teclado numérico do iPhone não tem tecla de enviar; por isso o toque em "CHUTAR!" é o caminho
  principal, e é ele que não pode tirar o foco.
- Os navegadores de celular só abrem o teclado sozinhos depois de um toque da pessoa; quando a bomba
  chega com uma pergunta nova, sem toque, o teclado pode não abrir. Isso é aceito.
- A validação automática acontece no navegador do computador, conferindo onde fica o foco; a
  confirmação final é o playtest do dono no celular.
