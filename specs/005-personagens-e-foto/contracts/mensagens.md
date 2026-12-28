# Contrato: mensagens da parte 5

Acrescenta ao contrato das partes 1 a 3 (`compartilhado/mensagens.ts`). Nada existente muda de
formato, só ganha campos.

## Pedido novo: `definirFoto`

```ts
definirFoto: [{ imagem: Uint8Array | ArrayBuffer | null }, Resposta]
```

- `imagem` = JPEG preparado no aparelho (ver data-model.md, "Foto válida"); `null` remove a foto.
- **Quem pode:** quem tem lugar na sala como jogador, na fase `lobby`; ou espectador atrasado (entrou
  com a partida em andamento). Ninguém mexe na foto de outra pessoa: o pedido não tem `id`, vale
  sempre para quem envia (FR-016).
- **Erros:**
  - `semSala`: aparelho sem sala;
  - `partidaEmAndamento`: jogador fora do lobby;
  - `soJogador`: anfitrião que só assiste;
  - `fotoInvalida` (novo, "Não deu para usar essa foto. Tente outra."): não passou na validação.
- **Efeito:** grava a foto, soma 1 em `versaoFoto`, envia `fotoJogador` a todos os aparelhos da sala
  e transmite o `estado` (a versão nova aparece em `jogadores[].foto`).
- **Pausa:** não se aplica. A pausa só existe com a partida em andamento, quando jogadores já não
  podem mudar a foto; o espectador atrasado pode, porque não está jogando.

## Evento novo (servidor → aparelho): `fotoJogador`

```ts
fotoJogador: (dados: { id: number; versao: number; imagem: Uint8Array | null }) => void;
```

- Vai **só para os aparelhos da mesma sala** (FR-018).
- Enviado: a todos, quando uma foto muda; e, para um aparelho só, todas as fotos existentes logo
  depois da primeira foto de `estado` que ele recebe ao entrar, criar, retomar ou voltar.
- `id` é o id público do jogador. Para o espectador atrasado (sem id até entrar), a foto só começa a
  ser enviada quando ele vira jogador.
- Imagem `null` = a foto foi removida.

## Campos novos

```ts
interface JogadorVisivel {
  // ...campos de hoje
  foto: number | null; // versão da foto, ou null sem foto
}

interface InfoSala {
  // ...campos de hoje
  ausentes: { id: number; apelido: string; boneco: Boneco; foto: Uint8Array | null }[];
}

type Boneco = "menina" | "menino" | /* ids aprovados */ string;
const BONECOS: readonly Boneco[];                 // no máximo 16
const PERSONAGENS: Record<Boneco, { nome: string }>;
```

## Pedidos que não mudam

`criarSala` e `entrarSala` continuam com `boneco` obrigatório e sem foto. O aparelho envia
`definirFoto` logo depois de receber `ok`.

## Garantias (testadas em `testes/fotos.test.ts`)

1. Nenhum aparelho de uma sala recebe `fotoJogador` de outra sala.
2. A mensagem `estado` nunca leva bytes de imagem.
3. Quem entra, retoma ou volta recebe todas as fotos atuais da sala.
4. A foto continua depois de queda, dispensa e pedido de volta aprovado.
5. A foto some em `saiu`, `removido`, ao sair da lista e com a sala apagada.
6. `definirFoto` com partida em andamento é recusado para jogadores.
